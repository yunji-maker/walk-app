"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer } from "react-leaflet";
import type { WalkRecord } from "@/lib/types";
import { isMoodName } from "@/lib/mood";
import { MapPin } from "./MapPin";

interface MapViewProps {
  records: WalkRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const SEOUL_CENTER: [number, number] = [37.5665, 126.978];

/** react-leaflet은 import 시점에 window를 참조하므로 이 컴포넌트는 반드시 ssr:false로만 로드한다. */
export function MapView({ records, selectedId, onSelect }: MapViewProps) {
  const geoTagged = records.filter(
    (r): r is WalkRecord & { lat: number; lng: number } =>
      r.lat != null && r.lng != null && isMoodName(r.mood ?? undefined),
  );

  const center: [number, number] =
    geoTagged.length > 0 ? [geoTagged[0].lat, geoTagged[0].lng] : SEOUL_CENTER;

  return (
    <MapContainer center={center} zoom={14} className="h-full w-full" attributionControl={false}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      {geoTagged.map((r) => (
        <MapPin
          key={r.id}
          lat={r.lat}
          lng={r.lng}
          mood={r.mood!}
          selected={selectedId === r.id}
          onSelect={() => onSelect(r.id)}
        />
      ))}
    </MapContainer>
  );
}
