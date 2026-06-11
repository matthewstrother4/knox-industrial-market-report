"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { config } from "@/config";

export type VacancyDatum = { name: string; value: number };

export function VacancyChart({ data }: { data: VacancyDatum[] }) {
  const valid = data.filter((d) => Number.isFinite(d.value));
  if (valid.length === 0) {
    return (
      <div className="flex h-full min-h-[180px] items-center justify-center text-sm text-slate-400">
        No vacancy data yet.
      </div>
    );
  }
  const max = Math.max(...valid.map((d) => d.value));
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart
        data={valid}
        margin={{ top: 20, right: 16, left: 0, bottom: 0 }}
        barCategoryGap="30%"
      >
        <XAxis
          dataKey="name"
          tick={{ fontSize: 12, fill: "#64748b" }}
          axisLine={{ stroke: "#e2e8f0" }}
          tickLine={false}
        />
        <YAxis
          hide
          domain={[0, Math.ceil(max * 1.25)]}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false}>
          {valid.map((d, i) => (
            <Cell
              key={i}
              fill={i === 0 ? config.colors.navy : config.colors.orange}
            />
          ))}
          <LabelList
            dataKey="value"
            position="top"
            formatter={(v: number) => `${v.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`}
            style={{ fontSize: 12, fontWeight: 700, fill: "#1B2A4A" }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
