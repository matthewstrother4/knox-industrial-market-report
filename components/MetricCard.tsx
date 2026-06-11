export function MetricCard({
  label,
  value,
  footnote,
  accent = false,
}: {
  label: string;
  value: string;
  footnote?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border bg-white p-5 ${
        accent ? "border-orange/40 ring-1 ring-orange/20" : "border-slate-200"
      }`}
    >
      <div
        className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-500"
        title={footnote}
      >
        {label}
        {footnote && (
          <span
            className="cursor-help text-slate-300"
            aria-label={footnote}
            title={footnote}
          >
            ⓘ
          </span>
        )}
      </div>
      <div className="mt-2 text-3xl font-bold tracking-tight text-navy">
        {value}
      </div>
      {footnote && (
        <p className="mt-2 text-[11px] leading-snug text-slate-400">{footnote}</p>
      )}
    </div>
  );
}
