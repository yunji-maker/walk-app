"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { deleteRecord, getSignedUrl, getRecord } from "@/lib/records";
import { formatDateSeoul } from "@/lib/date";
import type { WalkRecord } from "@/lib/types";
import { RecordCardFullBleed } from "@/components/record/RecordCardFullBleed";
import { TagChip } from "@/components/record/TagChip";
import { Button } from "@/components/ui/Button";
import { ChevronLeftIcon, EditIcon, TrashIcon } from "@/components/icons";

export default function RecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [record, setRecord] = useState<WalkRecord | null>(null);
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [notFound, setNotFound] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = createClient();
      const r = await getRecord(supabase, id);
      if (!active) return;
      if (!r) {
        setNotFound(true);
        return;
      }
      setRecord(r);
      const url = await getSignedUrl(supabase, r.image_url);
      if (active) setImageUrl(url);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  async function onDelete() {
    if (!record) return;
    if (!window.confirm("이 기록을 지울까요? 되돌릴 수 없습니다.")) return;
    setDeleting(true);
    const supabase = createClient();
    await deleteRecord(supabase, record);
    router.replace("/feed");
  }

  if (notFound) {
    return (
      <div className="flex flex-col items-center gap-4 px-[22px] py-20 text-center">
        <p className="text-body-15 text-ink-2">기록을 찾을 수 없습니다.</p>
        <Link href="/feed" className="text-label text-ink underline underline-offset-2">
          피드로 돌아가기
        </Link>
      </div>
    );
  }

  if (!record) return null;

  return (
    <div className="animate-fadeup-fast flex flex-col">
      <div className="relative">
        {record.caption_status === "done" && record.caption ? (
          // Card B(풀블리드)의 시각 언어를 그대로 재사용 — 사진 + 그라디언트 위 캡션·무드.
          <RecordCardFullBleed imageUrl={imageUrl} caption={record.caption} mood={record.mood} />
        ) : (
          <div className="relative h-[392px] w-full overflow-hidden bg-subtle">
            {imageUrl && (
              <Image src={imageUrl} alt="" fill sizes="430px" className="object-cover" unoptimized />
            )}
          </div>
        )}
        <Link
          href="/feed"
          aria-label="피드로 돌아가기"
          className="absolute left-4 top-[calc(env(safe-area-inset-top)+14px)] flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-ink-inverse backdrop-blur-sm"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
      </div>

      <div className="flex flex-col gap-4 px-[22px] py-6">
        {record.caption_status === "pending" && (
          <p className="text-meta text-ink-3">캡션 생성 중…</p>
        )}
        {record.caption_status === "failed" && (
          <p className="text-body-15 text-fail">
            캡션을 만들지 못했습니다. 사진과 기록은 저장됐습니다.
          </p>
        )}
        {record.caption_status === "skipped" && (
          <p className="text-body-15 text-ink-3">캡션 없이 저장됨</p>
        )}

        {record.tags && record.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {record.tags.map((tag) => (
              <TagChip key={tag}>{tag}</TagChip>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 text-meta text-ink-3">
          <span>{formatDateSeoul(record.captured_at)}</span>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            {record.lat != null ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                {record.lat.toFixed(4)}, {record.lng?.toFixed(4)}
              </>
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-ink-3" />
                위치 없음
              </>
            )}
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          <Link href={`/record/${record.id}/edit`} className="flex-1">
            <Button variant="secondary" className="w-full gap-2">
              <EditIcon className="h-4 w-4" />
              캡션 편집
            </Button>
          </Link>
          <Button
            variant="secondary"
            onClick={onDelete}
            disabled={deleting}
            className="flex-1 gap-2 border-fail-border text-fail"
          >
            <TrashIcon className="h-4 w-4" />
            {deleting ? "지우는 중…" : "이 기록 지우기"}
          </Button>
        </div>
      </div>
    </div>
  );
}
