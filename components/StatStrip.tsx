export type Stat = { label: string; value: string; sub?: string };

/** A responsive row of headline numbers shown above each data table. */
export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((s) => (
        <div key={s.label} className="bg-white px-4 py-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {s.label}
          </dt>
          <dd className="mt-1 text-xl font-bold text-navy">{s.value}</dd>
          {s.sub && <dd className="text-xs text-slate-400">{s.sub}</dd>}
        </div>
      ))}
    </div>
  );
}
