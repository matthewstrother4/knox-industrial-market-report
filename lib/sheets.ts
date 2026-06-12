import Papa from "papaparse";
import { config } from "@/config";

// A single sheet row, keyed by the header names in the master workbook.
export type Row = Record<string, string>;

// Real tab names in the master workbook (case-sensitive, spaces preserved).
export const TAB = {
  dashboard: "DASHBOARD",
  inputs: "Market Inputs",
  saleComps: "Sale Comps",
  leaseComps: "Lease Comps",
  forSale: "For Sale Availability",
  forLease: "For Lease Availability",
  pipeline: "Construction Pipeline",
} as const;

/** Build the gviz CSV export URL for a given tab. */
export function getTabUrl(tab: string): string {
  return `https://docs.google.com/spreadsheets/d/${config.publicSheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    tab
  )}`;
}

const sheetConfigured = () => {
  const id: string = config.publicSheetId;
  return !!id && id !== "PUBLIC_ID";
};

/** Fetch a tab's CSV text. Server-side, cached 1h. Never throws — returns "". */
async function getTabText(tab: string): Promise<string> {
  if (!sheetConfigured()) return "";
  try {
    const res = await fetch(getTabUrl(tab), { next: { revalidate: 3600 } });
    if (!res.ok) return "";
    return await res.text();
  } catch {
    return "";
  }
}

/** Parse a data tab (clean header row) into objects keyed by trimmed header. */
async function getTabRows(tab: string): Promise<Row[]> {
  const csv = await getTabText(tab);
  if (!csv) return [];
  const parsed = Papa.parse<Row>(csv, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim(),
  });
  return (parsed.data || []).filter((r) =>
    Object.values(r).some((v) => v != null && String(v).trim() !== "")
  );
}

/** Parse a tab as a raw matrix (no header) — for key/value tabs. */
async function getTabMatrix(tab: string): Promise<string[][]> {
  const csv = await getTabText(tab);
  if (!csv) return [];
  const parsed = Papa.parse<string[]>(csv, { skipEmptyLines: "greedy" });
  return (parsed.data || []) as string[][];
}

/** Read a field from a row, tolerant of header casing/spacing and variants. */
function field(row: Row, names: string | string[]): string {
  const keys = Array.isArray(names) ? names : [names];
  const rowKeys = Object.keys(row);
  for (const k of keys) {
    const match = rowKeys.find(
      (rk) => rk.toLowerCase().trim() === k.toLowerCase().trim()
    );
    if (match && row[match] != null && String(row[match]).trim() !== "")
      return String(row[match]).trim();
  }
  return "";
}

// ---- DASHBOARD: section-aware key/value lookup ----------------------------
// The DASHBOARD tab groups metrics under section headers (a row whose value
// column is blank). Metric names repeat across sections (e.g. "Avg Days on
// Market"), so we disambiguate by the section the metric lives in.

export type Dashboard = {
  /** Value for a metric within the section whose header contains `sectionKw`. */
  get: (sectionKw: string, metric: string) => string | undefined;
};

function buildDashboard(matrix: string[][]): Dashboard {
  const entries: { section: string; metric: string; value: string }[] = [];
  let section = "";
  for (const row of matrix) {
    const a = (row[0] ?? "").trim();
    const b = (row[1] ?? "").trim();
    if (!a) continue;
    if (b === "") {
      // Blank value column → this row is a section header.
      section = a.toUpperCase();
      continue;
    }
    entries.push({ section, metric: a, value: b });
  }
  return {
    get: (sectionKw, metric) => {
      const kw = sectionKw.toUpperCase();
      const m = metric.toLowerCase();
      const hit = entries.find(
        (e) => e.section.includes(kw) && e.metric.toLowerCase() === m
      );
      return hit?.value;
    },
  };
}

// ---- Market Inputs: simple key/value (for the trailing window) -------------

function buildInputs(matrix: string[][]): Map<string, string> {
  const map = new Map<string, string>();
  for (const row of matrix) {
    const a = (row[0] ?? "").trim();
    const b = (row[1] ?? "").trim();
    if (!a || b === "") continue; // skip the title row and any section labels
    map.set(a.toLowerCase(), b);
  }
  return map;
}

// ---- Comp filtering --------------------------------------------------------

/** Off-market/NDA deals are flagged Public? = No and must be excluded. */
function isPublic(row: Row): boolean {
  return field(row, "Public?").toLowerCase() !== "no";
}

/**
 * Keep rows inside the trailing window. Dates arrive ISO ("2026-01-15") so a
 * lexicographic compare is chronological. Undated rows are kept.
 */
function withinWindow(row: Row, startISO: string): boolean {
  if (!startISO) return true;
  const d = field(row, "Date");
  return d === "" || d >= startISO;
}

// ---- Fetch everything in parallel -----------------------------------------

export type MarketData = {
  dash: Dashboard;
  asOf?: string;
  windowStart: string;
  saleComps: Row[];
  leaseComps: Row[];
  forSale: Row[];
  forLease: Row[];
  pipeline: Row[];
};

export async function getMarketData(): Promise<MarketData> {
  const [
    dashMatrix,
    inputsMatrix,
    saleComps,
    leaseComps,
    forSale,
    forLease,
    pipeline,
  ] = await Promise.all([
    getTabMatrix(TAB.dashboard),
    getTabMatrix(TAB.inputs),
    getTabRows(TAB.saleComps),
    getTabRows(TAB.leaseComps),
    getTabRows(TAB.forSale),
    getTabRows(TAB.forLease),
    getTabRows(TAB.pipeline),
  ]);

  const dash = buildDashboard(dashMatrix);
  const inputs = buildInputs(inputsMatrix);
  const windowStart = inputs.get("window start (auto)") ?? "";

  const visibleComps = (rows: Row[]) =>
    rows.filter((r) => isPublic(r) && withinWindow(r, windowStart));

  return {
    dash,
    asOf: dash.get("OVERVIEW", "As-of date"),
    windowStart,
    saleComps: visibleComps(saleComps),
    leaseComps: visibleComps(leaseComps),
    // Availability + pipeline tabs carry no Public? flag and aren't windowed.
    forSale,
    forLease,
    pipeline,
  };
}
