"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Clock,
  FilePlus2,
  TrendingUp,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { CHALLENGE_SCENARIO_BENCHMARKS } from "@/lib/constants";
import { isInterventionOverdue } from "@/lib/analytics";
import { KpiCard } from "@/components/ui/KpiCard";
import {
  ConcernStatusBadge,
  InterventionStatusBadge,
  PriorityBadge,
} from "@/components/ui/StatusBadge";
import { InstitutionalTrendChart } from "@/components/charts/InstitutionalTrendChart";
import { DepartmentComparisonChart } from "@/components/charts/DepartmentComparisonChart";

export default function InstitutionalOverviewPage() {
  const router = useRouter();
  const [comparisonMetric, setComparisonMetric] = useState<
    "referralChangePct" | "latestWaitDays"
  >("referralChangePct");

  const {
    activeRole,
    activeDeanDepartmentId,
    reportingWindow,
    departmentSummaries,
    institutionalSummary,
    institutionalMonthlySeries,
    insights,
    interventions,
    recentUpdates,
  } = useCommandCentre();

  const priorityDepartments = departmentSummaries
    .filter((s) => s.status === "priority_review")
    .sort((a, b) => b.referralChangePct - a.referralChangePct);

  const deanFocusSummary = departmentSummaries.find(
    (s) => s.department.id === activeDeanDepartmentId,
  );

  const activeInterventionsList = interventions
    .filter((i) => i.status !== "Completed")
    .slice(0, 4);

  const windowLabel =
    reportingWindow === "3m"
      ? "Last 3 Months (Oct–Dec 2026)"
      : reportingWindow === "6m"
        ? "Last 6 Months (Jul–Dec 2026)"
        : "Full Year (Jan–Dec 2026)";

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Institutional Wellbeing Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Centralized view across all {CHALLENGE_SCENARIO_BENCHMARKS.totalDepartments}{" "}
            departments to surface emerging referral patterns and coordinate responses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/departments"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Building2 className="h-4 w-4 text-slate-500" />
            Investigate Departments
          </Link>
          {activeRole !== "vc" && (
            <Link
              href="/interventions/new"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f2140] px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#173058]"
            >
              <FilePlus2 className="h-4 w-4 text-teal-300" />
              Initiate Intervention
            </Link>
          )}
        </div>
      </div>

      {/* Role-Specific Context Strip */}
      {activeRole === "vc" && (
        <section
          aria-label="Vice-Chancellor Executive Brief"
          className="rounded-xl border border-[#0f2140]/20 bg-[#0f2140] p-5 text-white shadow-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wide text-teal-300 uppercase">
                Vice-Chancellor Executive Briefing
              </p>
              <h2 className="mt-1 text-base font-semibold">
                Institution-wide referral volume rose +{institutionalSummary.referralChangePct.toFixed(1)}% with 3 faculties in Priority Review
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Engineering &amp; Computing (+67.3%, 28d wait), Medicine &amp; Health Sciences (+60.0%, 26d wait), and Psychology &amp; Behavioural Sciences (+55.6%, 25d wait) account for the steepest capacity pressure. Currently {institutionalSummary.activeInterventionsCount} active coordinated interventions are underway ({institutionalSummary.overdueInterventionsCount} overdue).
              </p>
            </div>
            <Link
              href="/interventions"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-teal-500"
            >
              Review Institutional Actions
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      {activeRole === "dean" && deanFocusSummary && (
        <section
          aria-label="Dean Departmental Summary"
          className="rounded-xl border border-teal-200 bg-teal-50/70 p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-wide text-teal-900 uppercase">
                  Dean Focus • {deanFocusSummary.department.name}
                </span>
                <ConcernStatusBadge status={deanFocusSummary.status} />
              </div>
              <p className="mt-1 text-xs text-slate-700">
                Referral change: <span className="font-semibold">+{deanFocusSummary.referralChangePct.toFixed(1)}%</span> vs H1 • Current first-appointment wait:{" "}
                <span className="font-semibold">{deanFocusSummary.latestWaitDays} days</span> • Active departmental interventions:{" "}
                <span className="font-semibold">{deanFocusSummary.activeInterventionCount}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/departments/${deanFocusSummary.department.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-50"
              >
                Open Department Investigation
              </Link>
              <Link
                href="/interventions"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
              >
                Update My Interventions
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Primary KPI Row (4 Clean Cards) */}
      <section aria-label="Institutional Key Indicators" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Departments Monitored"
          value={institutionalSummary.totalDepartments}
          subtitle={`${institutionalSummary.priorityReviewCount} Priority Review • ${institutionalSummary.elevatedWatchCount} Elevated Watch • ${institutionalSummary.stableCount} Within Capacity`}
          sourceTag="Scenario Benchmark"
          deltaLabel={`${institutionalSummary.attentionRequiredCount} need attention`}
          deltaTone="watch"
          icon={<Building2 className="h-4 w-4" />}
          href="/departments"
          hrefLabel="All 12 departments"
        />

        <KpiCard
          title="Referral Trend (H2 vs H1)"
          value={`+${institutionalSummary.referralChangePct.toFixed(1)}%`}
          subtitle={`${institutionalSummary.currentPeriodReferrals.toLocaleString()} referrals in Jul–Dec vs ${institutionalSummary.baselinePeriodReferrals.toLocaleString()} in Jan–Jun`}
          sourceTag="Scenario Benchmark"
          deltaLabel={`Scenario: +${CHALLENGE_SCENARIO_BENCHMARKS.referralRisePercent}%`}
          deltaTone="alert"
          icon={<TrendingUp className="h-4 w-4" />}
          href="/departments"
          hrefLabel="Compare depts"
        />

        <KpiCard
          title="Avg. First-Appt Wait"
          value={`${institutionalSummary.avgWaitWeeks.toFixed(1)} wks`}
          subtitle={`${institutionalSummary.avgWaitDays.toFixed(1)} days institutional mean in Dec 2026 (Scenario: ${CHALLENGE_SCENARIO_BENCHMARKS.averageFirstAppointmentWaitLabel})`}
          sourceTag="Scenario Benchmark"
          deltaLabel={`${institutionalSummary.priorityReviewCount} depts ≥ 25d`}
          deltaTone="alert"
          icon={<Clock className="h-4 w-4" />}
          href="/departments?status=priority_review"
          hrefLabel="Inspect backlog"
        />

        <KpiCard
          title="Active Interventions"
          value={institutionalSummary.activeInterventionsCount}
          subtitle={`${institutionalSummary.inProgressInterventionsCount} In Progress/Review • ${institutionalSummary.pendingInterventionsCount} Pending • ${institutionalSummary.completedInterventionsCount} Completed`}
          sourceTag="Live Operational State"
          deltaLabel={
            institutionalSummary.overdueInterventionsCount > 0
              ? `${institutionalSummary.overdueInterventionsCount} overdue`
              : "On schedule"
          }
          deltaTone={
            institutionalSummary.overdueInterventionsCount > 0 ? "alert" : "positive"
          }
          icon={<ClipboardCheck className="h-4 w-4" />}
          href="/interventions"
          hrefLabel="Track actions"
        />
      </section>

      {/* Where Should I Look First? Attention Callout */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Where to Look First — Priority Review Departments
              </h2>
              <p className="text-xs text-slate-500">
                Departments exceeding ≥ +45% referral growth, ≥ 25-day wait times, or ≥ 90% capacity (Illustrative Dataset)
              </p>
            </div>
          </div>
          <Link
            href="/departments?status=priority_review"
            className="text-xs font-medium text-teal-700 hover:underline"
          >
            Filter Priority Departments →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {priorityDepartments.map((summary) => (
            <div
              key={summary.department.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      {summary.department.code} • {summary.department.facultyGroup}
                    </span>
                    <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
                      {summary.department.name}
                    </h3>
                  </div>
                  <ConcernStatusBadge status={summary.status} compact />
                </div>

                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-md bg-white p-2 ring-1 ring-slate-200/70">
                    <dt className="text-[10px] text-slate-500">H2 Rise</dt>
                    <dd className="font-semibold text-rose-700 tabular-nums">
                      +{summary.referralChangePct.toFixed(1)}%
                    </dd>
                  </div>
                  <div className="rounded-md bg-white p-2 ring-1 ring-slate-200/70">
                    <dt className="text-[10px] text-slate-500">Avg Wait</dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">
                      {summary.latestWaitDays}d
                    </dd>
                  </div>
                  <div className="rounded-md bg-white p-2 ring-1 ring-slate-200/70">
                    <dt className="text-[10px] text-slate-500">Active Actions</dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">
                      {summary.activeInterventionCount}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                <Link
                  href={`/departments/${summary.department.id}`}
                  className="text-xs font-semibold text-[#0f2140] hover:text-teal-700 hover:underline"
                >
                  Investigate signals →
                </Link>
                {summary.activeInterventionCount === 0 && activeRole !== "vc" && (
                  <Link
                    href={`/interventions/new?departmentId=${summary.department.id}`}
                    className="rounded-md bg-rose-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-800"
                  >
                    + Assign Action
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Charts Section */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Monthly Wellbeing Trends — {windowLabel}
              </h2>
              <p className="text-xs text-slate-500">
                Aggregated referrals across 12 departments vs. average first-appointment wait (Illustrative Mock Data)
              </p>
            </div>
          </div>
          <InstitutionalTrendChart data={institutionalMonthlySeries} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Department-Level Comparison
              </h2>
              <p className="text-xs text-slate-500">
                Click any bar to investigate that department
              </p>
            </div>
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setComparisonMetric("referralChangePct")}
                className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                  comparisonMetric === "referralChangePct"
                    ? "bg-[#0f2140] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Referral %
              </button>
              <button
                type="button"
                onClick={() => setComparisonMetric("latestWaitDays")}
                className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                  comparisonMetric === "latestWaitDays"
                    ? "bg-[#0f2140] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Wait Days
              </button>
            </div>
          </div>
          <DepartmentComparisonChart
            summaries={departmentSummaries}
            metric={comparisonMetric}
            onSelectDepartment={(deptId) => router.push(`/departments/${deptId}`)}
          />
        </div>
      </section>

      {/* Bottom Operational Section: Insights + Active Interventions & Recent Updates */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Recent Institutional Insights */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Institutional Signals
              </h2>
              <p className="text-xs text-slate-500">
                Observational patterns requiring human review (non-diagnostic)
              </p>
            </div>
            <Link
              href="/departments"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              View all depts
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className="rounded-lg border border-slate-200 p-3.5 transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    {insight.signalType} • {insight.detectedPeriod}
                  </span>
                  <ConcernStatusBadge status={insight.severity} compact />
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                  {insight.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {insight.summary}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs">
                  <span className="text-slate-500">
                    <span className="font-medium text-slate-700">Suggested review:</span>{" "}
                    {insight.suggestedHumanReview}
                  </span>
                  {insight.departmentId && (
                    <Link
                      href={`/departments/${insight.departmentId}`}
                      className="shrink-0 font-semibold text-teal-700 hover:underline"
                    >
                      Investigate →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Interventions & Recent Updates */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Active Interventions
                </h2>
                <p className="text-xs text-slate-500">
                  Coordinated actions currently tracked with Deans &amp; support teams
                </p>
              </div>
              <Link
                href="/interventions"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                Open Tracking →
              </Link>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {activeInterventionsList.map((inv) => {
                const dept = departmentSummaries.find(
                  (d) => d.department.id === inv.departmentId,
                );
                const overdue = isInterventionOverdue(inv);
                return (
                  <div key={inv.id} className="py-3 first:pt-1 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/interventions?selected=${inv.id}`}
                          className="text-xs font-semibold text-slate-900 hover:text-teal-700 hover:underline sm:text-sm"
                        >
                          {inv.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {inv.id} • {dept?.department.name ?? inv.departmentId} • Owner:{" "}
                          {inv.ownerName}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <PriorityBadge priority={inv.priority} />
                        <InterventionStatusBadge status={inv.status} overdue={overdue} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Recent Progress Updates
                </h2>
                <p className="text-xs text-slate-500">
                  Latest notes recorded across institutional interventions
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {recentUpdates.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-slate-50 p-3 text-xs ring-1 ring-slate-200/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {item.departmentName} • {item.interventionId}
                    </span>
                    <span className="text-[11px] text-slate-500">{item.timestamp}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-700">{item.summary}</p>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Updated by {item.actorName} ({item.actorRole})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
