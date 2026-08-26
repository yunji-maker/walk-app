"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Illustration, type IllustrationVariant } from "@/components/onboarding/Illustration";
import { Button } from "@/components/ui/Button";

const SLIDES: { variant: IllustrationVariant; headline: string }[] = [
  { variant: "capture", headline: "걷다가 마음에 든 장면을 찍으세요" },
  { variant: "ai", headline: "AI가 캡션과 무드를 붙여드려요" },
  { variant: "map", headline: "위치는 지도에 핀으로 쌓입니다" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [index, setIndex] = useState(0);

  function finish() {
    window.localStorage.setItem("onboarded", "true");
    router.replace("/login");
  }

  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  return (
    <div className="flex flex-1 flex-col px-[22px] pb-10 pt-[62px]">
      <div className="flex justify-end">
        <button type="button" onClick={finish} className="text-label text-ink-3">
          건너뛰기
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-8">
        <Illustration variant={slide.variant} />
        <p className="text-onboarding-head max-w-[280px] text-center text-ink">{slide.headline}</p>
      </div>

      <div className="mb-8 flex justify-center gap-2">
        {SLIDES.map((s, i) => (
          <span
            key={s.variant}
            className={clsx(
              "h-1.5 rounded-full transition-all",
              i === index ? "w-6 bg-ink" : "w-1.5 bg-line-strong",
            )}
          />
        ))}
      </div>

      <Button
        onClick={() => (isLast ? finish() : setIndex((i) => i + 1))}
        className="w-full"
      >
        {isLast ? "시작하기" : "다음"}
      </Button>
    </div>
  );
}
