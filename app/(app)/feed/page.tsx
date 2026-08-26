"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  applyAnalyzeResult,
  getSignedUrl,
  getSignedUrls,
  listRecords,
  markCaptionStatus,
} from "@/lib/records";
import { analyzeImage } from "@/lib/analyze";
import { blobToBase64 } from "@/lib/resizeImage";
import type { WalkRecord } from "@/lib/types";
import { RecordCardMinimal } from "@/components/record/RecordCardMinimal";
import { EmptyState } from "@/components/record/EmptyState";
import { Illustration } from "@/components/onboarding/Illustration";
import { Button } from "@/components/ui/Button";

const POLL_MS = 4000;

export default function FeedPage() {
  const [records, setRecords] = useState<WalkRecord[] | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const list = await listRecords(supabase);
    setRecords(list);
    const paths = list.map((r) => r.image_url);
    if (paths.length > 0) {
      const map = await getSignedUrls(supabase, paths);
      setUrls(map);
    }
  }, []);

  useEffect(() => {
    // 마운트 시 1회 데이터 패칭 — setState는 fetch 완료 후 비동기로 일어난다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  // 캡션이 백그라운드에서 채워지는 동안(=pending) 피드 카드가 자동으로 갱신되도록 짧게 폴링한다.
  useEffect(() => {
    if (!records || !records.some((r) => r.caption_status === "pending")) return;
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [records, refresh]);

  async function retry(record: WalkRecord) {
    setRetryingId(record.id);
    try {
      const supabase = createClient();
      const url = urls[record.image_url] ?? (await getSignedUrl(supabase, record.image_url));
      const imageBlob = await fetch(url).then((r) => r.blob());
      const base64 = await blobToBase64(imageBlob);

      const result = await analyzeImage({
        imageBase64: base64,
        mimeType: imageBlob.type || "image/jpeg",
        capturedAt: record.captured_at,
      });

      if (result.ok) {
        await applyAnalyzeResult(supabase, record.id, result);
      } else if (result.reason === "no_api_key") {
        await markCaptionStatus(supabase, record.id, "skipped");
      } else {
        await markCaptionStatus(supabase, record.id, "failed");
      }
    } finally {
      setRetryingId(null);
      refresh();
    }
  }

  if (records === null) return null;

  return (
    <div className="flex flex-col px-[22px]">
      <h1 className="text-screen-title mb-2 text-ink">피드</h1>

      {records.length === 0 ? (
        <EmptyState
          illustration={<Illustration variant="empty-feed" />}
          title="첫 장면을 찍어보세요"
          subtitle="촬영 한 번으로 캡션과 무드가 자동으로 붙습니다."
          action={
            <Link href="/record/new">
              <Button>찍으러 가기</Button>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col">
          {records.map((record) => (
            <RecordCardMinimal
              key={record.id}
              record={record}
              imageUrl={urls[record.image_url]}
              onRetry={() => retry(record)}
              retrying={retryingId === record.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
