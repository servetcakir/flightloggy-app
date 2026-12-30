"use client";

import "leaflet/dist/leaflet.css";

import type { MultiPolygon } from "geojson";
import { canvas, latLng, latLngBounds } from "leaflet";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Pane,
  Polyline,
  Popup,
  useMap,
} from "react-leaflet";
import { airportHref, countValues } from "@/lib/places";
import { createClient } from "@/lib/supabase/client";
import { loadAirports, loadFlights } from "@/lib/supabase/flights";

type Flight = {
  id: string;
  departure_airport: string | null;
  arrival_airport: string | null;
};

type Airport = {
  iata_code: string;
  airport_name: string | null;
  city: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
};

type Route = {
  id: string;
  from: Airport;
  to: Airport;
};

// The view shows one world. The far east of Russia reaches past its right edge,
// so the land is drawn on both sides too and that part shows on the left.
const worldOffsets = [-360, 0, 360];

const TILE = 256; // The width of the world in pixels at zoom 0.
const worldBounds: [[number, number], [number, number]] = [
  [-85, -180],
  [85, 180],
];

/** Keeps one world as wide as the map, whatever its size, and starts at the airports. */
function FitWorld({ airports }: { airports: Airport[] }) {
  const map = useMap();
  const started = useRef(false);

  useEffect(() => {
    function fit() {
      map.invalidateSize({ animate: false });

      const { x, y } = map.getSize();
      if (!x || !y) return;

      // The map has to cover the box in both directions, or an empty edge shows.
      const zoom = Math.log2(Math.max(x, y) / TILE);
      map.setMinZoom(zoom);

      if (!started.current) {
        const center = airports.length
          ? latLngBounds(airports.map((airport) => [airport.latitude, airport.longitude])).getCenter()
          : latLng(25, 10);
        map.setView(center, zoom, { animate: false });
        started.current = true;
      } else if (map.getZoom() < zoom) {
        map.setZoom(zoom, { animate: false });
      }
      map.panInsideBounds(worldBounds, { animate: false });
    }

    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, airports]);

  return null;
}

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number) {
  return (radians * 180) / Math.PI;
}

function getGreatCirclePoints(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  segments = 80
): [number, number][] {
  const lat1 = toRadians(fromLat);
  const lon1 = toRadians(fromLng);
  const lat2 = toRadians(toLat);
  const lon2 = toRadians(toLng);

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) *
            Math.cos(lat2) *
            Math.sin((lon2 - lon1) / 2) ** 2
      )
    );

  if (d === 0) return [[fromLat, fromLng]];

  const points: [number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const f = i / segments;

    const a = Math.sin((1 - f) * d) / Math.sin(d);
    const b = Math.sin(f * d) / Math.sin(d);

    const x =
      a * Math.cos(lat1) * Math.cos(lon1) +
      b * Math.cos(lat2) * Math.cos(lon2);

    const y =
      a * Math.cos(lat1) * Math.sin(lon1) +
      b * Math.cos(lat2) * Math.sin(lon2);

    const z = a * Math.sin(lat1) + b * Math.sin(lat2);

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lon = Math.atan2(y, x);

    points.push([toDegrees(lat), toDegrees(lon)]);
  }

  return points;
}

function splitDateLine(points: [number, number][]) {
  const segments: [number, number][][] = [];
  let currentSegment: [number, number][] = [];

  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    const previousPoint = points[i - 1];

    if (
      previousPoint &&
      Math.abs(point[1] - previousPoint[1]) > 180
    ) {
      if (currentSegment.length > 0) {
        segments.push(currentSegment);
      }

      currentSegment = [point];
    } else {
      currentSegment.push(point);
    }
  }

  if (currentSegment.length > 0) {
    segments.push(currentSegment);
  }

  return segments;
}

type RouteMapProps = {
  compact?: boolean;
  /** Shows these instead of the flights of the person who is logged in. */
  routes?: Route[];
};

export function RouteMap({ compact = false, routes: given }: RouteMapProps) {
  const router = useRouter();
  const [ownRoutes, setOwnRoutes] = useState<Route[]>([]);
  const isOwn = !given;
  const routes = given ?? ownRoutes;
  const [loading, setLoading] = useState(isOwn);
  const [error, setError] = useState("");
  const [mapReady, setMapReady] = useState(false);
  const [world, setWorld] = useState<MultiPolygon | null>(null);

  // The dots are small, so a tap close to one counts too.
  const [renderer] = useState(() => canvas({ tolerance: 8 }));

  // On a phone, one finger on a small map scrolls the page. Two fingers move the map.
  const [dragging] = useState(() => !compact || !window.matchMedia("(pointer: coarse)").matches);

  const visits = useMemo(
    () =>
      new Map(
        countValues(
          routes.flatMap((route) => Array.from(new Set([route.from.iata_code, route.to.iata_code])))
        ).map(({ name, count }) => [name, count])
      ),
    [routes]
  );

  const airports = useMemo(() => {
    const airportMap = new Map<string, Airport>();

    routes.forEach((route) => {
      airportMap.set(route.from.iata_code, route.from);
      airportMap.set(route.to.iata_code, route.to);
    });

    return Array.from(airportMap.values());
  }, [routes]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMapReady(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Without the land shapes the routes still show, so a failure is not fatal.
    fetch(compact ? "/world-small.json" : "/world.json")
      .then((response) => (response.ok ? response.json() : null))
      .then(setWorld)
      .catch(() => {});
  }, [compact]);

  useEffect(() => {
    async function fetchRoutes() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        // Not push, or the back button leads here and straight to the login page again.
        router.replace("/auth");
        return;
      }

      let flights: Flight[];
      let airports: Airport[];

      try {
        flights = await loadFlights(supabase, user.id);
        airports = await loadAirports(supabase, flights);
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : "Your flights could not be loaded.");
        setLoading(false);
        return;
      }

      const airportMap = new Map(airports.map((airport) => [airport.iata_code, airport]));

      const builtRoutes: Route[] = flights
        .map((flight) => {
          if (!flight.departure_airport || !flight.arrival_airport) {
            return null;
          }

          const from = airportMap.get(flight.departure_airport);
          const to = airportMap.get(flight.arrival_airport);

          if (!from || !to) return null;

          return {
            id: flight.id,
            from,
            to,
          };
        })
        .filter(Boolean) as Route[];

      setOwnRoutes(builtRoutes);
      setLoading(false);
    }

    if (isOwn) fetchRoutes();
  }, [isOwn, router]);

  if (loading || !mapReady) {
    return (
      <div
        className={`flex w-full items-center justify-center rounded-xl bg-[#0f172a] text-sm text-slate-400 ${
          compact ? "aspect-[7/3] min-h-[320px]" : "h-[460px] sm:h-[650px]"
        }`}
      >
        Loading route map...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`flex w-full items-center justify-center rounded-xl bg-slate-900 text-red-300 ${
          compact ? "aspect-[7/3] min-h-[320px]" : "h-[460px] sm:h-[650px]"
        }`}
      >
        {error}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl bg-[#0f172a] ${
        compact ? "aspect-[7/3] min-h-[320px]" : "h-[460px] sm:h-[650px]"
      }`}
    >
      <MapContainer
        key={`${compact ? "compact" : "full"}-${routes.length}`}
        center={[25, 10]}
        zoom={2}
        // Any zoom level, so the world can match the width exactly.
        zoomSnap={0}
        // The lighter land shapes look rough any closer.
        maxZoom={compact ? 5 : 7}
        maxBounds={worldBounds}
        maxBoundsViscosity={1.0}
        worldCopyJump={false}
        preferCanvas
        renderer={renderer}
        dragging={dragging}
        scrollWheelZoom={!compact}
        zoomControl={!compact}
        attributionControl={!compact}
        className="!absolute inset-0 rounded-xl"
        // Inline, because Leaflet's own stylesheet sets a light background.
        style={{ background: "#0b1424" }}
      >
        <FitWorld airports={airports} />

        {world &&
          worldOffsets.map((offset) => (
            <Pane
              key={offset}
              name={`world-${offset}`}
              style={{ zIndex: 300 }}
            >
              <GeoJSON
                data={world}
                interactive={false}
                attribution="Made with Natural Earth"
                coordsToLatLng={([lng, lat]) => latLng(lat, lng + offset)}
                style={{
                  color: "#6b81a3",
                  weight: 0.8,
                  fillColor: "#24334b",
                  fillOpacity: 1,
                }}
              />
            </Pane>
          ))}

{routes.flatMap((route) => {
  const points = getGreatCirclePoints(
    route.from.latitude,
    route.from.longitude,
    route.to.latitude,
    route.to.longitude
  );

  const segments = splitDateLine(points);

  return segments.map((segment, index) => (
    <Polyline
      key={`${route.id}-${index}`}
      positions={segment}
      interactive={false}
      pathOptions={{
        color: "#38bdf8",
        weight: 1.6,
        opacity: 0.5,
      }}
    />
  ));
})}

        {airports.map((airport) => (
          <CircleMarker
            key={airport.iata_code}
            center={[airport.latitude, airport.longitude]}
            radius={2.5}
            pathOptions={{
              color: "#7dd3fc",
              fillColor: "#0ea5e9",
              fillOpacity: 0.75,
              weight: 2,
            }}
          >
            <Popup>
              <div>
                <strong>{airport.iata_code}</strong>
                <br />
                {airport.airport_name}
                <br />
                {airport.city}
                {airport.country ? `, ${airport.country}` : ""}
                {isOwn && (
                  <>
                    <br />
                    <Link href={airportHref(airport.iata_code)}>
                      See your{" "}
                      {visits.get(airport.iata_code) === 1 ? "flight" : `${visits.get(airport.iata_code)} flights`}
                    </Link>
                  </>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
