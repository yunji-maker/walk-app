import { NextRequest, NextResponse } from "next/server";
import { createBearerClient } from "@/lib/supabase/server";
import { analyzeWalkPhoto, AnalyzeError } from "@/lib/gemini";
import type { AnalyzeRequestBody, AnalyzeResponse } from "@/lib/types";

export const runtime = "nodejs";

function json(body: AnalyzeResponse, status: number) {
  return NextResponse.json(body, { status });
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : null;

  if (!token) {
    return json({ ok: false, reason: "unauthorized" }, 401);
  }

  const supabase = createBearerClient(token);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return json({ ok: false, reason: "unauthorized" }, 401);
  }

  let body: Partial<AnalyzeRequestBody>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, reason: "bad_request" }, 400);
  }

  if (
    typeof body.imageBase64 !== "string" ||
    typeof body.mimeType !== "string" ||
    typeof body.capturedAt !== "string" ||
    !body.imageBase64
  ) {
    return json({ ok: false, reason: "bad_request" }, 400);
  }

  try {
    const result = await analyzeWalkPhoto({
      imageBase64: body.imageBase64,
      mimeType: body.mimeType,
      capturedAt: body.capturedAt,
    });
    return json({ ok: true, ...result }, 200);
  } catch (err) {
    if (err instanceof AnalyzeError && err.message === "no_api_key") {
      return json({ ok: false, reason: "no_api_key" }, 200);
    }
    // 상세(스택, 원본 에러)는 서버 로그에만 남기고 클라이언트엔 절대 노출하지 않는다.
    console.error("[/api/analyze] analyze_failed", err);
    return json({ ok: false, reason: "analyze_failed" }, 502);
  }
}
