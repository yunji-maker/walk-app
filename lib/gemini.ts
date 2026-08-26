import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { seasonAndTimeOfDay } from "./date";
import { MOODS, isMoodName, type MoodName } from "./mood";

const MODEL_NAME = "gemini-2.5-flash";

function buildPrompt(capturedAt: string): string {
  const { season, timeOfDay } = seasonAndTimeOfDay(capturedAt);
  return [
    "당신은 산책 중 찍은 사진을 보고 짧은 관찰 기록을 작성하는 도우미입니다.",
    "",
    "사진에 실제로 보이는 것만 서술하세요. 보이지 않는 사실을 추측하거나 지어내지 마세요.",
    "문장은 최대 2문장, 전체 40자 내외로 짧게 쓰세요.",
    "이모지, 감탄사, 과장된 형용사를 쓰지 마세요.",
    '관찰을 담담한 서술형 문장으로 마무리하세요 (예: "~남아 있었다").',
    "",
    `현재 계절: ${season} (${timeOfDay}) — 계절감·시간대 표현에만 참고하고, 사진에 없는 다른 사실은 만들지 마세요.`,
    "장소 맥락(골목/공원/하천 등)은 사진에서 직접 읽어냅니다. 좌표는 제공되지 않습니다.",
    "",
    "다음 JSON 스키마로만 응답하세요:",
    "{",
    '  "caption": string,',
    '  "tags": string[],      // 3~5개, 사진 속 사물/장소/계절 관련 명사',
    `  "mood": ${MOODS.map((m) => `"${m}"`).join(" | ")}`,
    "}",
  ].join("\n");
}

export interface GeminiResult {
  caption: string;
  tags: string[];
  mood: MoodName;
}

export class AnalyzeError extends Error {}

export async function analyzeWalkPhoto(params: {
  imageBase64: string;
  mimeType: string;
  capturedAt: string;
}): Promise<GeminiResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AnalyzeError("no_api_key");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
          caption: { type: SchemaType.STRING },
          tags: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
          mood: { type: SchemaType.STRING, format: "enum", enum: [...MOODS] },
        },
        required: ["caption", "tags", "mood"],
      },
    },
  });

  let text: string;
  try {
    const result = await model.generateContent([
      { text: buildPrompt(params.capturedAt) },
      { inlineData: { mimeType: params.mimeType, data: params.imageBase64 } },
    ]);
    text = result.response.text();
  } catch (err) {
    // 상세는 호출부(API 라우트)에서 서버 로그로만 남긴다.
    throw new AnalyzeError("gemini_request_failed", { cause: err });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new AnalyzeError("gemini_response_not_json", { cause: err });
  }

  return validateAndClamp(parsed);
}

function validateAndClamp(parsed: unknown): GeminiResult {
  if (typeof parsed !== "object" || parsed === null) {
    throw new AnalyzeError("gemini_response_shape_invalid");
  }
  const obj = parsed as Record<string, unknown>;

  const caption = typeof obj.caption === "string" ? obj.caption.trim().slice(0, 80) : "";
  if (!caption) throw new AnalyzeError("gemini_response_shape_invalid");

  let tags = Array.isArray(obj.tags) ? obj.tags.filter((t): t is string => typeof t === "string") : [];
  tags = tags.map((t) => t.trim()).filter(Boolean).slice(0, 5);
  if (tags.length < 3) throw new AnalyzeError("gemini_response_shape_invalid");

  const moodRaw = typeof obj.mood === "string" ? obj.mood.trim() : "";
  const mood: MoodName = isMoodName(moodRaw) ? moodRaw : MOODS[0];

  return { caption, tags, mood };
}
