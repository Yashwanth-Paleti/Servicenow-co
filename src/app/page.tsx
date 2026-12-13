"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  FilePlus2,
  TrendingUp,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { formatExecutiveBrief, isInterventionOverdue } from "@/lib/analytics";
import {
  ConcernStatusBadge,
  InterventionStatusBadge,
} from "@/components/ui/StatusBadge";
import { InstitutionalTrendChart } from "@/components/charts/InstitutionalTrendChart";
import { DepartmentComparisonChart } from "@/components/charts/DepartmentComparisonChart";

export default function InstitutionalOverviewPage() {
  const router = useRouter();
  const [showCalendarPeaks, setShowCalendarPeaks] = useState(true);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const {
    activeRole,
    activeDeanDepartmentId,
    reportingWindow,
    departmentSummaries,
    institutionalSummary,
    institutionalMonthlySeries,
    interventions,
    openCreateModal,
  } = useCommandCentre();

  const priorityDepartments = [...departmentSummaries]
    .filter((s) => s.status === "priority_review")
    .sort((a, b) => b.referralChangePct - a.referralChangePct);

  // Highlight highest-priority unaddressed department first so Registrar knows where to look first
  const topSignalDepartment =
    priorityDepartments.find((s) => s.activeInterventionCount === 0) ??
    priorityDepartments[0] ??
    departmentSummaries[0];

  const deanFocusSummary = departmentSummaries.find(
    (s) => s.department.id === activeDeanDepartmentId,
  );

  const recentActions = interventions.slice(0, 4);
  const windowLabel =
    reportingWindow === "6m" ? "Jul–Dec 2026 (6M)" : "Jan–Dec 2026 (12M)";

  const handleCopyBrief = async () => {
    const text = formatExecutiveBrief(institutionalSummary, topSignalDepartment);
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
      {/* Clean Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-linear-to-r from-[#032D42] to-[#0B4A65] px-6 py-5 text-white shadow-xs">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#84E774] uppercase">
            {windowLabel} • Illustrative Mock Data
          </p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">
            Institutional Wellbeing Overview
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Consolidated signals across {institutionalSummary.totalDepartments} university departments to spot emerging patterns earlier.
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
              onClick={() => openCreateModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#62D84E] px-4 py-2 text-xs font-semibold text-[#032D42] shadow-xs transition hover:bg-[#75e162]"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Initiate Intervention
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
            Referrals rose +{institutionalSummary.referralChangePct.toFixed(1)}% across 12 departments;{" "}
            {institutionalSummary.priorityReviewCount} faculties are in Priority Review with{" "}
            {institutionalSummary.activeInterventionsCount} active coordinated actions.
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
              +{deanFocusSummary.referralChangePct.toFixed(1)}% H2 rise •{" "}
              {deanFocusSummary.latestWaitDays}d wait •{" "}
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

      {/* 3 Primary Scenario KPIs */}
      <section
        aria-label="Core Scenario Indicators"
        className="grid gap-4 md:grid-cols-3"
      >
        <Link
          href="/departments"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Increase in Referrals
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              +{institutionalSummary.referralChangePct.toFixed(1)}%
            </span>
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
              H2 vs. H1 baseline
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {institutionalSummary.currentPeriodReferrals.toLocaleString()} referrals vs.{" "}
            {institutionalSummary.baselinePeriodReferrals.toLocaleString()} prior period
          </p>
        </Link>

        <Link
          href="/departments"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Departments Monitored
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#032D42]/8 text-[#032D42]">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {institutionalSummary.totalDepartments}
            </span>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              {institutionalSummary.priorityReviewCount} priority •{" "}
              {institutionalSummary.elevatedWatchCount} watch
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Unified departmental visibility replacing fragmented reporting
          </p>
        </Link>

        <Link
          href="/departments?status=priority_review"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Typical First-Appt Wait
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {institutionalSummary.avgWaitWeeks.toFixed(1)} wks
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              {institutionalSummary.avgWaitDays.toFixed(1)} days average
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {institutionalSummary.priorityReviewCount} departments currently at ≥ 25 days
          </p>
        </Link>
      </section>

      {/* 2-Column Visual Analytics */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Department-Wise Referral Rise (%)
              </h2>
              <p className="text-xs text-slate-500">
                Click any department bar to investigate evidence
              </p>
            </div>
            <Link
              href="/departments"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              All 12 →
            </Link>
          </div>
          <DepartmentComparisonChart
            summaries={departmentSummaries}
            metric="referralChangePct"
            onSelectDepartment={(deptId) => router.push(`/departments/${deptId}`)}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Institutional Referral &amp; Wait Trend
              </h2>
              <p className="text-xs text-slate-500">
                Monthly referrals (bars) and first-appointment wait days (line)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCalendarPeaks((p) => !p)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                showCalendarPeaks
                  ? "border-teal-200 bg-teal-50 text-teal-800"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <Calendar className="h-3 w-3" />
              Calendar Peaks
            </button>
          </div>
          <InstitutionalTrendChart
            data={institutionalMonthlySeries}
            showCalendarPeaks={showCalendarPeaks}
          />
        </div>
      </section>

      {/* Single Focused Priority Signal (Where to Look First) */}
      {topSignalDepartment && (
        <section
          aria-label="Primary Attention Signal"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200/80 bg-linear-to-r from-rose-50/70 via-white to-white p-5 shadow-xs sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-4">
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 font-mono text-sm font-bold text-rose-800 sm:flex">
              01
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-rose-700 uppercase">
                  Priority Signal Requiring Review
                </span>
                <ConcernStatusBadge status={topSignalDepartment.status} compact />
              </div>
              <h2 className="mt-1 text-base font-semibold text-slate-900">
                {topSignalDepartment.department.name} referral activity rose +
                {topSignalDepartment.referralChangePct.toFixed(1)}%
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Wait time is{" "}
                <span className="font-semibold text-slate-900">
                  {topSignalDepartment.latestWaitDays} days
                </span>{" "}
                ({topSignalDepartment.waitDaysDeltaVsInstitution >= 0 ? "+" : ""}
                {topSignalDepartment.waitDaysDeltaVsInstitution.toFixed(1)}d vs.
                institutional mean) with{" "}
                <span className="font-semibold text-slate-900">
                  {topSignalDepartment.activeInterventionCount}
                </span>{" "}
                active interventions. Observed signal for human review, not a clinical conclusion.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/departments?status=priority_review"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              View all {priorityDepartments.length} priority
            </Link>
            <Link
              href={`/departments/${topSignalDepartment.department.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#032D42] px-4 py-2 text-xs font-semibold text-white hover:bg-[#063c57]"
            >
              Investigate Insight
              <ArrowRight className="h-3.5 w-3.5 text-[#84E774]" />
            </Link>
          </div>
        </section>
      )}

      {/* Compact Recent Institutional Actions Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Institutional Actions
            </h2>
            <p className="text-xs text-slate-500">
              Coordinated interventions across departments ({institutionalSummary.overdueInterventionsCount} overdue)
            </p>
          </div>
          <Link
            href="/interventions"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            View all interventions
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-2.5">Action</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5">Assigned Owner</th>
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
