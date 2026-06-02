"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { MapViewProps } from "@/components/map/map-view";

/**
 * Leaflet touches `window`, so the map must never render on the server.
 * We load it client-only via next/dynamic with a tasteful skeleton fallback.
 */
const MapView = dynamic(() => import("@/components/map/map-view"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-muted/50">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Skeleton className="h-full w-full absolute inset-0" />
        <span className="z-10 text-sm">Loading map…</span>
      </div>
    </div>
  ),
});

export function DynamicMap(props: MapViewProps) {
  return <MapView {...props} />;
}
