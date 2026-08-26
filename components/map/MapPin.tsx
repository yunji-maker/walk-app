"use client";

import { useEffect, useRef } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import { moodColor, type MoodName } from "@/lib/mood";

function buildIcon(mood: MoodName) {
  return L.divIcon({
    className: "",
    html: `<div class="map-pin" style="--pin-color:${moodColor(mood, "pin")}"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

interface MapPinProps {
  lat: number;
  lng: number;
  mood: MoodName;
  selected: boolean;
  onSelect: () => void;
}

/** 22px 원 + 흰 테두리 3px, 선택 시 30px(.18s) — 아이콘을 재생성하지 않고 DOM에 직접 크기를 반영해 애니메이션시킨다. */
export function MapPin({ lat, lng, mood, selected, onSelect }: MapPinProps) {
  const markerRef = useRef<L.Marker | null>(null);
  const icon = buildIcon(mood);

  useEffect(() => {
    const dot = markerRef.current?.getElement()?.querySelector<HTMLElement>(".map-pin");
    dot?.style.setProperty("--pin-size", selected ? "30px" : "22px");
  }, [selected]);

  return (
    <Marker
      ref={markerRef}
      position={[lat, lng]}
      icon={icon}
      eventHandlers={{ click: onSelect }}
    />
  );
}
