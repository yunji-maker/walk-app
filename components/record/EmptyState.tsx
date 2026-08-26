import type { ReactNode } from "react";

interface EmptyStateProps {
  illustration?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function EmptyState({ illustration, title, subtitle, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      {illustration}
      <div className="flex flex-col gap-1.5">
        <p className="text-minimal-caption font-medium text-ink">{title}</p>
        {subtitle && <p className="text-label text-ink-3">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
