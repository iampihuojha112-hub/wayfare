"use client";

import * as React from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CATEGORY_META } from "@/lib/constants";
import type { POICategory } from "@/types";

export interface MapMarker {
  id: string;
  lng: number;
  lat: number;
  /** 1-based stop order; 0 → render a plain dot (explore view). */
  order: number;
  name: string;
  category: POICategory;
  meta?: string;
}

export interface MapViewProps {
  center: { lng: number; lat: number };
  markers: MapMarker[];
  route?: { lng: number; lat: number }[];
  routeColor?: string;
  zoom?: number;
  className?: string;
}

/** A numbered teardrop pin (timeline stop) or a soft dot (POI). */
function buildIcon(marker: MapMarker): L.DivIcon {
  const color = CATEGORY_META[marker.category]?.color ?? "#C9755A";
  if (marker.order > 0) {
    return L.divIcon({
      className: "wf-pin",
      html: `<div style="
        background:${color};
        width:30px;height:30px;border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 4px 10px rgba(0,0,0,.35);
        border:2px solid rgba(255,255,255,.85);">
        <span style="transform:rotate(45deg);color:#fff;font:600 13px/1 ui-sans-serif,system-ui;">${marker.order}</span>
      </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 28],
      popupAnchor: [0, -26],
    });
  }
  return L.divIcon({
    className: "wf-dot",
    html: `<div style="
      background:${color};width:16px;height:16px;border-radius:50%;
      border:3px solid hsl(38 40% 98%);box-shadow:0 2px 6px rgba(0,0,0,.3);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  });
}

/** Smoothly fit the map to the current markers whenever they change. */
function FitBounds({ markers, center }: { markers: MapMarker[]; center: { lng: number; lat: number } }) {
  const map = useMap();
  React.useEffect(() => {
    if (markers.length === 0) {
      map.setView([center.lat, center.lng], 12, { animate: true });
      return;
    }
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 14, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
    map.flyToBounds(bounds, { padding: [48, 48], duration: 0.8, maxZoom: 15 });
  }, [markers, center, map]);
  return null;
}

export default function MapView({
  center,
  markers,
  route = [],
  routeColor = "#6B8F71",
  zoom = 12,
  className,
}: MapViewProps) {
  const line: [number, number][] = route.map((p) => [p.lat, p.lng]);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      scrollWheelZoom
      className={className}
      style={{ height: "100%", width: "100%" }}
      worldCopyJump
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {line.length > 1 && (
        <>
          {/* soft glow under the route */}
          <Polyline
            positions={line}
            pathOptions={{ color: routeColor, weight: 9, opacity: 0.15 }}
          />
          <Polyline
            positions={line}
            pathOptions={{
              color: routeColor,
              weight: 3.5,
              opacity: 0.9,
              dashArray: "1 9",
              lineCap: "round",
            }}
          />
        </>
      )}

      {markers.map((m) => (
        <Marker key={m.id} position={[m.lat, m.lng]} icon={buildIcon(m)}>
          <Popup>
            <div className="space-y-0.5">
              <p className="font-semibold">{m.name}</p>
              <p className="text-xs capitalize text-muted-foreground">
                {CATEGORY_META[m.category]?.label ?? m.category}
                {m.meta ? ` · ${m.meta}` : ""}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      <FitBounds markers={markers} center={center} />
    </MapContainer>
  );
}
