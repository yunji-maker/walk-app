import type { ReactNode } from "react";

export function TagChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-chip bg-subtle px-3 py-[7px] text-[13px] text-ink-2">
      #{children}
    </span>
  );
}
