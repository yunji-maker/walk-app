"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { LogoutIcon } from "@/components/icons";

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setEmail(user?.email ?? null);
    })();
  }, []);

  async function onLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="flex flex-col gap-6 px-[22px]">
      <h1 className="text-screen-title text-ink">설정</h1>

      <div className="flex flex-col gap-1 rounded-card border border-line bg-card p-4">
        <p className="text-label text-ink-3">계정</p>
        <p className="text-body-15 text-ink">{email ?? "-"}</p>
      </div>

      <Button variant="secondary" onClick={onLogout} disabled={loggingOut} className="w-full gap-2">
        <LogoutIcon className="h-4 w-4" />
        {loggingOut ? "로그아웃하는 중…" : "로그아웃"}
      </Button>
    </div>
  );
}
