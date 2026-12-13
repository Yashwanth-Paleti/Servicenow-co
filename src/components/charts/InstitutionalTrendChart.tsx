"use client";

import React from "react";
import { useIsClient } from "@/hooks/useIsClient";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { InstitutionalMonthlyPoint } from "@/types/wellbeing";

interface InstitutionalTrendChartProps {
  data: InstitutionalMonthlyPoint[];
}

export function InstitutionalTrendChart({ data }: InstitutionalTrendChartProps) {
  const mounted = useIsClient();

  if (!mounted) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-500">
        Loading institutional trend visualization…
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="periodLabel"
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={false}
            tickLine={false}
            label={{
              value: "Referrals",
              angle: -90,
              position: "insideLeft",
              offset: 20,
              style: { fontSize: 11, fill: "#64748b" },
            }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 32]}
            tick={{ fontSize: 11, fill: "#0f766e" }}
            axisLine={false}
            tickLine={false}
            label={{
              value: "Avg Wait (Days)",
              angle: 90,
              position: "insideRight",
              offset: 16,
              style: { fontSize: 11, fill: "#0f766e" },
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              borderColor: "#cbd5e1",
              borderRadius: "8px",
              fontSize: "12px",
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <ReferenceLine
            yAxisId="right"
            y={21}
            stroke="#d97706"
            strokeDasharray="4 4"
            label={{
              value: "3-week mark (21d)",
              position: "insideTopRight",
              fill: "#b45309",
              fontSize: 10,
            }}
          />
          <Bar
            yAxisId="left"
            dataKey="totalReferrals"
            name="Monthly Referrals (All 12 Depts)"
            fill="#173058"
            radius={[4, 4, 0, 0]}
            barSize={22}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="avgWaitDays"
            name="Avg First-Appointment Wait (Days)"
            stroke="#0d9488"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#0d9488" }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
