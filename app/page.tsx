"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MIN_SPLASH_MS = 1500;

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const start = Date.now();

    async function resolve() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const onboarded =
        typeof window !== "undefined" && window.localStorage.getItem("onboarded") === "true";

      const wait = Math.max(0, MIN_SPLASH_MS - (Date.now() - start));

      setTimeout(() => {
        if (cancelled) return;
        if (!onboarded) router.replace("/onboarding");
        else if (!session) router.replace("/login");
        else router.replace("/feed");
      }, wait);
    }

    resolve();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="h-16 w-16 rounded-full bg-ink" />
      <p className="text-screen-title text-ink">산책기록</p>
    </div>
  );
}
