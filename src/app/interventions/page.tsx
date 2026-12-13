"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  FilePlus2,
  History,
  MessageSquarePlus,
  Search,
  UserCog,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { SUPPORT_TEAM_OWNERS } from "@/lib/constants";
import { isInterventionOverdue } from "@/lib/analytics";
import { validateProgressNote } from "@/lib/validation";
import {
  InterventionStatusBadge,
  PriorityBadge,
} from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { InterventionPriority, InterventionStatus } from "@/types/wellbeing";

type FilterStatus =
  | "all"
  | "active"
  | "overdue"
  | InterventionStatus;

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
    updateInterventionDetails,
  } = useCommandCentre();

  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [deanFilterOverride, setDeanFilterOverride] = useState<boolean | null>(null);
  const [manualSelectedId, setManualSelectedId] = useState<string | null>(null);

  const deanOnlyFilter = activeRole === "dean" && (deanFilterOverride ?? true);
  const selectedId =
    manualSelectedId ??
    (selectedParam && interventions.some((i) => i.id === selectedParam)
      ? selectedParam
      : interventions[0]?.id ?? "");

  // Action states inside detail panel
  const [noteInput, setNoteInput] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState("");
  const [activeTab, setActiveTab] = useState<"notes" | "history">("notes");

  const [isReassigning, setIsReassigning] = useState(false);
  const [reassignChoice, setReassignChoice] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editPriority, setEditPriority] = useState<InterventionPriority>("High");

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
        const hay = `${inv.id} ${inv.title} ${inv.ownerName} ${inv.concernSummary} ${dept?.department.name ?? ""}`.toLowerCase();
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

  const selectedIntervention = useMemo(() => {
    return (
      filteredInterventions.find((i) => i.id === selectedId) ??
      filteredInterventions[0] ??
      null
    );
  }, [filteredInterventions, selectedId]);

  const selectedDepartment = useMemo(() => {
    if (!selectedIntervention) return null;
    return (
      departmentSummaries.find(
        (d) => d.department.id === selectedIntervention.departmentId,
      ) ?? null
    );
  }, [selectedIntervention, departmentSummaries]);

  const handleSelectIntervention = (id: string) => {
    setManualSelectedId(id);
    setNoteError(null);
    setIsReassigning(false);
    setIsEditing(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIntervention) return;
    const err = validateProgressNote(noteInput);
    if (err) {
      setNoteError(err);
      return;
    }
    addInterventionNote(selectedIntervention.id, noteInput);
    setNoteInput("");
    setNoteError(null);
  };

  const handleStatusChange = (newStatus: InterventionStatus) => {
    if (!selectedIntervention || selectedIntervention.status === newStatus) return;
    updateInterventionStatus(selectedIntervention.id, newStatus, statusNote);
    setStatusNote("");
  };

  const startEditing = () => {
    if (!selectedIntervention) return;
    setEditTitle(selectedIntervention.title);
    setEditTargetDate(selectedIntervention.targetDate);
    setEditPriority(selectedIntervention.priority);
    setIsEditing(true);
  };

  const saveEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIntervention || editTitle.trim().length < 6 || !editTargetDate) return;
    updateInterventionDetails(selectedIntervention.id, {
      title: editTitle.trim(),
      targetDate: editTargetDate,
      priority: editPriority,
    });
    setIsEditing(false);
  };

  const startReassign = () => {
    if (!selectedIntervention) return;
    setReassignChoice(selectedIntervention.ownerName);
    setIsReassigning(true);
  };

  const saveReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIntervention || !reassignChoice) return;
    const deptDean = selectedDepartment?.department.deanName;
    const role =
      reassignChoice === deptDean
        ? `Dean, ${selectedDepartment?.department.name}`
        : "Institutional Support Team";
    reassignInterventionOwner(selectedIntervention.id, reassignChoice, role);
    setIsReassigning(false);
  };

  const resetAllFilters = () => {
    setStatusFilter("all");
    setDepartmentFilter("all");
    setSearchQuery("");
    setDeanFilterOverride(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Intervention Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor coordinated actions across departments, update status, reassign ownership, and record progress notes.
          </p>
        </div>

        {activeRole !== "vc" && (
          <Link
            href="/interventions/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f2140] px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#173058]"
          >
            <FilePlus2 className="h-4 w-4 text-teal-300" />
            New Intervention
          </Link>
        )}
      </div>

      {/* Live Status Summary Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => setStatusFilter("active")}
          className={`rounded-xl border p-3.5 text-left transition ${
            statusFilter === "active"
              ? "border-[#0f2140] bg-[#0f2140] text-white"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-medium opacity-80">Active</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {institutionalSummary.activeInterventionsCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Pending")}
          className={`rounded-xl border p-3.5 text-left transition ${
            statusFilter === "Pending"
              ? "border-[#0f2140] bg-[#0f2140] text-white"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-medium opacity-80">Pending</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {institutionalSummary.pendingInterventionsCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("In Progress")}
          className={`rounded-xl border p-3.5 text-left transition ${
            statusFilter === "In Progress"
              ? "border-[#0f2140] bg-[#0f2140] text-white"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-medium opacity-80">In Progress / Review</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {institutionalSummary.inProgressInterventionsCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Completed")}
          className={`rounded-xl border p-3.5 text-left transition ${
            statusFilter === "Completed"
              ? "border-teal-700 bg-teal-700 text-white"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <p className="text-[11px] font-medium opacity-80">Completed</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {institutionalSummary.completedInterventionsCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("overdue")}
          className={`rounded-xl border p-3.5 text-left transition ${
            statusFilter === "overdue"
              ? "border-rose-700 bg-rose-700 text-white"
              : "border-rose-200 bg-rose-50/70 text-rose-900 hover:border-rose-300"
          }`}
        >
          <p className="text-[11px] font-medium opacity-80">Overdue</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {institutionalSummary.overdueInterventionsCount}
          </p>
        </button>
      </section>

      {/* Filter Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, title, owner, or department…"
              aria-label="Search interventions"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Statuses ({interventions.length})</option>
              <option value="active">Active Only</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Under Review</option>
              <option value="Completed">Completed</option>
              <option value="overdue">Overdue Only</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              disabled={deanOnlyFilter && activeRole === "dean"}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 disabled:bg-slate-100 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Departments</option>
              {departmentSummaries.map((s) => (
                <option key={s.department.id} value={s.department.id}>
                  {s.department.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 md:col-span-2">
            {activeRole === "dean" && (
              <button
                type="button"
                onClick={() => setDeanFilterOverride(!deanOnlyFilter)}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                  deanOnlyFilter
                    ? "border-teal-700 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                My Dept
              </button>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Master-Detail Tracking Workspace */}
      {filteredInterventions.length === 0 ? (
        <EmptyState
          title="No interventions match the selected filters"
          description="Try clearing the status or department filter, or create a new coordinated intervention."
          actionLabel="Show all interventions"
          onAction={resetAllFilters}
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Intervention List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filteredInterventions.map((inv) => {
              const dept = departmentSummaries.find(
                (d) => d.department.id === inv.departmentId,
              );
              const overdue = isInterventionOverdue(inv);
              const isSelected = selectedIntervention?.id === inv.id;

              return (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => handleSelectIntervention(inv.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[#0f2140] bg-white ring-2 ring-[#0f2140]/15"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {inv.id} • {dept?.department.code ?? inv.departmentId}
                    </span>
                    <InterventionStatusBadge status={inv.status} overdue={overdue} />
                  </div>

                  <h2 className="mt-1.5 text-sm font-semibold text-slate-900">
                    {inv.title}
                  </h2>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Owner: {inv.ownerName}</span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        overdue ? "font-semibold text-rose-700" : ""
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      Target: {inv.targetDate}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Intervention Detail & Actions */}
          {selectedIntervention && (
            <section
              aria-label="Intervention Details"
              className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
            >
              {/* Top Title + Badges */}
              <div className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                      {selectedIntervention.id}
                    </span>
                    <PriorityBadge priority={selectedIntervention.priority} />
                    <InterventionStatusBadge
                      status={selectedIntervention.status}
                      overdue={isInterventionOverdue(selectedIntervention)}
                    />
                  </div>

                  {activeRole === "registrar" && !isEditing && (
                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={saveEdits} className="mt-3 space-y-3 rounded-lg bg-slate-50 p-3.5">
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
                        className="rounded-md bg-[#0f2140] px-3 py-1 text-xs font-medium text-white"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : (
                  <h2 className="mt-2.5 text-lg font-semibold text-slate-900">
                    {selectedIntervention.title}
                  </h2>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  {selectedDepartment && (
                    <span>
                      Department:{" "}
                      <Link
                        href={`/departments/${selectedDepartment.department.id}`}
                        className="font-semibold text-teal-700 hover:underline"
                      >
                        {selectedDepartment.department.name}
                      </Link>
                    </span>
                  )}
                  <span>Created: {selectedIntervention.createdAt}</span>
                  <span>Target: {selectedIntervention.targetDate}</span>
                </div>

                {isInterventionOverdue(selectedIntervention) && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-700" />
                    <span>
                      Target date ({selectedIntervention.targetDate}) has passed relative to the Dec 12, 2026 review cycle. Follow up with {selectedIntervention.ownerName}.
                    </span>
                  </div>
                )}
              </div>

              {/* Concern & Intended Action */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3.5 text-xs">
                  <p className="font-semibold text-slate-900">Concern Addressed</p>
                  <p className="mt-1.5 leading-relaxed text-slate-700">
                    {selectedIntervention.concernSummary}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3.5 text-xs">
                  <p className="font-semibold text-slate-900">Intended Action</p>
                  <p className="mt-1.5 leading-relaxed text-slate-700">
                    {selectedIntervention.intendedAction}
                  </p>
                </div>
              </div>

              {/* Ownership Block */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5 text-xs">
                <div>
                  <span className="text-slate-500">Assigned Owner</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {selectedIntervention.ownerName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {selectedIntervention.ownerRole}
                  </p>
                </div>

                {activeRole === "registrar" && !isReassigning && (
                  <button
                    type="button"
                    onClick={startReassign}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <UserCog className="h-3.5 w-3.5" />
                    Reassign Owner
                  </button>
                )}

                {isReassigning && (
                  <form onSubmit={saveReassign} className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Select new owner"
                      value={reassignChoice}
                      onChange={(e) => setReassignChoice(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {selectedDepartment && (
                        <option value={selectedDepartment.department.deanName}>
                          {selectedDepartment.department.deanName} (Dept Dean)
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
                      className="rounded-lg bg-[#0f2140] px-3 py-1.5 text-xs font-medium text-white"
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

              {/* Status Update Controls */}
              {activeRole !== "vc" && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold tracking-wide text-slate-800 uppercase">
                      Update Progress &amp; Status
                    </h3>
                    {selectedIntervention.status !== "Completed" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange("Completed")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-teal-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}
                  </div>

                  <div className="mt-3">
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Optional note when changing status (e.g., 'Confirmed extra triage hours with Dean')…"
                      aria-label="Optional status transition note"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map((statusOpt) => {
                      const isCurrent = selectedIntervention.status === statusOpt;
                      return (
                        <button
                          key={statusOpt}
                          type="button"
                          disabled={isCurrent}
                          onClick={() => handleStatusChange(statusOpt)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            isCurrent
                              ? "border-[#0f2140] bg-[#0f2140] text-white"
                              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {statusOpt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add Standalone Progress Note */}
              <form onSubmit={handleAddNote} className="space-y-2">
                <label
                  htmlFor="progress-note-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-teal-700" />
                  Add Progress Note
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="progress-note-input"
                    type="text"
                    value={noteInput}
                    onChange={(e) => {
                      setNoteInput(e.target.value);
                      if (noteError) setNoteError(null);
                    }}
                    placeholder="Record departmental update, milestone completion, or review note…"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0f2140] px-4 py-2 text-xs font-medium text-white hover:bg-[#173058]"
                  >
                    Post Note
                  </button>
                </div>
                {noteError && (
                  <p className="text-xs text-rose-700">{noteError}</p>
                )}
              </form>

              {/* Progress Notes & Audit History Tabs */}
              <div>
                <div className="flex border-b border-slate-200 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setActiveTab("notes")}
                    className={`border-b-2 px-4 py-2 ${
                      activeTab === "notes"
                        ? "border-[#0f2140] text-[#0f2140]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Progress Notes ({selectedIntervention.progressNotes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("history")}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2 ${
                      activeTab === "history"
                        ? "border-[#0f2140] text-[#0f2140]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <History className="h-3.5 w-3.5" />
                    Audit History ({selectedIntervention.history.length})
                  </button>
                </div>

                {activeTab === "notes" ? (
                  <div className="mt-3 space-y-2.5">
                    {[...selectedIntervention.progressNotes]
                      .reverse()
                      .map((note) => (
                        <div
                          key={note.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {note.authorName}{" "}
                              <span className="font-normal text-slate-500">
                                ({note.authorRole})
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {note.createdAt}
                            </span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-slate-700">
                            {note.content}
                          </p>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    {[...selectedIntervention.history]
                      .reverse()
                      .map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {entry.action}
                            </p>
                            <p className="mt-0.5 text-slate-600">{entry.details}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {entry.actor}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] text-slate-500">
                            {entry.timestamp}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function InterventionTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading intervention tracking workspace…
        </div>
      }
    >
      <InterventionTrackingContent />
    </Suspense>
  );
}
