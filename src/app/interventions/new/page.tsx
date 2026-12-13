"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FilePlus2,
  Sparkles,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { SUPPORT_TEAM_OWNERS } from "@/lib/constants";
import { validateInterventionInput, type ValidationErrors } from "@/lib/validation";
import { ConcernStatusBadge } from "@/components/ui/StatusBadge";
import type { InterventionPriority } from "@/types/wellbeing";

function NewInterventionFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialDeptParam = searchParams.get("departmentId") ?? "";

  const { activeRole, departmentSummaries, createIntervention } = useCommandCentre();

  const validDepartmentIds = useMemo(
    () => departmentSummaries.map((s) => s.department.id),
    [departmentSummaries],
  );

  const [pickedDepartmentId, setPickedDepartmentId] = useState<string | null>(null);
  const departmentId =
    pickedDepartmentId !== null
      ? pickedDepartmentId
      : validDepartmentIds.includes(initialDeptParam)
        ? initialDeptParam
        : "";
  const [title, setTitle] = useState("");
  const [concernSummary, setConcernSummary] = useState("");
  const [intendedAction, setIntendedAction] = useState("");
  const [ownerKey, setOwnerKey] = useState<string>("dean");
  const [customOwnerName, setCustomOwnerName] = useState("");
  const [customOwnerRole, setCustomOwnerRole] = useState("");
  const [priority, setPriority] = useState<InterventionPriority>("High");
  const [targetDate, setTargetDate] = useState("2026-12-28");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const selectedSummary = useMemo(
    () => departmentSummaries.find((s) => s.department.id === departmentId),
    [departmentSummaries, departmentId],
  );

  const resolvedOwner = useMemo(() => {
    if (ownerKey === "dean" && selectedSummary) {
      return {
        ownerName: selectedSummary.department.deanName,
        ownerRole: `Dean, ${selectedSummary.department.name}`,
      };
    }
    if (ownerKey === "custom") {
      return {
        ownerName: customOwnerName,
        ownerRole: customOwnerRole || "Assigned Action Owner",
      };
    }
    if (ownerKey.startsWith("team:")) {
      const teamName = ownerKey.slice(5);
      return {
        ownerName: teamName,
        ownerRole: "Institutional Support Team",
      };
    }
    return {
      ownerName: selectedSummary?.department.deanName ?? "",
      ownerRole: selectedSummary ? `Dean, ${selectedSummary.department.name}` : "",
    };
  }, [ownerKey, selectedSummary, customOwnerName, customOwnerRole]);

  const handlePrefillObservedSignals = () => {
    if (!selectedSummary) return;
    setTitle(
      `Targeted triage capacity & assessment check-in for ${selectedSummary.department.code}`,
    );
    setConcernSummary(
      `Observed +${selectedSummary.referralChangePct.toFixed(1)}% H2 referral growth and ${selectedSummary.latestWaitDays}-day average first-appointment wait (${selectedSummary.latestCapacityPct}% estimated capacity) requiring coordinated departmental review.`,
    );
    setIntendedAction(
      `Convene joint review with ${selectedSummary.department.deanName} and ${selectedSummary.department.supportLiaison} to allocate supplemental triage slots and align assessment signposting.`,
    );
    setPriority(
      selectedSummary.status === "priority_review" ? "High" : "Medium",
    );
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const input = {
      departmentId,
      title,
      concernSummary,
      intendedAction,
      ownerName: resolvedOwner.ownerName,
      ownerRole: resolvedOwner.ownerRole,
      priority,
      targetDate,
    };

    const result = validateInterventionInput(input, validDepartmentIds);
    setErrors(result.errors);
    if (!result.valid) return;

    const created = createIntervention(input);
    router.push(`/interventions?selected=${created.id}`);
  };

  if (activeRole === "vc") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
        <h1 className="text-lg font-semibold text-slate-900">
          Executive Role Scope
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          You are currently viewing the platform in the <span className="font-semibold">Vice-Chancellor</span> executive oversight perspective. Operational intervention creation is managed by the <span className="font-semibold">University Registrar</span> (or departmental Deans). Switch the role selector in the header to <span className="font-semibold">Registrar</span> to initiate a new intervention.
        </p>
        <div className="mt-4 flex gap-3">
          <Link
            href="/interventions"
            className="rounded-lg bg-[#0f2140] px-4 py-2 text-xs font-medium text-white hover:bg-[#173058]"
          >
            View Intervention Tracking
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Return to Overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/interventions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0f2140]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Intervention Tracking
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Create Institutional Intervention
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Convert departmental wellbeing signals into a coordinated action assigned to a Dean or support team.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8"
        >
          {submitAttempted && Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <div>
                <p className="font-semibold">
                  Please resolve the highlighted fields before saving:
                </p>
                <ul className="mt-1 list-disc pl-4">
                  {Object.values(errors).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Department */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="intervention-dept"
                className="block text-xs font-semibold text-slate-800"
              >
                Target Department <span className="text-rose-600">*</span>
              </label>
              {selectedSummary && (
                <button
                  type="button"
                  onClick={handlePrefillObservedSignals}
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Pre-fill from {selectedSummary.department.code} signals
                </button>
              )}
            </div>
            <select
              id="intervention-dept"
              value={departmentId}
              onChange={(e) => {
                setPickedDepartmentId(e.target.value);
                if (errors.departmentId) {
                  setErrors((prev) => ({ ...prev, departmentId: undefined }));
                }
              }}
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none ${
                errors.departmentId
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-600"
                  : "border-slate-300 bg-white focus:border-teal-600"
              }`}
            >
              <option value="">Select one of the 12 monitored departments…</option>
              {departmentSummaries.map((s) => (
                <option key={s.department.id} value={s.department.id}>
                  {s.department.name} ({s.department.code}) — {s.statusLabel} (+
                  {s.referralChangePct.toFixed(1)}%, {s.latestWaitDays}d wait)
                </option>
              ))}
            </select>
            {errors.departmentId && (
              <p className="mt-1 text-xs text-rose-700">{errors.departmentId}</p>
            )}
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="intervention-title"
              className="block text-xs font-semibold text-slate-800"
            >
              Intervention Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="intervention-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Supplemental embedded triage hours for Engineering Autumn project cohorts"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                errors.title
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-600"
                  : "border-slate-300 bg-white focus:border-teal-600"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-700">{errors.title}</p>
            )}
          </div>

          {/* Concern Being Addressed */}
          <div>
            <label
              htmlFor="intervention-concern"
              className="block text-xs font-semibold text-slate-800"
            >
              Observed Pattern / Concern Being Addressed{" "}
              <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="intervention-concern"
              rows={3}
              value={concernSummary}
              onChange={(e) => {
                setConcernSummary(e.target.value);
                if (errors.concernSummary) {
                  setErrors((prev) => ({ ...prev, concernSummary: undefined }));
                }
              }}
              placeholder="Describe the aggregated referral trend, waiting-time signal, or capacity bottleneck requiring human review…"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                errors.concernSummary
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-600"
                  : "border-slate-300 bg-white focus:border-teal-600"
              }`}
            />
            {errors.concernSummary && (
              <p className="mt-1 text-xs text-rose-700">{errors.concernSummary}</p>
            )}
          </div>

          {/* Intended Action */}
          <div>
            <label
              htmlFor="intervention-action"
              className="block text-xs font-semibold text-slate-800"
            >
              Intended Institutional Action <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="intervention-action"
              rows={3}
              value={intendedAction}
              onChange={(e) => {
                setIntendedAction(e.target.value);
                if (errors.intendedAction) {
                  setErrors((prev) => ({ ...prev, intendedAction: undefined }));
                }
              }}
              placeholder="Specify operational steps, triage coordination, or departmental review actions…"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                errors.intendedAction
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-600"
                  : "border-slate-300 bg-white focus:border-teal-600"
              }`}
            />
            {errors.intendedAction && (
              <p className="mt-1 text-xs text-rose-700">{errors.intendedAction}</p>
            )}
          </div>

          {/* Ownership, Priority, Target Date */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label
                htmlFor="intervention-owner"
                className="block text-xs font-semibold text-slate-800"
              >
                Assign Responsible Owner <span className="text-rose-600">*</span>
              </label>
              <select
                id="intervention-owner"
                value={ownerKey}
                onChange={(e) => {
                  setOwnerKey(e.target.value);
                  if (errors.ownerName) {
                    setErrors((prev) => ({ ...prev, ownerName: undefined }));
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="dean">
                  {selectedSummary
                    ? `${selectedSummary.department.deanName} (Dept Dean)`
                    : "Department Dean (Select dept first)"}
                </option>
                {SUPPORT_TEAM_OWNERS.map((team) => (
                  <option key={team} value={`team:${team}`}>
                    {team}
                  </option>
                ))}
                <option value="custom">Specify custom owner…</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="intervention-priority"
                className="block text-xs font-semibold text-slate-800"
              >
                Priority Level
              </label>
              <select
                id="intervention-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as InterventionPriority)
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Standard">Standard</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="intervention-target-date"
                className="block text-xs font-semibold text-slate-800"
              >
                Target Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="intervention-target-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  if (errors.targetDate) {
                    setErrors((prev) => ({ ...prev, targetDate: undefined }));
                  }
                }}
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-xs text-slate-900 focus:outline-none ${
                  errors.targetDate
                    ? "border-rose-400 bg-rose-50/40 focus:border-rose-600"
                    : "border-slate-300 bg-white focus:border-teal-600"
                }`}
              />
              {errors.targetDate && (
                <p className="mt-1 text-xs text-rose-700">{errors.targetDate}</p>
              )}
            </div>
          </div>

          {ownerKey === "custom" && (
            <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-owner-name"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Custom Owner Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="custom-owner-name"
                  type="text"
                  value={customOwnerName}
                  onChange={(e) => setCustomOwnerName(e.target.value)}
                  placeholder="e.g., Dr. Priya Nair"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-owner-role"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Owner Role / Team
                </label>
                <input
                  id="custom-owner-role"
                  type="text"
                  value={customOwnerRole}
                  onChange={(e) => setCustomOwnerRole(e.target.value)}
                  placeholder="e.g., Senior Pastoral Advisor"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {errors.ownerName && (
            <p className="text-xs text-rose-700">{errors.ownerName}</p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <Link
              href="/interventions"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f2140] px-5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#173058]"
            >
              <FilePlus2 className="h-4 w-4 text-teal-300" />
              Save &amp; Assign Intervention
            </button>
          </div>
        </form>

        {/* Department Evidence Context Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Selected Department Snapshot
            </h2>
            {selectedSummary ? (
              <div className="mt-3 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    {selectedSummary.department.name}
                  </span>
                  <ConcernStatusBadge status={selectedSummary.status} compact />
                </div>
                <p className="text-slate-600">
                  Dean: <span className="font-medium text-slate-800">{selectedSummary.department.deanName}</span>
                  <br />
                  Liaison: {selectedSummary.department.supportLiaison}
                </p>

                <dl className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
                    <dt className="text-[11px] text-slate-500">H2 Referral Rise</dt>
                    <dd className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                      +{selectedSummary.referralChangePct.toFixed(1)}%
                    </dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
                    <dt className="text-[11px] text-slate-500">Avg Wait (Dec)</dt>
                    <dd className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                      {selectedSummary.latestWaitDays} days
                    </dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
                    <dt className="text-[11px] text-slate-500">Capacity Util.</dt>
                    <dd className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                      {selectedSummary.latestCapacityPct}%
                    </dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
                    <dt className="text-[11px] text-slate-500">Active Actions</dt>
                    <dd className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
                      {selectedSummary.activeInterventionCount}
                    </dd>
                  </div>
                </dl>

                <Link
                  href={`/departments/${selectedSummary.department.id}`}
                  className="inline-block font-medium text-teal-700 hover:underline"
                >
                  Open full investigation view →
                </Link>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Choose a department on the left to preview its referral trend, first-appointment waiting time, and assigned Dean.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-teal-700" />
              Responsible Governance Check
            </div>
            <p className="mt-2 leading-relaxed">
              Interventions coordinate institutional support resources (triage capacity, drop-in hours, tutor signposting). Never include individual student identifiers or clinical details in concern descriptions.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function NewInterventionPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading intervention creation form…
        </div>
      }
    >
      <NewInterventionFormContent />
    </Suspense>
  );
}
