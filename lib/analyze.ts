import { createClient } from "./supabase/client";
import type { AnalyzeResponse } from "./types";

/**
 * 모듈 레벨 함수로 호출한다 — 컴포넌트 unmount에 걸린 useEffect cleanup으로
 * 감싸지 않는다. 사용자가 피드로 돌아가도 이 요청은 계속 진행되어야 한다.
 */
export async function analyzeImage(params: {
  imageBase64: string;
  mimeType: string;
  capturedAt: string;
}): Promise<AnalyzeResponse> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { ok: false, reason: "unauthorized" };
  }

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(params),
    });
    return (await res.json()) as AnalyzeResponse;
  } catch {
    return { ok: false, reason: "analyze_failed" };
  }
}
