"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpDown,
  Building2,
  FilePlus2,
  Search,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { ConcernStatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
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

  const {
    activeRole,
    activeDeanDepartmentId,
    departmentSummaries,
    institutionalSummary,
    openCreateModal,
  } = useCommandCentre();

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
        const cmp =
          sortBy === "name"
            ? a.department.name.localeCompare(b.department.name)
            : a[sortBy] - b[sortBy];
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

  const statusChips = [
    { id: "all", label: `All (${institutionalSummary.totalDepartments})` },
    {
      id: "priority_review",
      label: `Priority Review (${institutionalSummary.priorityReviewCount})`,
    },
    {
      id: "elevated_watch",
      label: `Elevated Watch (${institutionalSummary.elevatedWatchCount})`,
    },
    {
      id: "stable",
      label: `Within Capacity (${institutionalSummary.stableCount})`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Department Insights
          </h1>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            Compare all 12 departments and click any row to inspect historical evidence.
          </p>
        </div>

        {activeRole !== "vc" && (
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#032D42] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#063c57]"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[#84E774]" />
            Create Intervention
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 1-Click Status Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {statusChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === chip.id
                    ? "bg-[#032D42] text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dept or Dean…"
                aria-label="Search departments"
                className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none sm:w-56"
              />
            </div>

            <select
              aria-label="Filter by faculty group"
              value={facultyFilter}
              onChange={(e) => setFacultyFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Faculties</option>
              {facultyGroups.map((fg) => (
                <option key={fg} value={fg}>
                  {fg}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Department Table */}
      {filteredSummaries.length === 0 ? (
        <EmptyState
          title="No departments match your current filters"
          description="Clear the search text or switch back to All departments."
          actionLabel="Reset filters"
          onAction={resetFilters}
          icon={<Building2 className="h-5 w-5" />}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("name")}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Department &amp; Dean
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Status</th>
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
                      onClick={() => handleSort("latestWaitDays")}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      First-Appt Wait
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
                  <th className="px-5 py-3 text-right">Inspect</th>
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
                      onClick={() => router.push(`/departments/${s.department.id}`)}
                      className={`cursor-pointer transition hover:bg-slate-50 ${
                        isDeanHighlighted ? "bg-teal-50/50" : ""
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-md bg-[#032D42]/8 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#032D42]">
                            {s.department.code}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {s.department.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {s.department.deanName} •{" "}
                              {s.department.studentCohortSize.toLocaleString()} students
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <ConcernStatusBadge status={s.status} compact />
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
                        <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                          ({s.currentPeriodReferrals}/{s.baselinePeriodReferrals})
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900 tabular-nums">
                        {s.latestWaitDays}d
                        <span className="ml-1.5 text-[11px] font-normal text-slate-500">
                          ({s.waitDaysDeltaVsInstitution >= 0 ? "+" : ""}
                          {s.waitDaysDeltaVsInstitution.toFixed(1)}d)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                        {s.latestCapacityPct}%
                      </td>
                      <td className="px-4 py-3.5 tabular-nums">
                        {s.activeInterventionCount > 0 ? (
                          <span className="font-medium text-[#032D42]">
                            {s.activeInterventionCount} active
                          </span>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                          Investigate
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default function DepartmentInsightsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading department insights…
        </div>
      }
    >
      <DepartmentInsightsContent />
    </Suspense>
  );
}
