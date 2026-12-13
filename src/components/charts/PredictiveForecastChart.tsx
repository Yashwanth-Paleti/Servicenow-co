"use client";

import React from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useIsClient } from "@/hooks/useIsClient";
import type { ForecastPoint } from "@/types/wellbeing";

interface PredictiveForecastChartProps {
  data: ForecastPoint[];
}

export function PredictiveForecastChart({ data }: PredictiveForecastChartProps) {
  const mounted = useIsClient();

  if (!mounted) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-500">
        Loading 90-day predictive trajectory…
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 14, right: 16, left: -12, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="periodLabel"
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
          />
          <YAxis
            domain={[10, 28]}
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={false}
            tickLine={false}
            unit="d"
            label={{
              value: "Avg Wait (Days)",
              angle: -90,
              position: "insideLeft",
              offset: 20,
              style: { fontSize: 11, fill: "#64748b" },
            }}
          />
          <Tooltip
            formatter={(val, name) => [`${val} days`, name]}
            contentStyle={{
              backgroundColor: "#ffffff",
              borderColor: "#cbd5e1",
              borderRadius: "10px",
              fontSize: "12px",
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <ReferenceLine
            x="Dec 2026"
            stroke="#94a3b8"
            strokeDasharray="3 3"
            label={{
              value: "Now",
              position: "top",
              fill: "#475569",
              fontSize: 10,
            }}
          />
          <ReferenceLine
            y={21}
            stroke="#d97706"
            strokeDasharray="4 4"
            label={{
              value: "Crisis Baseline (21d)",
              position: "insideTopLeft",
              fill: "#b45309",
              fontSize: 10,
            }}
          />
          <ReferenceLine
            y={14}
            stroke="#0d9488"
            strokeDasharray="4 4"
            label={{
              value: "Target (14d / 2 wks)",
              position: "insideBottomLeft",
              fill: "#0f766e",
              fontSize: 10,
            }}
          />
          <Line
            type="monotone"
            dataKey="unaddressedWaitDays"
            name="Unaddressed Forecast (No New Action)"
            stroke="#be123c"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={{ r: 3, fill: "#be123c" }}
          />
          <Line
            type="monotone"
            dataKey="mitigatedWaitDays"
            name="Projected Path (With Interventions)"
            stroke="#0d9488"
            strokeWidth={3}
            dot={{ r: 4, fill: "#0d9488" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
