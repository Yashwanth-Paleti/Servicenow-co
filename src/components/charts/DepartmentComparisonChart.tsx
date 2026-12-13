"use client";

import React from "react";
import { useIsClient } from "@/hooks/useIsClient";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DepartmentAnalyticsSummary } from "@/types/wellbeing";

interface DepartmentComparisonChartProps {
  summaries: DepartmentAnalyticsSummary[];
  metric?: "referralChangePct" | "latestWaitDays";
  onSelectDepartment?: (departmentId: string) => void;
}

export function DepartmentComparisonChart({
  summaries,
  metric = "referralChangePct",
  onSelectDepartment,
}: DepartmentComparisonChartProps) {
  const mounted = useIsClient();

  const chartData = [...summaries]
    .sort((a, b) => b[metric] - a[metric])
    .map((s) => ({
      departmentId: s.department.id,
      code: s.department.code,
      name: s.department.name,
      value: s[metric],
      status: s.status,
      waitDays: s.latestWaitDays,
      referralChangePct: s.referralChangePct,
    }));

  if (!mounted) {
    return (
      <div className="flex h-80 items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-500">
        Loading department comparison chart…
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 6, right: 24, left: 10, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
            unit={metric === "referralChangePct" ? "%" : "d"}
          />
          <YAxis
            type="category"
            dataKey="code"
            width={44}
            tick={{ fontSize: 11, fontWeight: 600, fill: "#0f2140" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(val) =>
              metric === "referralChangePct"
                ? [`+${Number(val).toFixed(1)}% vs H1`, "Referral Change"]
                : [`${val} days`, "Avg First-Appt Wait"]
            }
            labelFormatter={(_, payload) => payload?.[0]?.payload?.name ?? ""}
            contentStyle={{
              backgroundColor: "#ffffff",
              borderColor: "#cbd5e1",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <ReferenceLine
            x={metric === "referralChangePct" ? 40 : 21}
            stroke="#0f2140"
            strokeDasharray="4 4"
            label={{
              value:
                metric === "referralChangePct"
                  ? "Institutional +40%"
                  : "Institutional 21d",
              position: "top",
              fill: "#0f2140",
              fontSize: 10,
            }}
          />
          <Bar
            dataKey="value"
            radius={[0, 4, 4, 0]}
            barSize={16}
            onClick={(entry) => {
              const payload = (entry as { payload?: { departmentId?: string } })?.payload;
              const id = payload?.departmentId;
              if (typeof id === "string" && onSelectDepartment) {
                onSelectDepartment(id);
              }
            }}
            className={onSelectDepartment ? "cursor-pointer" : undefined}
          >
            {chartData.map((item) => {
              const fill =
                item.status === "priority_review"
                  ? "#be123c"
                  : item.status === "elevated_watch"
                    ? "#d97706"
                    : "#0d9488";
              return <Cell key={item.departmentId} fill={fill} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
