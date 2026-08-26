"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { resizeImage } from "@/lib/resizeImage";
import { getPosition } from "@/lib/geolocation";
import {
  applyAnalyzeResult,
  createRecordDraft,
  markCaptionStatus,
  uploadPhoto,
} from "@/lib/records";
import { analyzeImage } from "@/lib/analyze";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CameraIcon, GalleryIcon } from "@/components/icons";

export default function NewRecordPage() {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  function close() {
    setOpen(false);
    router.replace("/feed");
  }

  async function handleFile(file: File, fromCamera: boolean) {
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("로그인이 필요합니다.");

      const resized = await resizeImage(file);

      // 위치는 첫 촬영(카메라) 경로에서만 요청한다 — 갤러리는 항상 null.
      let lat: number | null = null;
      let lng: number | null = null;
      if (fromCamera) {
        const pos = await getPosition();
        if (pos.ok) {
          lat = pos.lat;
          lng = pos.lng;
          window.localStorage.removeItem("locationDenied");
        } else if (pos.reason === "denied") {
          window.localStorage.setItem("locationDenied", "true");
        }
      }

      const path = await uploadPhoto(supabase, user.id, resized.blob);
      const capturedAt = new Date().toISOString();
      const record = await createRecordDraft(supabase, {
        userId: user.id,
        imagePath: path,
        lat,
        lng,
        capturedAt,
      });

      // 저장 완료 — 즉시 피드로 복귀한다 (15초 이내 요건). 캡션은 아래에서 백그라운드로 채운다.
      router.replace("/feed");

      analyzeImage({
        imageBase64: resized.base64,
        mimeType: resized.mimeType,
        capturedAt,
      })
        .then((result) => {
          if (result.ok) return applyAnalyzeResult(supabase, record.id, result);
          if (result.reason === "no_api_key") return markCaptionStatus(supabase, record.id, "skipped");
          return markCaptionStatus(supabase, record.id, "failed");
        })
        .catch(() => markCaptionStatus(supabase, record.id, "failed"));
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    }
  }

  return (
    <>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file, true);
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file, false);
        }}
      />

      <BottomSheet open={open} onClose={close}>
        <div className="flex flex-col gap-3">
          <p className="text-screen-title text-ink">기록 남기기</p>
          {error && <p className="text-body-15 text-fail">{error}</p>}

          <button
            type="button"
            disabled={busy}
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-3 rounded-field-sm border border-line-strong px-4 py-4 text-left disabled:opacity-40"
          >
            <CameraIcon className="h-6 w-6 text-ink" />
            <span className="text-body-15 text-ink">촬영하기</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => galleryInputRef.current?.click()}
            className="flex items-center gap-3 rounded-field-sm border border-line-strong px-4 py-4 text-left disabled:opacity-40"
          >
            <GalleryIcon className="h-6 w-6 text-ink" />
            <span className="text-body-15 text-ink">갤러리에서 선택</span>
          </button>

          {busy && <p className="text-label text-ink-3">저장하는 중…</p>}
        </div>
      </BottomSheet>
    </>
  );
}
