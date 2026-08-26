export function ChartEmptyCard({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-card border border-line bg-card p-5">
      <p className="text-label mb-2 text-ink-2">{title}</p>
      <p className="text-body-15 text-ink-3">{message}</p>
    </div>
  );
}
