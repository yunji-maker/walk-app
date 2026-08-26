import { moodColor } from "@/lib/mood";

/**
 * 온보딩 3장 + 빈 피드에서만 쓰는 일러스트.
 * 규칙(산책기록-디자인시스템.md §5): 원·둥근사각형만, 장면당 유채색 3~4개, 흰 테두리로 겹침 분리.
 */
export type IllustrationVariant = "capture" | "ai" | "map" | "empty-feed";

const BG = "oklch(0.965 0.018 85)";
const STROKE = "oklch(0.99 0.004 85)";

const ACCENT = {
  calm: moodColor("고요", "pin"),
  warm: moodColor("따뜻", "pin"),
  lively: moodColor("활기", "pin"),
  flutter: moodColor("설렘", "pin"),
};

export function Illustration({ variant }: { variant: IllustrationVariant }) {
  return (
    <svg viewBox="0 0 200 160" className="h-40 w-full max-w-[260px]" role="img" aria-hidden>
      <rect x="0" y="0" width="200" height="160" rx="26" fill={BG} />
      {variant === "capture" && (
        <>
          <circle cx="82" cy="80" r="38" fill={ACCENT.warm} stroke={STROKE} strokeWidth={4} />
          <rect
            x="104"
            y="46"
            width="58"
            height="58"
            rx="18"
            fill={ACCENT.calm}
            stroke={STROKE}
            strokeWidth={4}
          />
          <circle cx="146" cy="112" r="12" fill={ACCENT.lively} stroke={STROKE} strokeWidth={4} />
        </>
      )}
      {variant === "ai" && (
        <>
          <rect
            x="46"
            y="42"
            width="92"
            height="60"
            rx="20"
            fill={ACCENT.calm}
            stroke={STROKE}
            strokeWidth={4}
          />
          <circle cx="60" cy="112" r="14" fill={ACCENT.calm} stroke={STROKE} strokeWidth={4} />
          <circle cx="128" cy="66" r="10" fill={ACCENT.flutter} stroke={STROKE} strokeWidth={4} />
          <circle cx="96" cy="90" r="7" fill={ACCENT.warm} stroke={STROKE} strokeWidth={4} />
        </>
      )}
      {variant === "map" && (
        <>
          <rect
            x="42"
            y="36"
            width="116"
            height="88"
            rx="20"
            fill={ACCENT.calm}
            stroke={STROKE}
            strokeWidth={4}
            opacity={0.5}
          />
          <circle cx="80" cy="78" r="11" fill={ACCENT.flutter} stroke={STROKE} strokeWidth={4} />
          <circle cx="120" cy="60" r="9" fill={ACCENT.lively} stroke={STROKE} strokeWidth={4} />
          <circle cx="112" cy="100" r="8" fill={ACCENT.warm} stroke={STROKE} strokeWidth={4} />
        </>
      )}
      {variant === "empty-feed" && (
        <>
          <circle cx="100" cy="82" r="40" fill={ACCENT.calm} stroke={STROKE} strokeWidth={4} />
          <rect
            x="118"
            y="52"
            width="40"
            height="40"
            rx="14"
            fill={ACCENT.warm}
            stroke={STROKE}
            strokeWidth={4}
          />
          <circle cx="100" cy="82" r="14" fill={BG} stroke={STROKE} strokeWidth={4} />
        </>
      )}
    </svg>
  );
}
