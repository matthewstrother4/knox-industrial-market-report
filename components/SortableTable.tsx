"use client";

import { useState, useMemo } from "react";
import { StatusPill } from "./StatusPill";

export type Column = {
  label: string;
  align?: "left" | "right";
  /** "pill" renders a StatusPill; "newconstr" renders a New-construction tag. */
  kind?: "text" | "pill" | "newconstr";
};

export type Cell = { display: string; sort: string | number };

function NewConstrTag({ value }: { value: string }) {
  const yes = /^(y|yes|true|1)/i.test(value.trim());
  if (yes)
    return (
      <span className="inline-flex items-center rounded bg-orange/10 px-1.5 py-0.5 text-xs font-medium text-orange ring-1 ring-inset ring-orange/30">
        New Constr.
      </span>
    );
  return <span className="text-slate-400">—</span>;
}

export function SortableTable({
  columns,
  rows,
  emptyMessage = "No records yet.",
}: {
  columns: Column[];
  rows: Cell[][];
  emptyMessage?: string;
}) {
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [dir, setDir] = useState<"asc" | "desc">("asc");

  const sorted = useMemo(() => {
    if (sortCol === null) return rows;
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortCol]?.sort;
      const bv = b[sortCol]?.sort;
      // Always push missing/NaN values to the bottom regardless of direction.
      const aBad = av === "" || av === null || av === undefined || (typeof av === "number" && Number.isNaN(av));
      const bBad = bv === "" || bv === null || bv === undefined || (typeof bv === "number" && Number.isNaN(bv));
      if (aBad && bBad) return 0;
      if (aBad) return 1;
      if (bBad) return -1;
      let cmp: number;
      if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
      else cmp = String(av).localeCompare(String(bv));
      return dir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortCol, dir]);

  function onSort(i: number) {
    if (sortCol === i) {
      setDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(i);
      setDir("asc");
    }
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            {columns.map((col, i) => {
              const active = sortCol === i;
              return (
                <th
                  key={col.label}
                  scope="col"
                  className={`whitespace-nowrap px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSort(i)}
                    className="inline-flex items-center gap-1 hover:text-navy"
                  >
                    {col.label}
                    <span className={active ? "text-orange" : "text-slate-300"}>
                      {active ? (dir === "asc" ? "▲" : "▼") : "↕"}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, ri) => (
            <tr
              key={ri}
              className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
            >
              {row.map((cell, ci) => {
                const col = columns[ci];
                return (
                  <td
                    key={ci}
                    className={`whitespace-nowrap px-3 py-2.5 text-slate-700 ${
                      col?.align === "right" ? "text-right tabular-nums" : "text-left"
                    }`}
                  >
                    {col?.kind === "pill" ? (
                      <StatusPill status={cell.display} />
                    ) : col?.kind === "newconstr" ? (
                      <NewConstrTag value={cell.display} />
                    ) : (
                      cell.display
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
