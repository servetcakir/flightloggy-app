import { MapWrapper } from "@/components/map-wrapper";
import { MapPageRefresh } from "@/components/map-page-refresh";

export default function MapPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <MapPageRefresh />
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">Route Map</h1>
        <p className="mt-2 text-slate-400">
          Visualize all of your flights around the world.
        </p>
      </div>

      <div className="glass-card overflow-hidden p-4">
        <MapWrapper />
      </div>
    </main>
  );
}
