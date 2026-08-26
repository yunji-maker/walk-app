"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getRecord, getSignedUrl, saveEditedCaption } from "@/lib/records";
import { MOODS, moodColor, type MoodName } from "@/lib/mood";
import type { WalkRecord } from "@/lib/types";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ChevronLeftIcon } from "@/components/icons";
import clsx from "clsx";

export default function EditCaptionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [record, setRecord] = useState<WalkRecord | null>(null);
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [caption, setCaption] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [mood, setMood] = useState<MoodName | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = createClient();
      const r = await getRecord(supabase, id);
      if (!active || !r) return;
      setRecord(r);
      setCaption(r.caption ?? "");
      setTagsText((r.tags ?? []).join(", "));
      setMood(r.mood);
      const url = await getSignedUrl(supabase, r.image_url);
      if (active) setImageUrl(url);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (!record) return null;

  const parsedTags = tagsText
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 5);

  const unchanged =
    caption.trim() === (record.caption ?? "") &&
    JSON.stringify(parsedTags) === JSON.stringify(record.tags ?? []) &&
    mood === record.mood;

  const canSave = caption.trim().length > 0 && parsedTags.length >= 3 && mood !== null;

  async function onSave() {
    if (!mood || !canSave) return;
    setSaving(true);
    try {
      if (!unchanged) {
        const supabase = createClient();
        await saveEditedCaption(supabase, record!.id, {
          caption: caption.trim(),
          tags: parsedTags,
          mood,
        });
      }
      router.replace(`/record/${record!.id}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 px-[22px] pb-4">
        <Link href={`/record/${record.id}`} aria-label="뒤로">
          <ChevronLeftIcon className="h-5 w-5 text-ink" />
        </Link>
        <p className="text-screen-title text-ink">캡션 확인·수정</p>
      </div>

      <div className="flex flex-col gap-5 px-[22px] pb-10">
        <div className="relative h-[220px] w-full overflow-hidden rounded-card bg-subtle">
          {imageUrl && (
            <Image src={imageUrl} alt="" fill sizes="430px" className="object-cover" unoptimized />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-label text-ink-2">캡션</label>
          <Textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={80}
            placeholder="사진에 보이는 것을 담담하게 적어보세요"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-label text-ink-2">태그 (쉼표로 구분, 3~5개)</label>
          <Textarea rows={1} value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-label text-ink-2">무드</label>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const selected = mood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={clsx(
                    "rounded-badge px-3 py-1.5 text-[13px] font-medium transition-transform",
                    selected && "scale-105 ring-2 ring-ink ring-offset-2 ring-offset-app",
                  )}
                  style={{
                    background: moodColor(m, "badgeBg"),
                    color: moodColor(m, "badgeText"),
                  }}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        <Button onClick={onSave} disabled={!canSave || saving} className="mt-2 w-full">
          {saving ? "저장하는 중…" : "저장"}
        </Button>
      </div>
    </div>
  );
}
