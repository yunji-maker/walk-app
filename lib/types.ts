import type { MoodName } from "./mood";

export type CaptionStatus = "pending" | "done" | "failed" | "skipped";
export type CaptionSource = "ai" | "edited";

export interface WalkRecord {
  id: string;
  user_id: string;
  image_url: string; // storage object path, e.g. "{user_id}/{uuid}.jpg"
  lat: number | null;
  lng: number | null;
  caption: string | null;
  tags: string[] | null;
  mood: MoodName | null;
  caption_source: CaptionSource | null;
  caption_status: CaptionStatus;
  captured_at: string; // ISO timestamptz
  created_at: string;
}

export interface AnalyzeRequestBody {
  imageBase64: string;
  mimeType: string;
  capturedAt: string;
}

export type AnalyzeSuccess = {
  ok: true;
  caption: string;
  tags: string[];
  mood: MoodName;
};

export type AnalyzeFailureReason =
  | "no_api_key"
  | "unauthorized"
  | "bad_request"
  | "analyze_failed";

export type AnalyzeFailure = {
  ok: false;
  reason: AnalyzeFailureReason;
};

export type AnalyzeResponse = AnalyzeSuccess | AnalyzeFailure;
