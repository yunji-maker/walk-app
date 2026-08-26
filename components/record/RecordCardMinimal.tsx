"use client";

import Link from "next/link";
import Image from "next/image";
import { formatDateSeoul } from "@/lib/date";
import type { WalkRecord } from "@/lib/types";
import { MoodBadge } from "./MoodBadge";
import { TagChip } from "./TagChip";
import { SkeletonLines } from "./SkeletonCard";

interface RecordCardMinimalProps {
  record: WalkRecord;
  imageUrl?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

/** Card A(미니멀) — 피드의 유일한 활성 카드 형태. 78×78 썸네일 + 텍스트, 상단 1px 구분선. */
export function RecordCardMinimal({ record, imageUrl, onRetry, retrying }: RecordCardMinimalProps) {
  const date = formatDateSeoul(record.captured_at);

  return (
    <div className="flex gap-3 border-t border-line py-4 first:border-t-0">
      <Link
        href={`/record/${record.id}`}
        className="relative h-[78px] w-[78px] shrink-0 overflow-hidden rounded-field-sm bg-subtle"
      >
        {imageUrl && (
          <Image src={imageUrl} alt="" fill sizes="78px" className="object-cover" unoptimized />
        )}
      </Link>

      <Link href={`/record/${record.id}`} className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        {record.caption_status === "pending" && <SkeletonLines label="캡션 생성 중…" />}

        {record.caption_status === "failed" && (
          <div className="flex flex-col gap-1.5">
            <p className="text-minimal-caption text-fail">
              캡션을 만들지 못했습니다. 사진과 기록은 저장됐습니다.
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRetry?.();
              }}
              disabled={retrying}
              className="w-fit text-label text-ink underline underline-offset-2 disabled:opacity-40"
            >
              {retrying ? "다시 생성하는 중…" : "다시 생성"}
            </button>
          </div>
        )}

        {record.caption_status === "skipped" && (
          <div className="flex flex-col gap-1.5">
            <p className="text-minimal-caption text-ink-3">캡션 없이 저장됨</p>
            <Link
              href={`/record/${record.id}/edit`}
              className="w-fit text-label text-ink underline underline-offset-2"
            >
              캡션 직접 쓰기
            </Link>
          </div>
        )}

        {record.caption_status === "done" && (
          <>
            <p className="text-minimal-caption truncate text-ink">{record.caption}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {record.mood && <MoodBadge mood={record.mood} />}
              {record.tags?.slice(0, 3).map((tag) => (
                <TagChip key={tag}>{tag}</TagChip>
              ))}
            </div>
          </>
        )}

        <span className="text-meta text-ink-3">{date}</span>
      </Link>
    </div>
  );
}
