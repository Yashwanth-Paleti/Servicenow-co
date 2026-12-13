import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  sourceTag: "Scenario Benchmark" | "Illustrative Dataset" | "Live Operational State";
  deltaLabel?: string;
  deltaTone?: "alert" | "watch" | "positive" | "neutral";
  icon: React.ReactNode;
  href?: string;
  hrefLabel?: string;
}

const DELTA_STYLES: Record<NonNullable<KpiCardProps["deltaTone"]>, string> = {
  alert: "bg-rose-50 text-rose-800 border-rose-200",
  watch: "bg-amber-50 text-amber-800 border-amber-200",
  positive: "bg-teal-50 text-teal-800 border-teal-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export function KpiCard({
  title,
  value,
  subtitle,
  sourceTag,
  deltaLabel,
  deltaTone = "neutral",
  icon,
  href,
  hrefLabel,
}: KpiCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {title}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0f2140]/5 text-[#0f2140]">
            {icon}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
          <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </span>
          {deltaLabel && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${DELTA_STYLES[deltaTone]}`}
            >
              {deltaLabel}
            </span>
          )}
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-600">{subtitle}</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-[11px] font-medium text-slate-400">{sourceTag}</span>
        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
          >
            {hrefLabel ?? "Inspect"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
