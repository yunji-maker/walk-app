const SEOUL_TZ = "Asia/Seoul";

/**
 * Vercel 서버는 UTC로 동작한다. 계절·시간대·요일 계산은 절대 서버 로컬 시간을
 * 그대로 쓰지 않고, 항상 이 타임존을 명시해 계산한다 (PRD §9 명시 함정).
 */
function seoulParts(date: Date): { month: number; hour: number; weekday: string } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SEOUL_TZ,
    month: "numeric",
    hour: "numeric",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

  return {
    month: Number(get("month")),
    hour: Number(get("hour")),
    weekday: get("weekday"), // "Mon", "Tue", ...
  };
}

export type Season = "봄" | "여름" | "가을" | "겨울";
export type TimeOfDay = "새벽" | "아침" | "낮" | "저녁" | "밤";

export function seasonAndTimeOfDay(date: Date | string): { season: Season; timeOfDay: TimeOfDay } {
  const d = typeof date === "string" ? new Date(date) : date;
  const { month, hour } = seoulParts(d);

  let season: Season;
  if (month >= 3 && month <= 5) season = "봄";
  else if (month >= 6 && month <= 8) season = "여름";
  else if (month >= 9 && month <= 11) season = "가을";
  else season = "겨울";

  let timeOfDay: TimeOfDay;
  if (hour >= 5 && hour < 8) timeOfDay = "새벽";
  else if (hour >= 8 && hour < 12) timeOfDay = "아침";
  else if (hour >= 12 && hour < 18) timeOfDay = "낮";
  else if (hour >= 18 && hour < 21) timeOfDay = "저녁";
  else timeOfDay = "밤";

  return { season, timeOfDay };
}

const WEEKDAY_ORDER = ["월", "화", "수", "목", "금", "토", "일"] as const;
export type WeekdayLabel = (typeof WEEKDAY_ORDER)[number];
export const WEEKDAYS_MON_FIRST: WeekdayLabel[] = [...WEEKDAY_ORDER];

const EN_TO_KO: Record<string, WeekdayLabel> = {
  Mon: "월",
  Tue: "화",
  Wed: "수",
  Thu: "목",
  Fri: "금",
  Sat: "토",
  Sun: "일",
};

/** 대시보드 요일별 집계용 — 반드시 Asia/Seoul 기준으로 요일을 판정한다. */
export function weekdayKeySeoul(date: Date | string): WeekdayLabel {
  const d = typeof date === "string" ? new Date(date) : date;
  const { weekday } = seoulParts(d);
  return EN_TO_KO[weekday] ?? "월";
}

export function formatDateSeoul(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: SEOUL_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(d)
    .replace(/\. /g, ".")
    .replace(/\.$/, "");
}
