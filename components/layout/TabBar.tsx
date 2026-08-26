"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import type { ComponentType, SVGProps } from "react";
import { FeedIcon, MapIcon, DashboardIcon, SettingsIcon } from "@/components/icons";
import { Fab } from "./Fab";

interface TabDef {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const LEFT_TABS: TabDef[] = [
  { href: "/feed", label: "피드", Icon: FeedIcon },
  { href: "/map", label: "지도", Icon: MapIcon },
];
const RIGHT_TABS: TabDef[] = [
  { href: "/dashboard", label: "대시보드", Icon: DashboardIcon },
  { href: "/settings", label: "설정", Icon: SettingsIcon },
];

function TabItem({ href, label, Icon }: TabDef) {
  const pathname = usePathname();
  const active = pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={clsx(
        "flex flex-1 flex-col items-center justify-center gap-1",
        active ? "text-ink" : "text-ink-3",
      )}
    >
      <Icon className="h-6 w-6" strokeWidth={active ? 2.1 : 1.8} />
      <span className="text-tab-label">{label}</span>
    </Link>
  );
}

/** 높이 92, 4탭이 FAB를 사이에 두고 분리, blur 배경. 부모가 이 컴포넌트를 relative 래퍼로 감싸고 Fab을 함께 렌더링한다. */
export function TabBar() {
  return (
    <nav
      className="relative flex h-[92px] items-stretch border-t border-line bg-app/85 px-1 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <Fab />
      <div className="flex flex-1">
        {LEFT_TABS.map((tab) => (
          <TabItem key={tab.href} {...tab} />
        ))}
      </div>
      <div className="w-[70px] shrink-0" aria-hidden />
      <div className="flex flex-1">
        {RIGHT_TABS.map((tab) => (
          <TabItem key={tab.href} {...tab} />
        ))}
      </div>
    </nav>
  );
}
