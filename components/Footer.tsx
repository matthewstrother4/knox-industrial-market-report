import { config } from "@/config";

function telHref(phone: string) {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-lg font-bold text-white">{config.firmName}</div>
            <div className="text-sm text-orange">{config.teamName}</div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {config.contacts.map((c) => (
              <div key={c.email} className="text-sm">
                <div className="font-semibold text-white">{c.name}</div>
                <a
                  href={`mailto:${c.email}`}
                  className="block text-slate-300 hover:text-orange"
                >
                  {c.email}
                </a>
                <a
                  href={telHref(c.phone)}
                  className="block text-slate-300 hover:text-orange"
                >
                  {c.phone}
                </a>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-slate-400">
          Data compiled by the {config.teamName}. Market context only; not a
          guarantee of value. Sourced vacancy via third-party market data.
        </p>
      </div>
    </footer>
  );
}
