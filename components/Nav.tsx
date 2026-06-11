"use client";

import { config } from "@/config";

const LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#sale-comps", label: "Sale Comps" },
  { href: "#lease-comps", label: "Lease Comps" },
  { href: "#for-sale", label: "For Sale" },
  { href: "#for-lease", label: "For Lease" },
  { href: "#pipeline", label: "Pipeline" },
  { href: "#valuation", label: "Valuation" },
];

export function Nav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 sm:px-6">
        <a
          href="#top"
          className="flex shrink-0 items-center py-3 text-sm font-bold tracking-tight text-navy"
        >
          <span className="hidden sm:inline">{config.firmName}</span>
          <span className="sm:hidden">Knox Industrial</span>
        </a>
        <div className="flex flex-1 items-center gap-1 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-gray hover:text-navy"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
