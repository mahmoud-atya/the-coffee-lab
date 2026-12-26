"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const AXIS = { tick: { fill: "#8a877f", fontSize: 11 }, axisLine: false as const, tickLine: false as const };
const TOOLTIP = {
  contentStyle: {
    borderRadius: 12,
    border: "1px solid #e4dfd4",
    fontSize: 12,
    boxShadow: "0 14px 34px -16px rgba(0,0,0,.25)",
    fontFamily: "var(--font-sans)",
  },
  labelStyle: { fontWeight: 700, color: "#15161a", marginBottom: 2 },
};

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function AreaTrend<T extends object>({
  data,
  xKey,
  series,
  height = 268,
}: {
  data: T[];
  xKey: string;
  series: { key: string; color: string; name?: string }[];
  height?: number;
}) {
  const mounted = useMounted();
  return (
    <div className="chart-box" style={{ height }}>
      {mounted && (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
            <defs>
              {series.map((entry) => (
                <linearGradient key={entry.key} id={`grad-${entry.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={entry.color} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={entry.color} stopOpacity={0.02} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#ece7dc" />
            <XAxis dataKey={xKey} {...AXIS} />
            <YAxis {...AXIS} width={48} />
            <Tooltip {...TOOLTIP} />
            {series.map((entry) => (
              <Area
                key={entry.key}
                type="monotone"
                dataKey={entry.key}
                name={entry.name || entry.key}
                stroke={entry.color}
                strokeWidth={2.4}
                fill={`url(#grad-${entry.key})`}
                dot={{ r: 3, strokeWidth: 2, fill: "#fff" }}
                activeDot={{ r: 5 }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function BarTrend<T extends object>({
  data,
  xKey,
  series,
  height = 268,
  stacked = false,
}: {
  data: T[];
  xKey: string;
  series: { key: string; color: string; name?: string }[];
  height?: number;
  stacked?: boolean;
}) {
  const mounted = useMounted();
  return (
    <div className="chart-box" style={{ height }}>
      {mounted && (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 6, left: -18, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#ece7dc" />
            <XAxis dataKey={xKey} {...AXIS} />
            <YAxis {...AXIS} width={48} allowDecimals={false} />
            <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(21,22,26,.04)" }} />
            {series.map((entry) => (
              <Bar key={entry.key} dataKey={entry.key} name={entry.name || entry.key} stackId={stacked ? "a" : undefined} fill={entry.color} radius={stacked ? [0, 0, 0, 0] : [6, 6, 0, 0]} maxBarSize={34} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function Donut({
  data,
  height = 268,
  centerValue,
  centerLabel = "bookings",
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
  centerValue?: string;
  centerLabel?: string;
}) {
  const mounted = useMounted();
  const total = data.reduce((sum, entry) => sum + entry.value, 0);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, height, flexWrap: "wrap", justifyContent: "center" }}>
      {mounted && (
        <div style={{ width: 190, height: "100%", minHeight: 190, position: "relative" }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="90%" paddingAngle={3} stroke="none">
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...TOOLTIP} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" }}>
            <div style={{ textAlign: "center" }}>
              <strong style={{ display: "block", fontFamily: "var(--font-display)", fontSize: centerValue ? 25 : 30, lineHeight: 1 }}>{centerValue ?? total}</strong>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, letterSpacing: ".14em", textTransform: "uppercase", color: "#8a877f" }}>{centerLabel}</span>
            </div>
          </div>
        </div>
      )}
      <ul style={{ display: "flex", flexDirection: "column", gap: 9, margin: 0, padding: 0, listStyle: "none", minWidth: 130 }}>
        {data.map((entry) => (
          <li key={entry.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: entry.color, flex: "none" }} />
            <span style={{ flex: 1 }}>{entry.name}</span>
            <strong>{total ? Math.round((entry.value / total) * 100) : 0}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBar({
  data,
  height = 268,
  color = "#2f5bff",
}: {
  data: { name: string; value: number }[];
  height?: number;
  color?: string;
}) {
  const mounted = useMounted();
  return (
    <div className="chart-box" style={{ height }}>
      {mounted && (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 5" horizontal={false} stroke="#ece7dc" />
            <XAxis type="number" {...AXIS} hide />
            <YAxis type="category" dataKey="name" {...AXIS} width={132} tick={{ fill: "#15161a", fontSize: 11.5 }} />
            <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(21,22,26,.04)" }} />
            <Bar dataKey="value" fill={color} radius={[0, 6, 6, 0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
