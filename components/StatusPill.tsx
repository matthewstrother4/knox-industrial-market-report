// Maps free-text status values from the sheet to a small colored pill.
function toneFor(status: string): string {
  const s = status.toLowerCase();
  if (/(available|active|for lease|for sale|listed|on market)/.test(s))
    return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
  if (/(under contract|pending|loi|negotiat)/.test(s))
    return "bg-amber-50 text-amber-700 ring-amber-600/20";
  if (/(sold|leased|closed|complete|delivered)/.test(s))
    return "bg-slate-100 text-slate-600 ring-slate-500/20";
  if (/(construction|proposed|planned|build-to-suit|bts|pipeline)/.test(s))
    return "bg-orange/10 text-orange ring-orange/30";
  return "bg-slate-100 text-slate-600 ring-slate-500/20";
}

export function StatusPill({ status }: { status: string }) {
  if (!status || status === "—") return <span className="text-slate-400">—</span>;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${toneFor(
        status
      )}`}
    >
      {status}
    </span>
  );
}
