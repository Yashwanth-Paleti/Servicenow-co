"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  ShieldCheck,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { isInterventionOverdue } from "@/lib/analytics";
import {
  ConcernStatusBadge,
  InterventionStatusBadge,
} from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { DepartmentHistoryChart } from "@/components/charts/DepartmentHistoryChart";

function DepartmentInvestigationContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const departmentId = params?.id;

  const [showCriteriaDetails, setShowCriteriaDetails] = useState(false);

  const {
    activeRole,
    departmentSummaries,
    institutionalSummary,
    institutionalMonthlySeries,
    forecastSummary,
    interventions,
    openCreateModal,
  } = useCommandCentre();

  const summary = departmentSummaries.find(
    (s) => s.department.id === departmentId,
  );
  const deptForecast = forecastSummary.departmentForecasts.find(
    (f) => f.departmentId === departmentId,
  );

  if (!summary) {
    return (
      <div className="space-y-4">
        <Link
          href="/departments"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#032D42] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Department Insights
        </Link>
        <EmptyState
          title="Department not found"
          description="The requested department identifier does not match any of the 12 monitored departments."
        />
      </div>
    );
  }

  const { department } = summary;
  const deptInterventions = interventions.filter(
    (i) => i.departmentId === department.id,
  );
  const instAvgReferralsPerDept = Math.round(
    institutionalSummary.currentPeriodReferrals /
      Math.max(1, institutionalSummary.totalDepartments),
  );
  const referralDeltaCount =
    summary.currentPeriodReferrals - instAvgReferralsPerDept;
  const maxBarReferrals = Math.max(
    summary.currentPeriodReferrals,
    instAvgReferralsPerDept,
    1,
  );

  return (
    <div className="space-y-5">
      {/* Top Header + Instant Department Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#032D42]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Department Insights
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {department.name}
            </h1>
            <ConcernStatusBadge status={summary.status} />
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Dean: <span className="font-medium text-slate-700">{department.deanName}</span> • Liaison: {department.supportLiaison}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Instant 12-Department Switcher */}
          <select
            aria-label="Switch department investigation"
            value={department.id}
            onChange={(e) => router.push(`/departments/${e.target.value}`)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-xs focus:border-teal-600 focus:outline-none"
          >
            {departmentSummaries.map((s) => (
              <option key={s.department.id} value={s.department.id}>
                {s.department.code} — {s.department.name} (+{s.referralChangePct.toFixed(0)}%)
              </option>
            ))}
          </select>

          {activeRole !== "vc" && (
            <button
              type="button"
              onClick={() => openCreateModal(department.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#032D42] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#063c57]"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-[#84E774]" />
              Create Intervention
            </button>
          )}
        </div>
      </div>

      {/* 4 Clean KPI Tiles */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">
            H2 Referrals
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {summary.currentPeriodReferrals}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Latest month: {summary.latestMonthReferrals} (Dec 2026)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">
            H1 Baseline
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {summary.baselinePeriodReferrals}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Prior 6-month period
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">
            Period Change
          </p>
          <p
            className={`mt-2 text-2xl font-semibold tabular-nums ${
              summary.referralChangePct >= 45
                ? "text-rose-700"
                : summary.referralChangePct >= 30
                  ? "text-amber-700"
                  : "text-teal-700"
            }`}
          >
            +{summary.referralChangePct.toFixed(1)}%
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Institutional avg: +{institutionalSummary.referralChangePct.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">
            Wait &amp; 90-Day Outlook
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {deptForecast && deptForecast.estimatedDaysSaved > 0
              ? `${summary.latestWaitDays}d → ~${deptForecast.mitigatedWaitDays}d`
              : `${summary.latestWaitDays}d`}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {deptForecast && deptForecast.estimatedDaysSaved > 0
              ? `Mitigated (-${deptForecast.estimatedDaysSaved}d est.) vs ~${deptForecast.unaddressed90dWaitDays}d unaddressed`
              : `Unaddressed 90d forecast: ~${deptForecast?.unaddressed90dWaitDays ?? summary.latestWaitDays}d`}
          </p>
        </div>
      </section>

      {/* Main Evidence Grid: Trend Chart + Why This Department Needs Review */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-slate-900">
            Referral Trend Analysis
          </h2>
          <p className="mt-0.5 mb-4 text-xs text-slate-500">
            Monthly {department.code} referrals and wait time vs. institutional average (Illustrative Mock Data)
          </p>
          <DepartmentHistoryChart
            observations={summary.observations}
            institutionalSeries={institutionalMonthlySeries}
            departmentName={department.code}
          />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-teal-700 uppercase">
              Explanation
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-slate-900">
              Why This Department Needs Review
            </h2>

            <ol className="mt-4 space-y-3 text-xs">
              <li className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#032D42] text-[11px] font-semibold text-white">
                  1
                </span>
                <div>
                  <p className="font-semibold text-slate-900">What changed</p>
                  <p className="mt-0.5 text-slate-600">
                    H2 referrals rose from {summary.baselinePeriodReferrals} to{" "}
                    {summary.currentPeriodReferrals} (+{summary.referralChangePct.toFixed(1)}%).
                  </p>
                </div>
              </li>

              <li className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#032D42] text-[11px] font-semibold text-white">
                  2
                </span>
                <div>
                  <p className="font-semibold text-slate-900">Comparison context</p>
                  <p className="mt-0.5 text-slate-600">
                    {summary.referralChangePct >= institutionalSummary.referralChangePct
                      ? `Exceeds the university-wide +${institutionalSummary.referralChangePct.toFixed(0)}% rise; capacity utilization is ${summary.latestCapacityPct}%.`
                      : `Below the university-wide +${institutionalSummary.referralChangePct.toFixed(0)}% rise; capacity utilization is ${summary.latestCapacityPct}%.`}
                  </p>
                </div>
              </li>

              <li className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#032D42] text-[11px] font-semibold text-white">
                  3
                </span>
                <div>
                  <p className="font-semibold text-slate-900">Service context</p>
                  <p className="mt-0.5 text-slate-600">
                    First-appointment wait is {summary.latestWaitDays} days vs.{" "}
                    {institutionalSummary.avgWaitDays.toFixed(0)} days university-wide.{" "}
                    {department.supportContextNote}
                  </p>
                </div>
              </li>
            </ol>

            {/* Expandable Exact Thresholds */}
            <button
              type="button"
              onClick={() => setShowCriteriaDetails((p) => !p)}
              className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#032D42] hover:underline"
            >
              {showCriteriaDetails ? "Hide" : "Show"} classification thresholds
              {showCriteriaDetails ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showCriteriaDetails && (
              <div className="mt-2.5 space-y-1.5 rounded-xl bg-slate-50 p-3 text-[11px]">
                {summary.triggeredCriteria.map((c) => (
                  <div key={c.metric} className="flex justify-between gap-2">
                    <span className="text-slate-600">{c.metric}</span>
                    <span
                      className={`font-semibold ${
                        c.triggered ? "text-rose-700" : "text-slate-700"
                      }`}
                    >
                      {c.observed} ({c.threshold})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">Human interpretation required:</span>{" "}
              This signal highlights workload or support friction to review with{" "}
              {department.deanName}, not a clinical conclusion.
            </p>
          </div>
        </div>
      </section>

      {/* Clean Comparison with Institutional Baseline */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Comparison with Institutional Baseline (H2 Volume)
            </h2>
            <p className="text-xs text-slate-500">
              Departmental 6-month referral volume compared to per-department university mean
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-700 tabular-nums">
            {referralDeltaCount >= 0 ? "+" : ""}
            {referralDeltaCount} referrals vs. mean
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">{department.name}</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {summary.currentPeriodReferrals}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#032D42]"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((summary.currentPeriodReferrals / maxBarReferrals) * 100),
                  )}%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">
                University Mean per Department
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {instAvgReferralsPerDept}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((instAvgReferralsPerDept / maxBarReferrals) * 100),
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Linked Interventions */}
      {deptInterventions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Active &amp; Historical Interventions ({deptInterventions.length})
            </h2>
            <Link
              href="/interventions"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Open Tracking →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {deptInterventions.map((inv) => (
              <Link
                key={inv.id}
                href={`/interventions?selected=${inv.id}`}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs hover:bg-slate-50"
              >
                <div>
                  <span className="font-semibold text-slate-900">{inv.title}</span>
                  <span className="ml-2 text-slate-500">
                    • {inv.ownerName} • Due {inv.targetDate}
                  </span>
                </div>
                <InterventionStatusBadge
                  status={inv.status}
                  overdue={isInterventionOverdue(inv)}
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Privacy & Bottom Action CTA Bar */}
      <div className="flex items-center gap-2 rounded-xl border border-teal-200/80 bg-teal-50/60 px-4 py-2.5 text-xs text-teal-900">
        <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />
        <span>
          Aggregated departmental counts only — zero individual student or clinical records are displayed.
        </span>
      </div>

      {activeRole !== "vc" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#032D42] px-6 py-4 text-white shadow-xs">
          <div>
            <p className="text-sm font-semibold">
              Ready to coordinate a response for {department.name}?
            </p>
            <p className="text-xs text-slate-300">
              Assign an intervention directly to {department.deanName} or a central support team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreateModal(department.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#62D84E] px-4 py-2 text-xs font-semibold text-[#032D42] hover:bg-[#75e162]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Create Intervention
          </button>
        </div>
      )}
    </div>
  );
}

export default function DepartmentInvestigationPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading department investigation…
        </div>
      }
    >
      <DepartmentInvestigationContent />
    </Suspense>
  );
}
