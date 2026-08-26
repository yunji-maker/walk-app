export function SkeletonLines({ label }: { label?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="h-[13px] w-3/4 animate-shimmer rounded-[6px]" />
      <div className="h-[13px] w-1/2 animate-shimmer rounded-[6px]" />
      {label && <p className="text-meta mt-1 text-ink-3">{label}</p>}
    </div>
  );
}
