export const MOOD_HUE = {
  고요: 232,
  설렘: 355,
  쓸쓸: 288,
  따뜻: 62,
  활기: 148,
  몽롱: 312,
} as const;

export type MoodName = keyof typeof MOOD_HUE;

export const MOODS = Object.keys(MOOD_HUE) as MoodName[];

export function isMoodName(value: string | null | undefined): value is MoodName {
  return !!value && value in MOOD_HUE;
}

type MoodTier = "pin" | "badgeBg" | "badgeText";

/** 산책기록-디자인시스템.md §1 — 뱃지·파이·핀이 항상 같은 hue를 공유하도록 여기서만 계산한다. */
export function moodColor(name: MoodName, tier: MoodTier): string {
  const h = MOOD_HUE[name];
  if (tier === "pin") return `oklch(0.70 0.14 ${h})`;
  if (tier === "badgeBg") return `oklch(0.94 0.045 ${h})`;
  return `oklch(0.42 0.11 ${h})`;
}
