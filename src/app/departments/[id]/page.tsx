"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  Layers,
  TrendingUp,
  Users,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { getSuggestedReviewAreas, isInterventionOverdue } from "@/lib/analytics";
import {
  ConcernStatusBadge,
  InterventionStatusBadge,
  PriorityBadge,
} from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { DepartmentHistoryChart } from "@/components/charts/DepartmentHistoryChart";

function DepartmentInvestigationContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const departmentId = params?.id;

  const {
    activeRole,
    departmentSummaries,
    institutionalSummary,
    institutionalMonthlySeries,
    interventions,
  } = useCommandCentre();

  const summary = departmentSummaries.find(
    (s) => s.department.id === departmentId,
  );

  if (!summary) {
    return (
      <div className="space-y-4">
        <Link
          href="/departments"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0f2140] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Department Insights
        </Link>
        <EmptyState
          title="Department not found"
          description="The requested department identifier does not match any of the 12 monitored university departments."
        />
      </div>
    );
  }

  const { department } = summary;
  const reviewAreas = getSuggestedReviewAreas(summary);
  const deptInterventions = interventions.filter(
    (i) => i.departmentId === department.id,
  );

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0f2140]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All 12 Departments
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-[#0f2140] px-2.5 py-1 font-mono text-xs font-semibold text-white">
              {department.code}
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {department.name}
            </h1>
            <ConcernStatusBadge status={summary.status} />
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {department.facultyGroup} • Dean: <span className="font-medium text-slate-800">{department.deanName}</span> ({department.deanEmail}) • Liaison: {department.supportLiaison}
          </p>
        </div>

        {activeRole !== "vc" && (
          <Link
            href={`/interventions/new?departmentId=${department.id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f2140] px-4 py-2.5 text-xs font-medium text-white shadow-xs transition hover:bg-[#173058]"
          >
            <FilePlus2 className="h-4 w-4 text-teal-300" />
            Initiate Intervention for {department.code}
          </Link>
        )}
      </div>

      {/* Supporting Indicators Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>H2 Referral Change</span>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            +{summary.referralChangePct.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {summary.currentPeriodReferrals} H2 vs {summary.baselinePeriodReferrals} H1 (Inst: +{institutionalSummary.referralChangePct.toFixed(1)}%)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Avg First-Appt Wait (Dec)</span>
            <Clock className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {summary.latestWaitDays} days
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {summary.waitDaysDeltaVsInstitution >= 0 ? "+" : ""}
            {summary.waitDaysDeltaVsInstitution.toFixed(1)}d vs institutional mean ({institutionalSummary.avgWaitDays.toFixed(1)}d)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Support Capacity Utilization</span>
            <Layers className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {summary.latestCapacityPct}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Cohort size: {department.studentCohortSize.toLocaleString()} students
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Adjacent Academic Signals (Dec)</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {summary.extensionRequestsLatest} ext. / {summary.advisoryDropInsLatest} drop-ins
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Aggregated extension &amp; triage counts (non-diagnostic)
          </p>
        </div>
      </section>

      {/* Historical Trend + Explainable Classification */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-slate-900">
            Historical Trend vs. Institutional Benchmark
          </h2>
          <p className="mt-0.5 mb-4 text-xs text-slate-500">
            Monthly departmental referrals and wait time compared against institutional average wait (Illustrative Mock Data)
          </p>
          <DepartmentHistoryChart
            observations={summary.observations}
            institutionalSeries={institutionalMonthlySeries}
            departmentName={department.code}
          />
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Classification Rationale &amp; Context
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Transparent criteria determining why this department is marked{" "}
              <span className="font-semibold text-slate-800">{summary.statusLabel}</span>
            </p>

            <div className="mt-4 space-y-2.5">
              {summary.triggeredCriteria.map((criterion) => (
                <div
                  key={criterion.metric}
                  className={`flex items-center justify-between rounded-lg border p-3 text-xs ${
                    criterion.triggered
                      ? "border-rose-200 bg-rose-50/70"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div>
                    <p className="font-medium text-slate-900">{criterion.metric}</p>
                    <p className="text-[11px] text-slate-500">
                      Threshold: {criterion.threshold}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {criterion.observed}
                    </span>
                    <span
                      className={`block text-[11px] font-medium ${
                        criterion.triggered ? "text-rose-700" : "text-slate-500"
                      }`}
                    >
                      {criterion.triggered ? "Threshold met" : "Below threshold"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Operational Context Note</p>
            <p className="mt-1 leading-relaxed">{department.supportContextNote}</p>
          </div>
        </div>
      </section>

      {/* Suggested Areas for Human Review + Department Interventions */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <CheckCircle2 className="h-4 w-4 text-teal-700" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Suggested Areas for Human Review
              </h2>
              <p className="text-xs text-slate-500">
                Signals to discuss with {department.deanName} — not automated conclusions
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {reviewAreas.map((area, idx) => (
              <li
                key={idx}
                className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-700"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0f2140] text-[11px] font-semibold text-white">
                  {idx + 1}
                </span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#0f2140]" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Coordinated Interventions ({deptInterventions.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Existing actions linked to {department.name}
                </p>
              </div>
            </div>
            {activeRole !== "vc" && (
              <Link
                href={`/interventions/new?departmentId=${department.id}`}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                + New Action
              </Link>
            )}
          </div>

          {deptInterventions.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title={`No interventions recorded for ${department.code} yet`}
                description="Initiate a coordinated intervention to assign ownership to the Dean or support team and track progress."
                actionLabel={
                  activeRole !== "vc" ? "Initiate Intervention" : undefined
                }
                onAction={
                  activeRole !== "vc"
                    ? () => router.push(`/interventions/new?departmentId=${department.id}`)
                    : undefined
                }
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {deptInterventions.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-lg border border-slate-200 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/interventions?selected=${inv.id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-teal-700 hover:underline"
                      >
                        {inv.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {inv.id} • Owner: {inv.ownerName} • Target: {inv.targetDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={inv.priority} />
                      <InterventionStatusBadge
                        status={inv.status}
                        overdue={isInterventionOverdue(inv)}
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{inv.intendedAction}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function DepartmentInvestigationPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading department investigation…
        </div>
      }
    >
      <DepartmentInvestigationContent />
    </Suspense>
  );
}
