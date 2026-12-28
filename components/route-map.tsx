"use client";

import "leaflet/dist/leaflet.css";

import type { MultiPolygon } from "geojson";
import { latLng } from "leaflet";
import { useEffect, useMemo, useState } from "react";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Pane,
  Polyline,
  Popup,
} from "react-leaflet";
import { createClient } from "@/lib/supabase/client";

type Flight = {
  id: string;
  flight_number: string | null;
  airline_name: string | null;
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
  flight_number: string | null;
  airline_name: string | null;
  from: Airport;
  to: Airport;
};

// The map repeats the world once on each side, so wide screens stay filled.
const worldOffsets = [-360, 0, 360];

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

export function RouteMap({ compact = false }: { compact?: boolean }) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mapReady, setMapReady] = useState(false);
  const [world, setWorld] = useState<MultiPolygon | null>(null);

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
    fetch("/world.json")
      .then((response) => (response.ok ? response.json() : null))
      .then(setWorld)
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function fetchRoutes() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("You must be logged in to view your route map.");
        setLoading(false);
        return;
      }

      const { data: flights, error: flightsError } = await supabase
        .from("flights")
        .select(
          "id, flight_number, airline_name, departure_airport, arrival_airport"
        )
        .eq("user_id", user.id);

      if (flightsError) {
        setError(flightsError.message);
        setLoading(false);
        return;
      }

      const airportCodes = Array.from(
        new Set(
          (flights || [])
            .flatMap((flight: Flight) => [
              flight.departure_airport,
              flight.arrival_airport,
            ])
            .filter(Boolean)
        )
      ) as string[];

      if (airportCodes.length === 0) {
        setRoutes([]);
        setLoading(false);
        return;
      }

      const { data: airportsData, error: airportsError } = await supabase
        .from("airports")
        .select("iata_code, airport_name, city, country, latitude, longitude")
        .in("iata_code", airportCodes);

      if (airportsError) {
        setError(airportsError.message);
        setLoading(false);
        return;
      }

      const airportMap = new Map<string, Airport>();

      (airportsData || []).forEach((airport: Airport) => {
        airportMap.set(airport.iata_code, airport);
      });

      const builtRoutes: Route[] = (flights || [])
        .map((flight: Flight) => {
          if (!flight.departure_airport || !flight.arrival_airport) {
            return null;
          }

          const from = airportMap.get(flight.departure_airport);
          const to = airportMap.get(flight.arrival_airport);

          if (!from || !to) return null;

          return {
            id: flight.id,
            flight_number: flight.flight_number,
            airline_name: flight.airline_name,
            from,
            to,
          };
        })
        .filter(Boolean) as Route[];

      setRoutes(builtRoutes);
      setLoading(false);
    }

    fetchRoutes();
  }, []);

  if (loading || !mapReady) {
    return (
      <div
        className={`flex w-full items-center justify-center rounded-xl bg-[#0f172a] text-sm text-slate-400 ${
          compact ? "h-[320px]" : "h-[650px]"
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
          compact ? "h-[320px]" : "h-[650px]"
        }`}
      >
        {error}
      </div>
    );
  }

  return (
    <div
      className={`w-full overflow-hidden rounded-xl bg-[#0f172a] ${
        compact ? "h-[320px]" : "h-[650px]"
      }`}
    >
      <MapContainer
        key={`${compact ? "compact" : "full"}-${routes.length}`}
        center={[25, 10]}
        zoom={compact ? 1 : 2}
        minZoom={compact ? 1 : 2}
        maxZoom={7}
        maxBounds={[
          [-85, -360],
          [85, 360],
        ]}
        maxBoundsViscosity={1.0}
        worldCopyJump={false}
        preferCanvas
        scrollWheelZoom={!compact}
        zoomControl={!compact}
        attributionControl={!compact}
        className="h-full w-full rounded-xl"
        // Inline, because Leaflet's own stylesheet sets a light background.
        style={{ background: "#0b1424" }}
      >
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
                  color: "#43546f",
                  weight: 0.6,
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
      pathOptions={{
        color: "#38bdf8",
        weight: 1.25,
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
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
