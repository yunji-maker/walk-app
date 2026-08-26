"use client";

import { WarningIcon } from "@/components/icons";

interface LocationDeniedBannerProps {
  onDismiss: () => void;
}

/**
 * 위치 권한 거부 안내 — 브라우저 웹페이지에서 OS 설정을 직접 열 수 있는 표준 API가 없어,
 * "설정 열기"는 안내를 확인했다는 의미로 배너를 닫는 동작으로 둔다.
 */
export function LocationDeniedBanner({ onDismiss }: LocationDeniedBannerProps) {
  return (
    <div className="mx-[22px] mb-3 flex items-start gap-2.5 rounded-field border border-warn-border bg-warn-bg p-3.5">
      <WarningIcon className="mt-0.5 h-4 w-4 shrink-0 text-warn-text" />
      <div className="flex-1">
        <p className="text-body-15 text-warn-text">
          위치 권한이 꺼져 있어 새 기록에 위치를 남길 수 없습니다.
        </p>
        <p className="text-label mt-1 text-warn-text">
          브라우저 주소창 왼쪽의 사이트 설정에서 위치 권한을 허용하면 다음 촬영부터 기록됩니다.
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="text-label mt-2 font-medium text-warn-text underline underline-offset-2"
        >
          설정 열기
        </button>
      </div>
    </div>
  );
}
