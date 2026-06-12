import { getMarketData } from "@/lib/sheets";
import { fmtText, pctValue } from "@/lib/format";
import { buildTable, type ColSpec } from "@/lib/table";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { Section } from "@/components/Section";
import { StatStrip, type Stat } from "@/components/StatStrip";
import { MetricCard } from "@/components/MetricCard";
import { SortableTable } from "@/components/SortableTable";
import { VacancyChart } from "@/components/VacancyChart";
import { ValuationForm } from "@/components/ValuationForm";

export default async function Page() {
  const data = await getMarketData();

  // Pull a pre-formatted value straight from the DASHBOARD "data contract" so
  // the site mirrors the broker's numbers exactly. `D(section, metric)`.
  const D = (section: string, metric: string) =>
    fmtText(data.dash.get(section, metric));

  // ---- Overview cards (sourced/derived) -------------------------------------
  const vacancyData = [
    { name: "Knoxville", value: pctValue(data.dash.get("OVERVIEW", "Vacancy Rate (sourced)")) },
    { name: "U.S. Avg", value: pctValue(data.dash.get("OVERVIEW", "U.S. Avg Vacancy")) },
  ];

  // ---- Stat strips (all derived on the DASHBOARD) ---------------------------
  const saleStats: Stat[] = [
    { label: "Avg $/SF", value: D("SALE COMPS", "Avg Sale Price / SF") },
    { label: "Avg Deal Size", value: D("SALE COMPS", "Avg Deal Size (SF)"), sub: "SF" },
    { label: "Avg DOM", value: D("SALE COMPS", "Avg Days on Market"), sub: "days" },
    { label: "# Comps", value: D("SALE COMPS", "# of Closed Comps") },
    { label: "Avg Cap Rate", value: D("OVERVIEW", "Avg Market Cap Rate (from comps)") },
  ];

  const leaseStats: Stat[] = [
    { label: "Avg Lease Rate", value: D("LEASE COMPS", "Avg Lease Rate ($/SF NNN)"), sub: "$/SF NNN" },
    { label: "Avg Deal Size", value: D("LEASE COMPS", "Avg Deal Size (SF)"), sub: "SF" },
    { label: "Avg Term", value: D("LEASE COMPS", "Avg Lease Term (mo)"), sub: "months" },
    { label: "Avg DOM", value: D("LEASE COMPS", "Avg Days on Market"), sub: "days" },
    { label: "# Comps", value: D("LEASE COMPS", "# of Closed Comps") },
  ];

  const forSaleStats: Stat[] = [
    { label: "Total Available SF", value: D("FOR SALE", "Total Available SF") },
    { label: "Avg Asking $/SF", value: D("FOR SALE", "Avg Asking Price / SF") },
    { label: "Avg DOM", value: D("FOR SALE", "Avg Days on Market"), sub: "days" },
    { label: "# Listings", value: D("FOR SALE", "# of Listings") },
  ];

  // ---- Table column specs (match the master-sheet headers) ------------------
  const sale = buildTable(data.saleComps, [
    { label: "Date", key: "Date", fmt: "text" },
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Sale Price", key: "Sale Price", fmt: "money" },
    { label: "$/SF", key: "$/SF", fmt: "rate" },
    { label: "DOM", key: "DOM", fmt: "int" },
    // Cap Rate and Public? are intentionally NOT surfaced publicly.
  ] satisfies ColSpec[]);

  const lease = buildTable(data.leaseComps, [
    { label: "Date", key: "Date", fmt: "text" },
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Lease Rate", key: ["Lease Rate ($/SF NNN)", "Lease Rate"], fmt: "rate" },
    { label: "Term (mo)", key: ["Term (mo)", "Term"], fmt: "int" },
    { label: "Type", key: "Type", fmt: "text" },
    { label: "DOM", key: "DOM", fmt: "int" },
  ] satisfies ColSpec[]);

  const forSale = buildTable(data.forSale, [
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Asking Price", key: "Asking Price", fmt: "money" },
    { label: "$/SF", key: "$/SF", fmt: "rate" },
    { label: "New Constr?", key: ["New Constr?", "New Constr"], fmt: "text", kind: "newconstr", align: "left" },
    { label: "DOM", key: "DOM", fmt: "int" },
    { label: "Status", key: "Status", fmt: "text", kind: "pill", align: "left" },
  ] satisfies ColSpec[]);

  const forLease = buildTable(data.forLease, [
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "County", key: "County", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Asking Rate", key: ["Asking Rate ($/SF NNN)", "Asking Rate"], fmt: "rate" },
    { label: "Type", key: "Type", fmt: "text" },
    { label: "New Constr?", key: ["New Constr?", "New Constr"], fmt: "text", kind: "newconstr", align: "left" },
    { label: "DOM", key: "DOM", fmt: "int" },
    { label: "Status", key: "Status", fmt: "text", kind: "pill", align: "left" },
  ] satisfies ColSpec[]);

  const pipeline = buildTable(data.pipeline, [
    { label: "Project", key: "Project", fmt: "text" },
    { label: "Address", key: "Address", fmt: "text" },
    { label: "City", key: "City", fmt: "text" },
    { label: "SF", key: "SF", fmt: "sf" },
    { label: "Status", key: "Status", fmt: "text", kind: "pill", align: "left" },
    { label: "Est. Delivery", key: ["Est. Delivery", "Est Delivery"], fmt: "text" },
    { label: "Asking Rent", key: ["Asking Rent ($/SF)", "Asking Rent"], fmt: "rate" },
  ] satisfies ColSpec[]);

  return (
    <main>
      <Nav />
      <Hero asOf={data.asOf} />

      {/* 2 — Market Overview */}
      <Section
        id="overview"
        eyebrow="Section 01"
        title="Market Overview"
        subtitle="Sourced vacancy reflects a third-party market census (CoStar). Tracked availability reflects our active for-lease listings ÷ inventory — a listings-based figure, not the headline market vacancy."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            label="Vacancy Rate (sourced)"
            value={D("OVERVIEW", "Vacancy Rate (sourced)")}
            footnote="Sourced vacancy = Total Vacancy ÷ Total Inventory (CoStar / market census). The authoritative figure."
            accent
          />
          <MetricCard
            label="Availability Rate (tracked)"
            value={D("OVERVIEW", "Availability Rate (tracked, excl. new constr)")}
            footnote="Tracked availability = our active for-lease listings ÷ inventory (excl. new construction). Listings-based — not census vacancy."
          />
          <MetricCard
            label="Avg Market Cap Rate"
            value={D("OVERVIEW", "Avg Market Cap Rate (from comps)")}
            footnote="Derived only from closed sale comps where a cap rate was recorded."
          />
          <MetricCard label="Total Inventory" value={D("OVERVIEW", "Total Inventory (SF)")} footnote="Total industrial SF, five-county market (CoStar)." />
          <MetricCard label="Total Vacancy" value={D("OVERVIEW", "Total Vacancy (SF)")} footnote="Vacant SF per sourced market data (CoStar)." />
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
        title="Sale Comps (Trailing 6 Mo)"
        subtitle="Closed industrial sale comparables over the trailing six months. Off-market and confidential deals excluded by design."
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
        title="Lease Comps (Trailing 6 Mo)"
        subtitle="Signed industrial lease comparables over the trailing six months. Tenant names withheld by design."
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
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:max-w-2xl">
          <MetricCard
            label="Avg Asking Lease Rate"
            value={D("FOR LEASE", "Avg Asking Lease Rate (in-place)")}
            footnote="In-place asking, $/SF NNN. Excludes new construction."
            accent
          />
          <MetricCard
            label="Total Available SF"
            value={D("FOR LEASE", "Total Available SF")}
          />
          <MetricCard
            label="Available (excl. new constr)"
            value={D("FOR LEASE", "Available SF (excl. new constr)")}
            footnote="SF"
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
          <MetricCard label="Under Construction / Completed" value={D("CONSTRUCTION PIPELINE", "SF Under Construction / Completed")} footnote="SF" />
          <MetricCard label="Proposed" value={D("CONSTRUCTION PIPELINE", "SF Proposed")} footnote="SF" />
          <MetricCard label="Build-to-Suit" value={D("CONSTRUCTION PIPELINE", "SF Build-to-Suit")} footnote="SF" />
        </div>
        <div className="mb-6">
          <StatStrip
            stats={[
              { label: "Avg New-Constr Asking Rent", value: D("NEW CONSTRUCTION", "Avg New Construction Asking Rent"), sub: "$/SF NNN" },
              { label: "Sub-50k SF Avg Rent", value: D("NEW CONSTRUCTION", "Sub-50k SF Avg Rent"), sub: "$/SF NNN" },
              { label: "Over-50k SF Avg Rent", value: D("NEW CONSTRUCTION", "Over-50k SF Avg Rent"), sub: "$/SF NNN" },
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
