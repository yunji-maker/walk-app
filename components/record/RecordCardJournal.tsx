import Image from "next/image";
import { formatDateSeoul } from "@/lib/date";
import { moodColor } from "@/lib/mood";
import type { WalkRecord } from "@/lib/types";

interface RecordCardJournalProps {
  record: WalkRecord;
  imageUrl?: string;
}

/**
 * Card C(저널) — 규격만 구현하고 어떤 화면에도 연결하지 않는다.
 * 추후 날짜별 보기 토글이 생기면 이 컴포넌트를 피드에 연결한다.
 */
export function RecordCardJournal({ record, imageUrl }: RecordCardJournalProps) {
  const date = formatDateSeoul(record.captured_at);

  return (
    <div className="flex gap-4 py-[30px]">
      <div className="flex w-[52px] shrink-0 flex-col items-center gap-2">
        <span className="text-meta text-ink-3">{date}</span>
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{
            background: record.mood ? moodColor(record.mood, "pin") : "var(--color-line-strong)",
          }}
        />
        <div className="w-px flex-1 bg-line" />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {record.caption && <p className="text-journal-caption text-ink">{record.caption}</p>}
        <div className="relative h-[186px] w-full overflow-hidden rounded-card bg-subtle">
          {imageUrl && (
            <Image src={imageUrl} alt="" fill sizes="380px" className="object-cover" unoptimized />
          )}
        </div>
        <span className="text-meta text-ink-3">
          {record.lat != null ? `${record.lat.toFixed(4)}, ${record.lng?.toFixed(4)}` : "위치 없음"}
        </span>
      </div>
    </div>
  );
}
