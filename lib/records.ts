import type { SupabaseClient } from "@supabase/supabase-js";
import type { MoodName } from "./mood";
import type { WalkRecord } from "./types";

const BUCKET = "walk-photos";
const SIGNED_URL_TTL = 60 * 60; // 1시간

export async function uploadPhoto(
  supabase: SupabaseClient,
  userId: string,
  blob: Blob,
): Promise<string> {
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function getSignedUrl(supabase: SupabaseClient, path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL);
  if (error || !data) throw error ?? new Error("서명된 URL을 발급하지 못했습니다.");
  return data.signedUrl;
}

/** 피드/지도처럼 여러 장을 한 번에 보여줄 때 — 개별 발급보다 왕복이 적다. */
export async function getSignedUrls(
  supabase: SupabaseClient,
  paths: string[],
): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL);
  if (error || !data) throw error ?? new Error("서명된 URL을 발급하지 못했습니다.");

  const map: Record<string, string> = {};
  data.forEach((item) => {
    if (item.signedUrl && item.path) map[item.path] = item.signedUrl;
  });
  return map;
}

export async function deletePhoto(supabase: SupabaseClient, path: string) {
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw error;
}

export async function createRecordDraft(
  supabase: SupabaseClient,
  params: {
    userId: string;
    imagePath: string;
    lat: number | null;
    lng: number | null;
    capturedAt: string;
  },
): Promise<WalkRecord> {
  const { data, error } = await supabase
    .from("records")
    .insert({
      user_id: params.userId,
      image_url: params.imagePath,
      lat: params.lat,
      lng: params.lng,
      captured_at: params.capturedAt,
      caption_status: "pending",
    })
    .select()
    .single();
  if (error || !data) throw error ?? new Error("기록을 저장하지 못했습니다.");
  return data as WalkRecord;
}

export async function applyAnalyzeResult(
  supabase: SupabaseClient,
  id: string,
  result: { caption: string; tags: string[]; mood: MoodName },
) {
  const { error } = await supabase
    .from("records")
    .update({
      caption: result.caption,
      tags: result.tags,
      mood: result.mood,
      caption_source: "ai",
      caption_status: "done",
    })
    .eq("id", id);
  if (error) throw error;
}

export async function markCaptionStatus(
  supabase: SupabaseClient,
  id: string,
  status: "failed" | "skipped",
) {
  const { error } = await supabase.from("records").update({ caption_status: status }).eq("id", id);
  if (error) throw error;
}

export async function saveEditedCaption(
  supabase: SupabaseClient,
  id: string,
  edited: { caption: string; tags: string[]; mood: MoodName },
) {
  const { error } = await supabase
    .from("records")
    .update({
      caption: edited.caption,
      tags: edited.tags,
      mood: edited.mood,
      caption_source: "edited",
      caption_status: "done",
    })
    .eq("id", id);
  if (error) throw error;
}

export async function listRecords(supabase: SupabaseClient): Promise<WalkRecord[]> {
  const { data, error } = await supabase
    .from("records")
    .select("*")
    .order("captured_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as WalkRecord[];
}

export async function getRecord(supabase: SupabaseClient, id: string): Promise<WalkRecord | null> {
  const { data, error } = await supabase.from("records").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as WalkRecord | null;
}

export async function deleteRecord(supabase: SupabaseClient, record: WalkRecord) {
  const { error } = await supabase.from("records").delete().eq("id", record.id);
  if (error) throw error;
  await deletePhoto(supabase, record.image_url).catch(() => {
    // 스토리지 삭제 실패는 기록 삭제를 막지 않는다 — 조용히 무시.
  });
}
