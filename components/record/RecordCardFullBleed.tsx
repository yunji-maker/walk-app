import Image from "next/image";
import { MoodBadge } from "./MoodBadge";
import type { MoodName } from "@/lib/mood";

interface RecordCardFullBleedProps {
  imageUrl?: string;
  caption: string;
  mood?: MoodName | null;
}

/**
 * Card B(풀블리드) — 기록 상세 화면의 히어로 영역으로 재사용한다(피드 목록에는 쓰지 않음).
 * 디자인 문서는 캡션/무드 옆에 "장소" 표기도 두지만, 데이터 모델에 별도 place 필드가 없어
 * (장소 맥락은 캡션 문장에 이미 녹아 있음) 캡션·무드만 오버레이한다.
 */
export function RecordCardFullBleed({ imageUrl, caption, mood }: RecordCardFullBleedProps) {
  return (
    <div className="relative h-[392px] w-full overflow-hidden bg-subtle">
      {imageUrl && (
        <Image src={imageUrl} alt="" fill sizes="430px" className="object-cover" unoptimized />
      )}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-[22px] pb-6 pt-16">
        {mood && <MoodBadge mood={mood} onPhoto />}
        <p className="text-fullbleed-caption text-ink-inverse">{caption}</p>
      </div>
    </div>
  );
}
