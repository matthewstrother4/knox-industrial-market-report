import { config } from "@/config";
import { fmtText } from "@/lib/format";

export function Hero({ asOf }: { asOf: string | undefined }) {
  return (
    <header id="top" className="relative overflow-hidden bg-navy text-white">
      {/* Subtle orange accent wash — kept understated and institutional. */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-orange">
          {config.teamName} · {config.firmName}
        </div>
        <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
          {config.reportTitle}
        </h1>
        <p className="mt-4 text-base text-slate-300 sm:text-lg">
          {config.reportSubtitle}
        </p>
        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-sm">
          <span className="h-2 w-2 rounded-full bg-orange" />
          <span className="text-slate-200">
            Updated as of{" "}
            <span className="font-semibold text-white">{fmtText(asOf)}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
