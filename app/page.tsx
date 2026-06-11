import { getMarketData } from "@/lib/sheets";
import {
  fmtSF,
  fmtRate,
  fmtPct,
  fmtInt,
  fmtMoney,
  fmtText,
  pctValue,
  average,
  sum,
} from "@/lib/format";
import { buildTable, column, type ColSpec } from "@/lib/table";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { Section } from "@/components/Section";
import { StatStrip, type Stat } from "@/components/StatStrip";
import { MetricCard } from "@/components/MetricCard";
import { SortableTable } from "@/components/SortableTable";
import { VacancyChart } from "@/components/VacancyChart";
import { ValuationForm } from "@/components/ValuationForm";

// Overview metric names — exactly as they appear in the master sheet's Metric column.
const M = {
  asOf: ["As-of date", "As of date"],
  vacancySourced: "Vacancy Rate (sourced)",
  availabilityTracked: "Availability Rate (tracked, excl. new constr)",
  totalInventory: "Total Inventory (SF)",
  totalVacancy: "Total Vacancy (SF)",
  usAvgVacancy: "U.S. Avg Vacancy",
  avgCapRate: "Avg Market Cap Rate (from comps)",
  avgAskingInPlace: "Avg Asking Lease Rate (in-place)",
  totalAvailable: "Total Available SF",
  avgNewConstrRent: "Avg New Construction Asking Rent",
  sub50Rent: "Sub-50k SF Avg Rent",
  over50Rent: "Over-50k SF Avg Rent",
  scUnderConstr: "SF Under Construction / Completed",
  sfProposed: "SF Proposed",
  sfBts: "SF Build-to-Suit",
};

export default async function Page() {
  const data = await getMarketData();
  const ov = data.overview;

  // ---- helper: read an overview metric, trying name variants ----------------
  const get = (key: string | string[]): string | undefined => {
    const keys = Array.isArray(key) ? key : [key];
    for (const k of keys) {
      const v = ov.get(k);
      if (v !== undefined && v !== "") return v;
    }
    return undefined;
  };

  // ---- Sale Comps stat strip (computed from the trailing-6mo table) ----------
  const saleStats: Stat[] = [
    { label: "Avg $/SF", value: fmtRate(average(column(data.saleComps, "$/SF"))) },
    { label: "Avg Deal Size", value: fmtSF(average(column(data.saleComps, "SF"))), sub: "SF" },
    { label: "Avg DOM", value: fmtInt(average(column(data.saleComps, "DOM"))), sub: "days" },
    { label: "# Comps", value: fmtInt(data.saleComps.length) },
    { label: "Avg Cap Rate", value: fmtPct(get(M.avgCapRate)) },
  ];

  // ---- Lease Comps stat strip ------------------------------------------------
  const leaseStats: Stat[] = [
    { label: "Avg Lease Rate", value: fmtRate(average(column(data.leaseComps, "Lease Rate"))), sub: "$/SF NNN" },
    { label: "Avg Deal Size", value: fmtSF(average(column(data.leaseComps, "SF"))), sub: "SF" },
    { label: "Avg Term", value: fmtInt(average(column(data.leaseComps, ["Term (mo)", "Term"]))), sub: "months" },
    { label: "Avg DOM", value: fmtInt(average(column(data.leaseComps, "DOM"))), sub: "days" },
    { label: "# Comps", value: fmtInt(data.leaseComps.length) },
  ];

  // ---- For Sale stat strip ---------------------------------------------------
  const forSaleStats: Stat[] = [
    { label: "Total Available SF", value: fmtSF(sum(column(data.forSale, "SF"))) },
    { label: "Avg Asking $/SF", value: fmtRate(average(column(data.forSale, "$/SF"))) },
    { label: "Avg DOM", value: fmtInt(average(column(data.forSale, "DOM"))), sub: "days" },
  ];

  // ---- Vacancy chart data ----------------------------------------------------
  const vacancyData = [
    { name: "Knoxville", value: pctValue(get(M.vacancySourced)) },
    { name: "U.S. Avg", value: pctValue(get(M.usAvgVacancy)) },
  ];

  // ---- Table column specs ----------------------------------------------------
  const saleCols: ColSpec[] = [
    { label: "Date", key: "Date", fmt: "text" },
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Sale Price", key: "Sale Price", fmt: "money" },
    { label: "$/SF", key: "$/SF", fmt: "rate" },
    { label: "DOM", key: "DOM", fmt: "int" },
  ];
  const sale = buildTable(data.saleComps, saleCols);

  const leaseCols: ColSpec[] = [
    { label: "Date", key: "Date", fmt: "text" },
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Lease Rate", key: "Lease Rate", fmt: "rate" },
    { label: "Term (mo)", key: ["Term (mo)", "Term"], fmt: "int" },
    { label: "Type", key: "Type", fmt: "text" },
    { label: "DOM", key: "DOM", fmt: "int" },
  ];
  const lease = buildTable(data.leaseComps, leaseCols);

  const forSaleCols: ColSpec[] = [
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Asking Price", key: "Asking Price", fmt: "money" },
    { label: "$/SF", key: "$/SF", fmt: "rate" },
    { label: "New Constr?", key: ["New Constr?", "New Constr"], fmt: "text", kind: "newconstr", align: "left" },
    { label: "DOM", key: "DOM", fmt: "int" },
    { label: "Status", key: "Status", fmt: "text", kind: "pill", align: "left" },
  ];
  const forSale = buildTable(data.forSale, forSaleCols);

  const forLeaseCols: ColSpec[] = [
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Asking Rate", key: "Asking Rate", fmt: "rate" },
    { label: "Type", key: "Type", fmt: "text" },
    { label: "New Constr?", key: ["New Constr?", "New Constr"], fmt: "text", kind: "newconstr", align: "left" },
    { label: "DOM", key: "DOM", fmt: "int" },
    { label: "Status", key: "Status", fmt: "text", kind: "pill", align: "left" },
  ];
  const forLease = buildTable(data.forLease, forLeaseCols);

  const pipelineCols: ColSpec[] = [
    { label: "Project", key: "Project", fmt: "text" },
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Status", key: "Status", fmt: "text", kind: "pill", align: "left" },
    { label: "Est. Delivery", key: ["Est. Delivery", "Est Delivery"], fmt: "text" },
    { label: "Asking Rent", key: "Asking Rent", fmt: "rate" },
  ];
  const pipeline = buildTable(data.pipeline, pipelineCols);

  return (
    <main>
      <Nav />
      <Hero asOf={get(M.asOf)} />

      {/* 2 — Market Overview */}
      <Section
        id="overview"
        eyebrow="Section 01"
        title="Market Overview"
        subtitle="Sourced vacancy reflects a third-party market census. Tracked availability reflects our active for-lease listings — it is not the headline market vacancy figure."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            label="Vacancy Rate (sourced)"
            value={fmtPct(get(M.vacancySourced))}
            footnote="Sourced vacancy = third-party market census."
            accent
          />
          <MetricCard
            label="Availability Rate (tracked)"
            value={fmtPct(get(M.availabilityTracked))}
            footnote="Tracked availability = our active for-lease listings ÷ inventory (excl. new construction). Not the headline market vacancy."
          />
          <MetricCard
            label="Avg Market Cap Rate"
            value={fmtPct(get(M.avgCapRate))}
            footnote="Derived from closed investment-sale comps."
          />
          <MetricCard label="Total Inventory" value={fmtSF(get(M.totalInventory))} footnote="Total industrial SF tracked across the five-county market." />
          <MetricCard label="Total Vacancy" value={fmtSF(get(M.totalVacancy))} footnote="Vacant SF per sourced market data." />
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Knoxville vs. U.S. Vacancy
            </div>
            <div className="mt-2">
              <VacancyChart data={vacancyData} />
            </div>
          </div>
        </div>
      </Section>

      {/* 3 — Sale Comps */}
      <Section
        id="sale-comps"
        eyebrow="Section 02"
        title="Sale Comps"
        subtitle="Closed industrial sale comparables — trailing 6 months. Off-market and confidential deals excluded by design."
      >
        <div className="mb-6">
          <StatStrip stats={saleStats} />
        </div>
        <SortableTable columns={sale.columns} rows={sale.rows} emptyMessage="No closed sale comps in the trailing 6 months yet." />
      </Section>

      {/* 4 — Lease Comps */}
      <Section
        id="lease-comps"
        eyebrow="Section 03"
        title="Lease Comps"
        subtitle="Signed industrial lease comparables — trailing 6 months. Tenant names withheld by design."
      >
        <div className="mb-6">
          <StatStrip stats={leaseStats} />
        </div>
        <SortableTable columns={lease.columns} rows={lease.rows} emptyMessage="No lease comps in the trailing 6 months yet." />
      </Section>

      {/* 5 — For Sale (Available) */}
      <Section
        id="for-sale"
        eyebrow="Section 04"
        title="For Sale — Available"
        subtitle="Industrial properties currently on the market for sale."
      >
        <div className="mb-6">
          <StatStrip stats={forSaleStats} />
        </div>
        <SortableTable columns={forSale.columns} rows={forSale.rows} emptyMessage="No active for-sale listings yet." />
      </Section>

      {/* 6 — For Lease (Available) */}
      <Section
        id="for-lease"
        eyebrow="Section 05"
        title="For Lease — Available"
        subtitle="Industrial space currently available for lease. New-construction rows are tagged."
      >
        <div className="mb-6 grid grid-cols-2 gap-4 sm:max-w-md">
          <MetricCard
            label="Avg Asking Lease Rate"
            value={fmtRate(get(M.avgAskingInPlace))}
            footnote="In-place asking rate, $/SF NNN (excludes new construction)."
            accent
          />
          <MetricCard
            label="Total Available SF"
            value={fmtSF(sum(column(data.forLease, "SF")))}
          />
        </div>
        <SortableTable columns={forLease.columns} rows={forLease.rows} emptyMessage="No active for-lease listings yet." />
      </Section>

      {/* 7 — New Construction & Pipeline */}
      <Section
        id="pipeline"
        eyebrow="Section 06"
        title="New Construction & Pipeline"
        subtitle="Speculative, proposed, and build-to-suit industrial development across the market."
      >
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MetricCard label="Under Construction / Completed" value={fmtSF(get(M.scUnderConstr))} footnote="SF" />
          <MetricCard label="Proposed" value={fmtSF(get(M.sfProposed))} footnote="SF" />
          <MetricCard label="Build-to-Suit" value={fmtSF(get(M.sfBts))} footnote="SF" />
        </div>
        <div className="mb-6">
          <StatStrip
            stats={[
              { label: "Avg New-Constr Asking Rent", value: fmtRate(get(M.avgNewConstrRent)), sub: "$/SF NNN" },
              { label: "Sub-50k SF Avg Rent", value: fmtRate(get(M.sub50Rent)), sub: "$/SF NNN" },
              { label: "Over-50k SF Avg Rent", value: fmtRate(get(M.over50Rent)), sub: "$/SF NNN" },
            ]}
          />
        </div>
        <SortableTable columns={pipeline.columns} rows={pipeline.rows} emptyMessage="No pipeline projects tracked yet." />
      </Section>

      {/* 8 — Request a Valuation (last, low-key) */}
      <Section
        id="valuation"
        eyebrow="Section 07"
        title="Request a Valuation"
        subtitle="Curious what your building is worth to buy, sell, or lease? Tell us and we'll run a no-obligation evaluation."
      >
        <ValuationForm />
      </Section>

      <Footer />
    </main>
  );
}
