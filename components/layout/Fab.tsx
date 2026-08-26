import Link from "next/link";
import { CameraIcon } from "@/components/icons";

/** 62×62 원, ink 배경, 흰 테두리 4px, 탭바 위 -24px. 부모(TabBar 래퍼)는 relative여야 한다. */
export function Fab() {
  return (
    <Link
      href="/record/new"
      aria-label="찍으러 가기"
      className="absolute left-1/2 -top-6 z-20 flex h-[62px] w-[62px] -translate-x-1/2 items-center justify-center rounded-full border-4 border-app bg-ink shadow-fab transition-transform active:scale-95"
    >
      <CameraIcon className="h-6 w-6 text-ink-inverse" />
    </Link>
  );
}
