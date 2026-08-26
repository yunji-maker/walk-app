import Image from "next/image";
import Link from "next/link";
import { formatDateSeoul } from "@/lib/date";
import type { WalkRecord } from "@/lib/types";
import { MoodBadge } from "@/components/record/MoodBadge";

interface MapPopupProps {
  record: WalkRecord;
  imageUrl?: string;
}

/** Leaflet 기본 팝업이 아니라 하단 고정 오버레이 — cut 시 이 컴포넌트만 제거하면 핀만 남는다. */
export function MapPopup({ record, imageUrl }: MapPopupProps) {
  return (
    <div className="fixed inset-x-0 z-40 mx-auto w-full max-w-[430px] px-[22px]" style={{ bottom: 118 }}>
      <Link
        href={`/record/${record.id}`}
        className="flex animate-fadeup-fast items-center gap-3 rounded-card bg-card p-3 shadow-popup"
      >
        <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-field-sm bg-subtle">
          {imageUrl && (
            <Image src={imageUrl} alt="" fill sizes="68px" className="object-cover" unoptimized />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          {record.caption && (
            <p className="text-minimal-caption line-clamp-2 text-ink">{record.caption}</p>
          )}
          <div className="flex items-center gap-2">
            {record.mood && <MoodBadge mood={record.mood} />}
            <span className="text-meta text-ink-3">{formatDateSeoul(record.captured_at)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
