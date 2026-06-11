import Papa from "papaparse";
import { config } from "@/config";

// A single sheet row, keyed by the header names defined in the master sheet.
export type Row = Record<string, string>;

// Tab names as they appear in the Google Sheet (case-sensitive).
export const TABS = [
  "Overview",
  "SaleComps",
  "LeaseComps",
  "ForSale",
  "ForLease",
  "Pipeline",
] as const;

export type TabName = (typeof TABS)[number];

/** Build the gviz CSV export URL for a given tab. */
export function getTabUrl(tab: string): string {
  return `https://docs.google.com/spreadsheets/d/${config.publicSheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    tab
  )}`;
}

/**
 * Fetch one tab as parsed rows. Server-side, cached for an hour so master-sheet
 * edits surface within 60 minutes with no redeploy. Never throws — returns [].
 */
export async function getTab(tab: string): Promise<Row[]> {
  // Skip the network entirely until a real sheet ID is wired in.
  if (!config.publicSheetId || config.publicSheetId === "PUBLIC_ID") {
    return [];
  }
  try {
    const res = await fetch(getTabUrl(tab), { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const csv = await res.text();
    const parsed = Papa.parse<Row>(csv, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.trim(),
    });
    return (parsed.data || []).filter((r) =>
      Object.values(r).some((v) => v != null && String(v).trim() !== "")
    );
  } catch {
    return [];
  }
}

// ---- Overview: key/value lookup -------------------------------------------

export type Overview = {
  get: (metric: string) => string | undefined;
  has: (metric: string) => boolean;
};

/**
 * The Overview tab is (Metric, Value) pairs. Build a case-insensitive lookup so
 * callers can ask for "Vacancy Rate" without worrying about exact casing/spacing.
 */
export function buildOverview(rows: Row[]): Overview {
  const map = new Map<string, string>();
  for (const row of rows) {
    const keys = Object.keys(row);
    const metricKey = keys.find((k) => k.toLowerCase() === "metric") ?? keys[0];
    const valueKey = keys.find((k) => k.toLowerCase() === "value") ?? keys[1];
    if (!metricKey) continue;
    const metric = String(row[metricKey] ?? "").trim();
    if (!metric) continue;
    map.set(metric.toLowerCase(), String(row[valueKey] ?? "").trim());
  }
  return {
    get: (metric: string) => map.get(metric.toLowerCase()),
    has: (metric: string) => map.has(metric.toLowerCase()),
  };
}

// ---- Fetch everything in parallel -----------------------------------------

export type MarketData = {
  overview: Overview;
  saleComps: Row[];
  leaseComps: Row[];
  forSale: Row[];
  forLease: Row[];
  pipeline: Row[];
};

export async function getMarketData(): Promise<MarketData> {
  const [overviewRows, saleComps, leaseComps, forSale, forLease, pipeline] =
    await Promise.all([
      getTab("Overview"),
      getTab("SaleComps"),
      getTab("LeaseComps"),
      getTab("ForSale"),
      getTab("ForLease"),
      getTab("Pipeline"),
    ]);

  return {
    overview: buildOverview(overviewRows),
    saleComps,
    leaseComps,
    forSale,
    forLease,
    pipeline,
  };
}
