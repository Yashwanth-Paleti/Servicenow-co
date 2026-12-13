"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FilePlus2,
  ShieldAlert,
  Zap,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { formatExecutiveBrief, isInterventionOverdue } from "@/lib/analytics";
import {
  ConcernStatusBadge,
  InterventionStatusBadge,
} from "@/components/ui/StatusBadge";
import { PredictiveForecastChart } from "@/components/charts/PredictiveForecastChart";
import { InstitutionalTrendChart } from "@/components/charts/InstitutionalTrendChart";

export default function InstitutionalOverviewPage() {
  const router = useRouter();
  const [chartView, setChartView] = useState<"forecast" | "historical">("forecast");
  const [showCalendarPeaks, setShowCalendarPeaks] = useState(true);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const {
    activeRole,
    activeDeanDepartmentId,
    departmentSummaries,
    institutionalSummary,
    institutionalMonthlySeries,
    forecastSummary,
    interventions,
    openCreateModal,
  } = useCommandCentre();

  // Rank departments by urgency: uncovered risks first (highest 90d wait), then mitigated high-wait depts
  const rapidActionQueue = [...forecastSummary.departmentForecasts]
    .sort((a, b) => {
      const scoreA = a.coverageState === "uncovered_risk" ? 100 + a.unaddressed90dWaitDays : a.mitigatedWaitDays;
      const scoreB = b.coverageState === "uncovered_risk" ? 100 + b.unaddressed90dWaitDays : b.mitigatedWaitDays;
      return scoreB - scoreA;
    })
    .slice(0, 5);

  const topUncoveredDept = forecastSummary.departmentForecasts
    .filter((d) => d.coverageState === "uncovered_risk")
    .sort((a, b) => b.unaddressed90dWaitDays - a.unaddressed90dWaitDays)[0];

  const topSignalSummary = departmentSummaries.find(
    (s) => s.department.id === (topUncoveredDept?.departmentId ?? "dept-eng"),
  );

  const deanFocusSummary = departmentSummaries.find(
    (s) => s.department.id === activeDeanDepartmentId,
  );

  const recentActions = interventions.slice(0, 4);

  const handleCopyBrief = async () => {
    const text = formatExecutiveBrief(institutionalSummary, topSignalSummary);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-5">
      {/* Action-First Hero Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-linear-to-r from-[#032D42] to-[#0B4A65] px-6 py-5 text-white shadow-xs">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#84E774] uppercase">
            Proactive Decision-Support • Baseline: {institutionalSummary.totalDepartments} Depts / +{institutionalSummary.referralChangePct.toFixed(0)}% Surge / {forecastSummary.baselineWaitDays}d Wait
          </p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">
            Wellbeing Action &amp; Forecast Centre
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Track 90-day demand trajectories, eliminate uncovered departmental backlogs, and verify wait-time reduction.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-white ring-1 ring-white/15 transition hover:bg-white/15"
            title="Copy executive summary to clipboard"
          >
            {copiedBrief ? (
              <Check className="h-3.5 w-3.5 text-[#84E774]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-300" />
            )}
            <span>{copiedBrief ? "Brief Copied" : "Copy Brief"}</span>
          </button>
          <Link
            href="/interventions"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-medium text-white ring-1 ring-white/15 transition hover:bg-white/15"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[#84E774]" />
            <span>
              {institutionalSummary.activeInterventionsCount} Active Actions
            </span>
          </Link>
          {activeRole !== "vc" && (
            <button
              type="button"
              onClick={() => openCreateModal(topUncoveredDept?.departmentId)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#62D84E] px-4 py-2 text-xs font-semibold text-[#032D42] shadow-xs transition hover:bg-[#75e162]"
            >
              <Zap className="h-3.5 w-3.5" />
              {topUncoveredDept
                ? `Act on ${topUncoveredDept.departmentCode} Risk`
                : "Initiate Intervention"}
            </button>
          )}
        </div>
      </div>

      {/* Role Context Strip (shown only for VC or Dean views) */}
      {activeRole === "vc" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#032D42]/15 bg-white px-5 py-3 text-xs shadow-xs">
          <p className="text-slate-700">
            <span className="font-semibold text-[#032D42]">
              Vice-Chancellor Briefing:
            </span>{" "}
            Active interventions reduce projected wait from {forecastSummary.baselineWaitDays}d to{" "}
            <span className="font-semibold text-teal-700">
              {forecastSummary.projectedCurrentWaitDays}d
            </span>{" "}
            ({forecastSummary.mitigated90dWaitDays}d 90-day path vs. {forecastSummary.unaddressed90dWaitDays}d unaddressed);{" "}
            {forecastSummary.uncoveredPriorityCount} priority faculties still need action.
          </p>
          <Link
            href="/interventions"
            className="font-semibold text-teal-700 hover:underline"
          >
            Review Actions →
          </Link>
        </div>
      )}

      {activeRole === "dean" && deanFocusSummary && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-5 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-800">
            <span className="font-semibold text-teal-900">
              Dean Focus ({deanFocusSummary.department.name}):
            </span>
            <ConcernStatusBadge status={deanFocusSummary.status} compact />
            <span>
              Current wait: {deanFocusSummary.latestWaitDays}d •{" "}
              {deanFocusSummary.activeInterventionCount} active actions
            </span>
          </div>
          <Link
            href={`/departments/${deanFocusSummary.department.id}`}
            className="font-semibold text-teal-800 hover:underline"
          >
            Open Department →
          </Link>
        </div>
      )}

      {/* 3 Live Outcome & Reduction KPIs */}
      <section
        aria-label="Wait-Time Reduction & Risk Coverage"
        className="grid gap-4 md:grid-cols-3"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Projected Wait Time
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <ArrowDownRight className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {forecastSummary.projectedCurrentWaitDays.toFixed(1)}d
            </span>
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700">
              -{forecastSummary.waitDaysReduced.toFixed(1)}d vs {forecastSummary.baselineWaitDays}d baseline
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            90-day path: <span className="font-semibold text-teal-700">{forecastSummary.mitigated90dWaitDays}d</span> with actions vs.{" "}
            <span className="font-semibold text-rose-700">{forecastSummary.unaddressed90dWaitDays}d</span> unaddressed
          </p>
        </div>

        <Link
          href="/departments?status=priority_review"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Uncovered 90-Day Risks
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                forecastSummary.uncoveredPriorityCount > 0
                  ? "bg-rose-50 text-rose-700"
                  : "bg-teal-50 text-teal-700"
              }`}
            >
              {forecastSummary.uncoveredPriorityCount > 0 ? (
                <ShieldAlert className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {forecastSummary.uncoveredAttentionCount}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                forecastSummary.uncoveredPriorityCount > 0
                  ? "bg-rose-50 text-rose-700"
                  : "bg-teal-50 text-teal-700"
              }`}
            >
              {forecastSummary.uncoveredPriorityCount} Priority unaddressed
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {forecastSummary.uncoveredPriorityCount > 0
              ? "Priority departments with zero staged capacity relief"
              : "All priority departments now have active coverage"}
          </p>
        </Link>

        <Link
          href="/interventions"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Staged Capacity Relief
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#032D42]/8 text-[#032D42]">
              <ClipboardCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              +{forecastSummary.totalStagedSlots}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              slots / month across {forecastSummary.mitigatedDepartmentsCount} depts
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {institutionalSummary.activeInterventionsCount} active •{" "}
            {institutionalSummary.completedInterventionsCount} completed •{" "}
            {institutionalSummary.overdueInterventionsCount} overdue
          </p>
        </Link>
      </section>

      {/* Main Predictive Chart + Rapid-Action Queue */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {chartView === "forecast"
                  ? "90-Day Wait-Time Forecast: Unaddressed vs. With Interventions"
                  : "12-Month Historical Referrals & Academic Calendar Peaks"}
              </h2>
              <p className="text-xs text-slate-500">
                {chartView === "forecast"
                  ? "Illustrative projection from trailing velocity & staged capacity (*Jan–Mar 2027)"
                  : "Trailing monthly volume with seasonal intake & assessment markers"}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {chartView === "historical" && (
                <button
                  type="button"
                  onClick={() => setShowCalendarPeaks((p) => !p)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                    showCalendarPeaks
                      ? "border-teal-200 bg-teal-50 text-teal-800"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  <Calendar className="h-3 w-3" />
                  Peaks
                </button>
              )}
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setChartView("forecast")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    chartView === "forecast"
                      ? "bg-[#032D42] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  90-Day Forecast
                </button>
                <button
                  type="button"
                  onClick={() => setChartView("historical")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    chartView === "historical"
                      ? "bg-[#032D42] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  12M History
                </button>
              </div>
            </div>
          </div>

          {chartView === "forecast" ? (
            <PredictiveForecastChart data={forecastSummary.trajectorySeries} />
          ) : (
            <InstitutionalTrendChart
              data={institutionalMonthlySeries}
              showCalendarPeaks={showCalendarPeaks}
            />
          )}
        </div>

        {/* Rapid-Action Department Queue */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Rapid-Action Queue (Next 90 Days)
                </h2>
                <p className="text-xs text-slate-500">
                  Uncovered risk projections ranked first for immediate leadership action
                </p>
              </div>
              <Link
                href="/departments"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                All 12 →
              </Link>
            </div>

            <div className="space-y-2.5">
              {rapidActionQueue.map((item) => {
                const isUncovered = item.coverageState === "uncovered_risk";
                return (
                  <div
                    key={item.departmentId}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-xs transition ${
                      isUncovered
                        ? "border-rose-200 bg-rose-50/40"
                        : "border-slate-200 bg-slate-50/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/departments/${item.departmentId}`}
                          className="truncate font-semibold text-slate-900 hover:text-teal-700 hover:underline"
                        >
                          {item.departmentCode} — {item.departmentName}
                        </Link>
                        {isUncovered ? (
                          <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800">
                            Uncovered
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                            -{item.estimatedDaysSaved}d est.
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-600">
                        {item.forecastReason}
                      </p>
                    </div>

                    {isUncovered && activeRole !== "vc" ? (
                      <button
                        type="button"
                        onClick={() => openCreateModal(item.departmentId)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#032D42] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#063c57]"
                      >
                        <FilePlus2 className="h-3 w-3 text-[#84E774]" />
                        Act Now
                      </button>
                    ) : (
                      <Link
                        href={`/departments/${item.departmentId}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Inspect
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Recent Institutional Actions Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Active &amp; Recent Institutional Actions
            </h2>
            {institutionalSummary.overdueInterventionsCount > 0 && (
              <Link
                href="/interventions"
                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
              >
                <AlertTriangle className="h-3 w-3" />
                {institutionalSummary.overdueInterventionsCount} overdue
              </Link>
            )}
          </div>
          <Link
            href="/interventions"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Manage all actions
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-2.5">Action</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5">Owner</th>
                <th className="px-4 py-2.5">Target Date</th>
                <th className="px-5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentActions.map((inv) => {
                const dept = departmentSummaries.find(
                  (d) => d.department.id === inv.departmentId,
                );
                return (
                  <tr
                    key={inv.id}
                    onClick={() => router.push(`/interventions?selected=${inv.id}`)}
                    className="cursor-pointer transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {inv.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {dept?.department.name ?? inv.departmentId}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{inv.ownerName}</td>
                    <td className="px-4 py-3 text-slate-500 tabular-nums">
                      {inv.targetDate}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <InterventionStatusBadge
                        status={inv.status}
                        overdue={isInterventionOverdue(inv)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
