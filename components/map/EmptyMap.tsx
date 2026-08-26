export function EmptyMap() {
  return (
    <div className="flex h-full items-center justify-center px-[22px]">
      <div className="max-w-[280px] rounded-card border border-line bg-card p-6 text-center shadow-popup">
        <p className="text-minimal-caption text-ink">아직 핀이 없습니다</p>
        <p className="text-label mt-1 text-ink-3">밖에서 한 장 찍으면 여기에 첫 핀이 찍힙니다.</p>
      </div>
    </div>
  );
}
