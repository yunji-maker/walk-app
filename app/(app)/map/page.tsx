"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { getSignedUrls, listRecords } from "@/lib/records";
import { isMoodName } from "@/lib/mood";
import type { WalkRecord } from "@/lib/types";
import { EmptyMap } from "@/components/map/EmptyMap";
import { MapPopup } from "@/components/map/MapPopup";
import { LocationDeniedBanner } from "@/components/map/LocationDeniedBanner";

const MapView = dynamic(() => import("@/components/map/MapView").then((m) => m.MapView), {
  ssr: false,
});

export default function MapPage() {
  const [records, setRecords] = useState<WalkRecord[] | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);

  useEffect(() => {
    // localStorage는 서버 렌더에 없는 외부 시스템이라 effect에서만 읽을 수 있다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocationDenied(window.localStorage.getItem("locationDenied") === "true");
  }, []);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const list = await listRecords(supabase);
      const geoTagged = list.filter((r) => r.lat != null && r.lng != null && isMoodName(r.mood ?? undefined));
      setRecords(geoTagged);
      if (geoTagged.length > 0) {
        const map = await getSignedUrls(
          supabase,
          geoTagged.map((r) => r.image_url),
        );
        setUrls(map);
      }
    })();
  }, []);

  const selected = records?.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="flex h-[calc(100dvh-190px)] flex-col">
      <h1 className="text-screen-title px-[22px] pb-3 text-ink">지도</h1>
      {locationDenied && (
        <LocationDeniedBanner
          onDismiss={() => {
            window.localStorage.removeItem("locationDenied");
            setLocationDenied(false);
          }}
        />
      )}
      <div className="relative flex-1">
        {records === null ? null : records.length === 0 ? (
          <EmptyMap />
        ) : (
          <MapView records={records} selectedId={selectedId} onSelect={setSelectedId} />
        )}
        {selected && <MapPopup record={selected} imageUrl={urls[selected.image_url]} />}
      </div>
    </div>
  );
}
