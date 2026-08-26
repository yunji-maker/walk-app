"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // 등록 실패는 조용히 무시 — PWA 설치 없이도 앱은 동작해야 한다.
      });
    }
  }, []);

  return null;
}
