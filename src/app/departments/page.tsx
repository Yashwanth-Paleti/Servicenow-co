"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Building2,
  FilePlus2,
  Info,
  Search,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { ConcernStatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { DepartmentComparisonChart } from "@/components/charts/DepartmentComparisonChart";
import type { ConcernStatus } from "@/types/wellbeing";

type SortKey =
  | "referralChangePct"
  | "latestWaitDays"
  | "currentPeriodReferrals"
  | "latestCapacityPct"
  | "name";

function DepartmentInsightsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStatusParam = searchParams.get("status") ?? "all";

  const { activeRole, activeDeanDepartmentId, departmentSummaries } =
    useCommandCentre();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(initialStatusParam);
  const [facultyFilter, setFacultyFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortKey>("referralChangePct");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const facultyGroups = useMemo(
    () =>
      Array.from(
        new Set(departmentSummaries.map((s) => s.department.facultyGroup)),
      ).sort(),
    [departmentSummaries],
  );

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return departmentSummaries
      .filter((s) => {
        if (statusFilter !== "all" && s.status !== (statusFilter as ConcernStatus)) {
          return false;
        }
        if (
          facultyFilter !== "all" &&
          s.department.facultyGroup !== facultyFilter
        ) {
          return false;
        }
        if (q) {
          const hay = `${s.department.name} ${s.department.code} ${s.department.deanName} ${s.department.facultyGroup}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === "name") {
          cmp = a.department.name.localeCompare(b.department.name);
        } else {
          cmp = a[sortBy] - b[sortBy];
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [departmentSummaries, searchQuery, statusFilter, facultyFilter, sortBy, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortAsc(key === "name");
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setFacultyFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Department Insights
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect all 12 university departments using aggregated referral activity, appointment wait times, and explainable classification criteria.
          </p>
        </div>

        {activeRole !== "vc" && (
          <Link
            href="/interventions/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f2140] px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#173058]"
          >
            <FilePlus2 className="h-4 w-4 text-teal-300" />
            Create Intervention
          </Link>
        )}
      </div>

      {/* Classification Transparency Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <p>
          <span className="font-semibold text-slate-900">
            Explainable Classification:
          </span>{" "}
          Departments are grouped using visible thresholds (Priority Review: H2 referral growth ≥ +45%, wait ≥ 25 days, or capacity ≥ 90%; Elevated Watch: ≥ +30%, ≥ 19 days, or ≥ 78%). Select any department row to open its full investigation view.
        </p>
      </div>

      {/* Search & Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search department, code, Dean, or faculty…"
              aria-label="Search departments"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by concern status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Statuses (12)</option>
              <option value="priority_review">Priority Review</option>
              <option value="elevated_watch">Elevated Watch</option>
              <option value="stable">Within Capacity</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by faculty group"
              value={facultyFilter}
              onChange={(e) => setFacultyFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Faculty Groups</option>
              {facultyGroups.map((fg) => (
                <option key={fg} value={fg}>
                  {fg}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end md:col-span-1">
            <button
              type="button"
              onClick={resetFilters}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Comparison Visual + Table */}
      {filteredSummaries.length === 0 ? (
        <EmptyState
          title="No departments match your current filters"
          description="Try clearing the search query or switching the concern status filter back to All Statuses."
          actionLabel="Reset all filters"
          onAction={resetFilters}
          icon={<Building2 className="h-5 w-5" />}
        />
      ) : (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Filtered Referral Growth Comparison (H2 vs. H1 Baseline)
                </h2>
                <p className="text-xs text-slate-500">
                  Showing {filteredSummaries.length} of 12 departments (Illustrative Mock Data) • Click a bar to open investigation
                </p>
              </div>
            </div>
            <DepartmentComparisonChart
              summaries={filteredSummaries}
              metric="referralChangePct"
              onSelectDepartment={(deptId) => router.push(`/departments/${deptId}`)}
            />
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("name")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Department &amp; Dean
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Status Classification</th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("referralChangePct")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        H2 Referral Rise
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("currentPeriodReferrals")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        H2 Volume
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("latestWaitDays")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Avg Wait (Dec)
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("latestCapacityPct")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Capacity
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Actions</th>
                    <th className="px-4 py-3 text-right">Investigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSummaries.map((s) => {
                    const isDeanHighlighted =
                      activeRole === "dean" &&
                      s.department.id === activeDeanDepartmentId;

                    return (
                      <tr
                        key={s.department.id}
                        className={`transition hover:bg-slate-50/90 ${
                          isDeanHighlighted ? "bg-teal-50/50" : ""
                        }`}
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#0f2140]/8 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0f2140]">
                              {s.department.code}
                            </span>
                            <div>
                              <Link
                                href={`/departments/${s.department.id}`}
                                className="font-semibold text-slate-900 hover:text-teal-700 hover:underline"
                              >
                                {s.department.name}
                              </Link>
                              <p className="text-[11px] text-slate-500">
                                {s.department.deanName} • {s.department.studentCohortSize.toLocaleString()} students
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <ConcernStatusBadge status={s.status} />
                        </td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums">
                          <span
                            className={
                              s.referralChangePct >= 45
                                ? "text-rose-700"
                                : s.referralChangePct >= 30
                                  ? "text-amber-700"
                                  : "text-teal-700"
                            }
                          >
                            +{s.referralChangePct.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                          {s.currentPeriodReferrals} (vs {s.baselinePeriodReferrals})
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-900 tabular-nums">
                          {s.latestWaitDays} days
                          <span className="block text-[11px] font-normal text-slate-500">
                            {s.waitDaysDeltaVsInstitution >= 0 ? "+" : ""}
                            {s.waitDaysDeltaVsInstitution.toFixed(1)}d vs avg
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                          {s.latestCapacityPct}%
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                          {s.activeInterventionCount > 0 ? (
                            <span className="font-medium text-[#0f2140]">
                              {s.activeInterventionCount} active
                            </span>
                          ) : (
                            <span className="text-slate-400">None active</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Link
                            href={`/departments/${s.department.id}`}
                            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0f2140] transition hover:border-[#0f2140] hover:bg-[#0f2140] hover:text-white"
                          >
                            Investigate
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default function DepartmentInsightsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading department insights…
        </div>
      }
    >
      <DepartmentInsightsContent />
    </Suspense>
  );
}
