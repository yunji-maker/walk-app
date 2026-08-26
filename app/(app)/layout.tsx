import type { ReactNode } from "react";
import { TabBar } from "@/components/layout/TabBar";

export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1 pb-[128px] pt-[62px]">{children}</main>
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[430px]">
        <TabBar />
      </div>
    </div>
  );
}
