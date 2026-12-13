"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Edit3,
  FilePlus2,
  History,
  MessageSquarePlus,
  Search,
  UserCog,
  X,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { SUPPORT_TEAM_OWNERS } from "@/lib/constants";
import { estimateInterventionImpact, isInterventionOverdue } from "@/lib/analytics";
import { validateProgressNote } from "@/lib/validation";
import {
  InterventionStatusBadge,
  PriorityBadge,
} from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { InterventionPriority, InterventionStatus } from "@/types/wellbeing";

type FilterStatus = "all" | "active" | "overdue" | InterventionStatus;

const STATUS_OPTIONS: InterventionStatus[] = [
  "Pending",
  "In Progress",
  "Under Review",
  "Completed",
];

function InterventionTrackingContent() {
  const searchParams = useSearchParams();
  const selectedParam = searchParams.get("selected");

  const {
    activeRole,
    activeDeanDepartmentId,
    interventions,
    departmentSummaries,
    institutionalSummary,
    updateInterventionStatus,
    addInterventionNote,
    reassignInterventionOwner,
    escalateIntervention,
    updateInterventionDetails,
    openCreateModal,
  } = useCommandCentre();

  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [deanFilterOverride, setDeanFilterOverride] = useState<boolean | null>(
    null,
  );
  const [drawerInterventionId, setDrawerInterventionId] = useState<
    string | null
  >(
    selectedParam && interventions.some((i) => i.id === selectedParam)
      ? selectedParam
      : null,
  );

  // Drawer action state
  const [noteInput, setNoteInput] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"notes" | "history">("notes");
  const [isReassigning, setIsReassigning] = useState(false);
  const [reassignChoice, setReassignChoice] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editPriority, setEditPriority] =
    useState<InterventionPriority>("High");

  const deanOnlyFilter =
    activeRole === "dean" && (deanFilterOverride ?? true);

  const filteredInterventions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return interventions.filter((inv) => {
      const overdue = isInterventionOverdue(inv);
      if (statusFilter === "active" && inv.status === "Completed") return false;
      if (statusFilter === "overdue" && !overdue) return false;
      if (
        statusFilter !== "all" &&
        statusFilter !== "active" &&
        statusFilter !== "overdue" &&
        inv.status !== statusFilter
      ) {
        return false;
      }

      if (deanOnlyFilter && activeRole === "dean") {
        if (inv.departmentId !== activeDeanDepartmentId) return false;
      } else if (
        departmentFilter !== "all" &&
        inv.departmentId !== departmentFilter
      ) {
        return false;
      }

      if (q) {
        const dept = departmentSummaries.find(
          (d) => d.department.id === inv.departmentId,
        );
        const hay =
          `${inv.id} ${inv.title} ${inv.ownerName} ${inv.concernSummary} ${dept?.department.name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    interventions,
    statusFilter,
    departmentFilter,
    searchQuery,
    deanOnlyFilter,
    activeRole,
    activeDeanDepartmentId,
    departmentSummaries,
  ]);

  const drawerIntervention = useMemo(
    () => interventions.find((i) => i.id === drawerInterventionId) ?? null,
    [interventions, drawerInterventionId],
  );

  const drawerDepartment = useMemo(() => {
    if (!drawerIntervention) return null;
    return (
      departmentSummaries.find(
        (d) => d.department.id === drawerIntervention.departmentId,
      ) ?? null
    );
  }, [drawerIntervention, departmentSummaries]);

  const openDrawer = (id: string) => {
    setDrawerInterventionId(id);
    setNoteError(null);
    setIsReassigning(false);
    setIsEditing(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerIntervention) return;
    const err = validateProgressNote(noteInput);
    if (err) {
      setNoteError(err);
      return;
    }
    addInterventionNote(drawerIntervention.id, noteInput);
    setNoteInput("");
    setNoteError(null);
  };

  const startEditing = () => {
    if (!drawerIntervention) return;
    setEditTitle(drawerIntervention.title);
    setEditTargetDate(drawerIntervention.targetDate);
    setEditPriority(drawerIntervention.priority);
    setIsEditing(true);
  };

  const saveEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerIntervention || editTitle.trim().length < 6 || !editTargetDate)
      return;
    updateInterventionDetails(drawerIntervention.id, {
      title: editTitle.trim(),
      targetDate: editTargetDate,
      priority: editPriority,
    });
    setIsEditing(false);
  };

  const startReassign = () => {
    if (!drawerIntervention) return;
    setReassignChoice(drawerIntervention.ownerName);
    setIsReassigning(true);
  };

  const saveReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerIntervention || !reassignChoice) return;
    const deptDean = drawerDepartment?.department.deanName;
    const role =
      reassignChoice === deptDean
        ? `Dean, ${drawerDepartment?.department.name}`
        : "Institutional Support Team";
    reassignInterventionOwner(drawerIntervention.id, reassignChoice, role);
    setIsReassigning(false);
  };

  const resetAllFilters = () => {
    setStatusFilter("all");
    setDepartmentFilter("all");
    setSearchQuery("");
    setDeanFilterOverride(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Intervention Tracking
          </h1>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            Monitor assigned departmental actions, update status inline, or click any row for full history.
          </p>
        </div>

        {activeRole !== "vc" && (
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#032D42] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#063c57]"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[#84E774]" />
            New Intervention
          </button>
        )}
      </div>

      {/* 4 Clean Summary Filter Cards */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`rounded-2xl border p-4 text-left transition ${
            statusFilter === "all"
              ? "border-[#032D42] bg-[#032D42] text-white shadow-xs"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase opacity-75">
            Total Tracked
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">
            {interventions.length}
          </p>
          <p className="mt-0.5 text-[11px] opacity-75">All recorded actions</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Pending")}
          className={`rounded-2xl border p-4 text-left transition ${
            statusFilter === "Pending"
              ? "border-[#032D42] bg-[#032D42] text-white shadow-xs"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase opacity-75">
            Pending / Open
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">
            {institutionalSummary.pendingInterventionsCount}
          </p>
          <p className="mt-0.5 text-[11px] opacity-75">Awaiting kickoff</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("In Progress")}
          className={`rounded-2xl border p-4 text-left transition ${
            statusFilter === "In Progress"
              ? "border-[#032D42] bg-[#032D42] text-white shadow-xs"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase opacity-75">
            In Progress / Review
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">
            {institutionalSummary.inProgressInterventionsCount}
          </p>
          <p className="mt-0.5 text-[11px] opacity-75">Active responses</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Completed")}
          className={`rounded-2xl border p-4 text-left transition ${
            statusFilter === "Completed"
              ? "border-teal-700 bg-teal-700 text-white shadow-xs"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase opacity-75">
            Completed
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">
            {institutionalSummary.completedInterventionsCount}
          </p>
          <p className="mt-0.5 text-[11px] opacity-75">Closed actions</p>
        </button>
      </section>

      {/* Main Full-Width Table Container */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              All Interventions ({filteredInterventions.length})
            </h2>
            {institutionalSummary.overdueInterventionsCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  setStatusFilter(
                    statusFilter === "overdue" ? "all" : "overdue",
                  )
                }
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  statusFilter === "overdue"
                    ? "border-rose-700 bg-rose-700 text-white"
                    : "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                }`}
              >
                <AlertTriangle className="h-3 w-3" />
                {institutionalSummary.overdueInterventionsCount} Overdue
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search actions or owners…"
                aria-label="Search interventions"
                className="w-44 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none sm:w-52"
              />
            </div>

            <select
              aria-label="Filter by department"
              value={departmentFilter}
              disabled={deanOnlyFilter && activeRole === "dean"}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 disabled:bg-slate-100 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Departments</option>
              {departmentSummaries.map((s) => (
                <option key={s.department.id} value={s.department.id}>
                  {s.department.code} — {s.department.name}
                </option>
              ))}
            </select>

            {activeRole === "dean" && (
              <button
                type="button"
                onClick={() => setDeanFilterOverride(!deanOnlyFilter)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                  deanOnlyFilter
                    ? "border-teal-700 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                My Dept
              </button>
            )}

            {(statusFilter !== "all" ||
              departmentFilter !== "all" ||
              searchQuery) && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {filteredInterventions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No interventions match the selected filters"
              description="Reset filters or create a new coordinated action."
              actionLabel="Show all interventions"
              onAction={resetAllFilters}
              icon={<ClipboardCheck className="h-5 w-5" />}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Target Date</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInterventions.map((inv) => {
                  const dept = departmentSummaries.find(
                    (d) => d.department.id === inv.departmentId,
                  );
                  const overdue = isInterventionOverdue(inv);
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => openDrawer(inv.id)}
                      className="cursor-pointer transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {inv.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {inv.id} • Updated {inv.updatedAt}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {dept?.department.name ?? inv.departmentId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">
                          {inv.ownerName}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {inv.ownerRole}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 tabular-nums">
                        <span
                          className={
                            overdue
                              ? "font-semibold text-rose-700"
                              : "text-slate-600"
                          }
                        >
                          {inv.targetDate}
                        </span>
                        {overdue && (
                          <span className="ml-1.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                            Overdue
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={inv.priority} />
                      </td>
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {activeRole !== "vc" ? (
                          <select
                            aria-label={`Status for ${inv.id}`}
                            value={inv.status}
                            onChange={(e) =>
                              updateInterventionStatus(
                                inv.id,
                                e.target.value as InterventionStatus,
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <InterventionStatusBadge
                            status={inv.status}
                            overdue={overdue}
                          />
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDrawer(inv.id);
                          }}
                          aria-label={`Inspect ${inv.id}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Fast Slide-Over Detail Drawer */}
      {drawerIntervention && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
        >
          <div
            className="flex-1"
            onClick={() => setDrawerInterventionId(null)}
          />
          <aside className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                    {drawerIntervention.id}
                  </span>
                  {drawerIntervention.workflowRef && (
                    <span className="rounded bg-[#032D42]/8 px-2 py-0.5 font-mono text-[11px] font-medium text-[#032D42]">
                      {drawerIntervention.workflowRef}
                    </span>
                  )}
                  <PriorityBadge priority={drawerIntervention.priority} />
                  <InterventionStatusBadge
                    status={drawerIntervention.status}
                    overdue={isInterventionOverdue(drawerIntervention)}
                  />
                </div>
                {!isEditing ? (
                  <h2
                    id="drawer-title"
                    className="mt-2 text-lg font-semibold text-slate-900"
                  >
                    {drawerIntervention.title}
                  </h2>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5">
                {activeRole === "registrar" && !isEditing && (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerInterventionId(null)}
                  aria-label="Close drawer"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex-1 space-y-5">
              {isEditing && (
                <form
                  onSubmit={saveEdits}
                  className="space-y-3 rounded-xl bg-slate-50 p-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Title
                    </label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Priority
                      </label>
                      <select
                        value={editPriority}
                        onChange={(e) =>
                          setEditPriority(e.target.value as InterventionPriority)
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Standard">Standard</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Target Date
                      </label>
                      <input
                        type="date"
                        value={editTargetDate}
                        onChange={(e) => setEditTargetDate(e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        required
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-[#032D42] px-3 py-1 text-xs font-medium text-white"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                {drawerDepartment && (
                  <span>
                    Department:{" "}
                    <Link
                      href={`/departments/${drawerDepartment.department.id}`}
                      onClick={() => setDrawerInterventionId(null)}
                      className="font-semibold text-teal-700 hover:underline"
                    >
                      {drawerDepartment.department.name}
                    </Link>
                  </span>
                )}
                <span>Target: {drawerIntervention.targetDate}</span>
              </div>

              {isInterventionOverdue(drawerIntervention) && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-950">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-700" />
                    <span>
                      Target date passed ({drawerIntervention.targetDate}). Follow up with{" "}
                      <span className="font-semibold">{drawerIntervention.ownerName}</span>.
                    </span>
                  </div>
                  {activeRole !== "vc" && (
                    <button
                      type="button"
                      onClick={() => escalateIntervention(drawerIntervention.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-800"
                    >
                      <BellRing className="h-3.5 w-3.5" />
                      Send SLA Reminder
                    </button>
                  )}
                </div>
              )}

              {drawerDepartment &&
                typeof drawerIntervention.estimatedMonthlySlots === "number" &&
                drawerIntervention.estimatedMonthlySlots > 0 && (() => {
                  const est = estimateInterventionImpact(
                    drawerDepartment.latestMonthReferrals,
                    drawerDepartment.latestWaitDays,
                    drawerIntervention.estimatedMonthlySlots,
                  );
                  return (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-teal-200/80 bg-teal-50/60 px-3.5 py-2.5 text-xs text-teal-950">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-teal-700" />
                        Capacity Lever: +{est.addedMonthlySlots} slots/mo
                      </span>
                      <span className="font-semibold tabular-nums">
                        Est. wait relief: {est.currentWaitDays}d → ~{est.projectedWaitDays}d
                      </span>
                    </div>
                  );
                })()}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
                  <p className="font-semibold text-slate-900">
                    Concern Addressed
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {drawerIntervention.concernSummary}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
                  <p className="font-semibold text-slate-900">
                    Intended Action
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {drawerIntervention.intendedAction}
                  </p>
                </div>
              </div>

              {/* Owner + Reassign */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs">
                <div>
                  <span className="text-slate-500">Assigned Owner</span>
                  <p className="font-semibold text-slate-900">
                    {drawerIntervention.ownerName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {drawerIntervention.ownerRole}
                  </p>
                </div>

                {activeRole === "registrar" && !isReassigning && (
                  <button
                    type="button"
                    onClick={startReassign}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <UserCog className="h-3.5 w-3.5" />
                    Reassign
                  </button>
                )}

                {isReassigning && (
                  <form
                    onSubmit={saveReassign}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <select
                      aria-label="Select new owner"
                      value={reassignChoice}
                      onChange={(e) => setReassignChoice(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {drawerDepartment && (
                        <option value={drawerDepartment.department.deanName}>
                          {drawerDepartment.department.deanName} (Dept Dean)
                        </option>
                      )}
                      {SUPPORT_TEAM_OWNERS.map((team) => (
                        <option key={team} value={team}>
                          {team}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#032D42] px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsReassigning(false)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-600"
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>

              {/* Quick Status Transition */}
              {activeRole !== "vc" && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={drawerIntervention.status === opt}
                        onClick={() =>
                          updateInterventionStatus(drawerIntervention.id, opt)
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                          drawerIntervention.status === opt
                            ? "border-[#032D42] bg-[#032D42] text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {drawerIntervention.status !== "Completed" && (
                    <button
                      type="button"
                      onClick={() =>
                        updateInterventionStatus(
                          drawerIntervention.id,
                          "Completed",
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Complete
                    </button>
                  )}
                </div>
              )}

              {/* Post Progress Note */}
              <form onSubmit={handleAddNote} className="space-y-2">
                <label
                  htmlFor="drawer-note-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-teal-700" />
                  Add Progress Note
                </label>
                <div className="flex gap-2">
                  <input
                    id="drawer-note-input"
                    type="text"
                    value={noteInput}
                    onChange={(e) => {
                      setNoteInput(e.target.value);
                      if (noteError) setNoteError(null);
                    }}
                    placeholder="Record update or milestone…"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#032D42] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#063c57]"
                  >
                    Post
                  </button>
                </div>
                {noteError && (
                  <p className="text-xs text-rose-700">{noteError}</p>
                )}
              </form>

              {/* Notes & History */}
              <div>
                <div className="flex border-b border-slate-200 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setActiveTab("notes")}
                    className={`border-b-2 px-3 py-2 ${
                      activeTab === "notes"
                        ? "border-[#032D42] text-[#032D42]"
                        : "border-transparent text-slate-500"
                    }`}
                  >
                    Progress Notes ({drawerIntervention.progressNotes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("history")}
                    className={`inline-flex items-center gap-1 border-b-2 px-3 py-2 ${
                      activeTab === "history"
                        ? "border-[#032D42] text-[#032D42]"
                        : "border-transparent text-slate-500"
                    }`}
                  >
                    <History className="h-3.5 w-3.5" />
                    Audit History ({drawerIntervention.history.length})
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {activeTab === "notes"
                    ? [...drawerIntervention.progressNotes]
                        .reverse()
                        .map((note) => (
                          <div
                            key={note.id}
                            className="rounded-xl bg-slate-50 p-3 text-xs"
                          >
                            <div className="flex justify-between gap-2">
                              <span className="font-semibold text-slate-900">
                                {note.authorName}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {note.createdAt}
                              </span>
                            </div>
                            <p className="mt-1 leading-relaxed text-slate-700">
                              {note.content}
                            </p>
                          </div>
                        ))
                    : [...drawerIntervention.history]
                        .reverse()
                        .map((entry) => (
                          <div
                            key={entry.id}
                            className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-slate-900">
                                {entry.action}
                              </p>
                              <p className="text-slate-600">{entry.details}</p>
                              <p className="text-[11px] text-slate-400">
                                {entry.actor}
                              </p>
                            </div>
                            <span className="shrink-0 text-[11px] text-slate-400">
                              {entry.timestamp}
                            </span>
                          </div>
                        ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function InterventionTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading interventions…
        </div>
      }
    >
      <InterventionTrackingContent />
    </Suspense>
  );
}
