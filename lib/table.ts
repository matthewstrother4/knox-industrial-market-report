import { Row } from "./sheets";
import {
  fmtSF,
  fmtMoney,
  fmtRate,
  fmtInt,
  fmtText,
  toNumber,
} from "./format";
import type { Cell, Column } from "@/components/SortableTable";

type Fmt = "text" | "sf" | "money" | "rate" | "int";

export type ColSpec = {
  label: string;
  /** Header name(s) to read from the row; the first present one wins. */
  key: string | string[];
  fmt: Fmt;
  align?: "left" | "right";
  kind?: "text" | "pill" | "newconstr";
};

const FORMATTERS: Record<Fmt, (v: unknown) => string> = {
  text: fmtText,
  sf: fmtSF,
  money: fmtMoney,
  rate: fmtRate,
  int: fmtInt,
};

/** Read a value from a row, tolerant of header-name variants and casing. */
export function getField(row: Row, key: string | string[]): string {
  const keys = Array.isArray(key) ? key : [key];
  const rowKeys = Object.keys(row);
  for (const k of keys) {
    const match = rowKeys.find(
      (rk) => rk.toLowerCase().trim() === k.toLowerCase().trim()
    );
    if (match && row[match] != null && String(row[match]).trim() !== "") {
      return String(row[match]).trim();
    }
  }
  return "";
}

/** Pull every value for a logical column across all rows (for averages/sums). */
export function column(rows: Row[], key: string | string[]): string[] {
  return rows.map((r) => getField(r, key));
}

/** Turn rows + column specs into the serializable shape SortableTable wants. */
export function buildTable(
  rows: Row[],
  specs: ColSpec[]
): { columns: Column[]; rows: Cell[][] } {
  const columns: Column[] = specs.map((s) => ({
    label: s.label,
    align: s.align ?? (s.fmt === "text" ? "left" : "right"),
    kind: s.kind ?? "text",
  }));

  const cellRows: Cell[][] = rows.map((row) =>
    specs.map((s) => {
      const raw = getField(row, s.key);
      const display = FORMATTERS[s.fmt](raw);
      const sort: string | number =
        s.fmt === "text" ? display.toLowerCase() : toNumber(raw) ?? NaN;
      return { display, sort };
    })
  );

  return { columns, rows: cellRows };
}
