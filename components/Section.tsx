import { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-8">
          {eyebrow && (
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-orange">
              {eyebrow}
            </div>
          )}
          <div className="inline-block">
            <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              {title}
            </h2>
            <div className="rule-accent mt-2 w-16" />
          </div>
          {subtitle && (
            <p className="mt-3 max-w-2xl text-sm text-slate-500">{subtitle}</p>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}
