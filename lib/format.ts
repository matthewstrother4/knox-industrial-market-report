// Formatting helpers. Every one returns the em-dash placeholder for empty /
// unparseable input so the UI never shows "NaN" or "undefined" and never crashes.

export const DASH = "—";

/** Pull a finite number out of messy sheet input ("$1,234", "12%", " "). */
export function toNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = String(value).replace(/[^0-9.\-]/g, "").trim();
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Square feet: thousands separators, no decimals. "125,000" */
export function fmtSF(value: unknown): string {
  const n = toNumber(value);
  if (n === null) return DASH;
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/** Whole-dollar money: "$1,250,000" */
export function fmtMoney(value: unknown): string {
  const n = toNumber(value);
  if (n === null) return DASH;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

/** Per-SF rate or price: always two decimals, "$6.25" */
export function fmtRate(value: unknown): string {
  const n = toNumber(value);
  if (n === null) return DASH;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Percentage display, robust to however the metric was typed into the sheet:
 *   - "6.4%"  -> "6.4%"   (already a percent string, passed through)
 *   - 0.064   -> "6.4%"   (decimal, the documented default)
 *   - 6.4     -> "6.4%"   (whole number, auto-detected when > 1)
 * Pass { fromDecimal: true|false } to force the interpretation.
 */
export function fmtPct(
  value: unknown,
  opts: { fromDecimal?: boolean } = {}
): string {
  // A literal "%" in the cell means the broker already formatted it.
  if (typeof value === "string" && value.includes("%")) {
    const n = toNumber(value);
    return n === null ? DASH : `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
  }
  const n = toNumber(value);
  if (n === null) return DASH;
  const fromDecimal = opts.fromDecimal ?? Math.abs(n) <= 1;
  const pct = fromDecimal ? n * 100 : n;
  return `${pct.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
}

/** Numeric percent value (for charts) using the same detection as fmtPct. */
export function pctValue(value: unknown, opts: { fromDecimal?: boolean } = {}): number {
  const n = toNumber(value);
  if (n === null) return NaN;
  if (typeof value === "string" && value.includes("%")) return n;
  const fromDecimal = opts.fromDecimal ?? Math.abs(n) <= 1;
  return fromDecimal ? n * 100 : n;
}

/** Plain integer with separators (counts, days). "42" */
export function fmtInt(value: unknown): string {
  const n = toNumber(value);
  if (n === null) return DASH;
  return Math.round(n).toLocaleString("en-US");
}

/** Pass-through string with dash fallback for blank text cells. */
export function fmtText(value: unknown): string {
  if (value === null || value === undefined) return DASH;
  const s = String(value).trim();
  return s === "" ? DASH : s;
}

/** Average of the numeric values in a column; null if none parse. */
export function average(values: unknown[]): number | null {
  const nums = values.map(toNumber).filter((n): n is number => n !== null);
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/** Sum of the numeric values in a column; null if none parse. */
export function sum(values: unknown[]): number | null {
  const nums = values.map(toNumber).filter((n): n is number => n !== null);
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0);
}
