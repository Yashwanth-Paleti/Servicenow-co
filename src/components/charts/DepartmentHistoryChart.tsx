"use client";

import React from "react";
import { useIsClient } from "@/hooks/useIsClient";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { InstitutionalMonthlyPoint, MonthlyObservation } from "@/types/wellbeing";

interface DepartmentHistoryChartProps {
  observations: MonthlyObservation[];
  institutionalSeries: InstitutionalMonthlyPoint[];
  departmentName: string;
}

export function DepartmentHistoryChart({
  observations,
  institutionalSeries,
  departmentName,
}: DepartmentHistoryChartProps) {
  const mounted = useIsClient();

  const instWaitByPeriod = new Map(
    institutionalSeries.map((p) => [p.period, p.avgWaitDays]),
  );

  const mergedData = observations.map((obs) => ({
    periodLabel: obs.periodLabel,
    referralCount: obs.referralCount,
    avgWaitDays: obs.avgWaitDays,
    institutionalAvgWaitDays: instWaitByPeriod.get(obs.period) ?? null,
    extensionRequests: obs.extensionRequests,
  }));

  if (!mounted) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-500">
        Loading {departmentName} historical trend…
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={mergedData}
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
              value: "Monthly Referrals",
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
              value: "Wait Days",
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
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            yAxisId="left"
            dataKey="referralCount"
            name={`${departmentName} Referrals`}
            fill="#173058"
            radius={[4, 4, 0, 0]}
            barSize={20}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="avgWaitDays"
            name="Dept Wait Time (Days)"
            stroke="#be123c"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#be123c" }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="institutionalAvgWaitDays"
            name="Institutional Avg Wait (Days)"
            stroke="#0d9488"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
