import { moodColor, type MoodName } from "@/lib/mood";

interface MoodBadgeProps {
  mood: MoodName;
  /** 사진 위에서는 핀 강도 배경 + 흰 글씨를 쓴다 (산책기록-디자인시스템.md §4). */
  onPhoto?: boolean;
}

export function MoodBadge({ mood, onPhoto = false }: MoodBadgeProps) {
  const style = onPhoto
    ? { background: moodColor(mood, "pin"), color: "var(--color-ink-inverse)" }
    : { background: moodColor(mood, "badgeBg"), color: moodColor(mood, "badgeText") };

  return (
    <span
      className="inline-flex h-[22px] items-center rounded-badge px-2.5 text-[12px] font-medium"
      style={style}
    >
      {mood}
    </span>
  );
}
