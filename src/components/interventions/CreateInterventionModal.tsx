"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock, FilePlus2, Sparkles, X } from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { CAPACITY_LEVER_PRESETS, SUPPORT_TEAM_OWNERS } from "@/lib/constants";
import { estimateInterventionImpact } from "@/lib/analytics";
import { validateInterventionInput, type ValidationErrors } from "@/lib/validation";
import { ConcernStatusBadge } from "@/components/ui/StatusBadge";
import type { InterventionPriority } from "@/types/wellbeing";

function ModalFormBody({
  initialDepartmentId,
  onClose,
}: {
  initialDepartmentId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { departmentSummaries, createIntervention } = useCommandCentre();

  const validDepartmentIds = useMemo(
    () => departmentSummaries.map((s) => s.department.id),
    [departmentSummaries],
  );

  const [departmentId, setDepartmentId] = useState<string>(
    validDepartmentIds.includes(initialDepartmentId) ? initialDepartmentId : "",
  );
  const [title, setTitle] = useState("");
  const [concernSummary, setConcernSummary] = useState("");
  const [intendedAction, setIntendedAction] = useState("");
  const [ownerKey, setOwnerKey] = useState<string>("dean");
  const [customOwnerName, setCustomOwnerName] = useState("");
  const [customOwnerRole, setCustomOwnerRole] = useState("");
  const [priority, setPriority] = useState<InterventionPriority>("High");
  const [targetDate, setTargetDate] = useState("2026-12-28");
  const [addedMonthlySlots, setAddedMonthlySlots] = useState<number>(16);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const selectedSummary = useMemo(
    () => departmentSummaries.find((s) => s.department.id === departmentId),
    [departmentSummaries, departmentId],
  );

  const impactEstimate = useMemo(() => {
    if (!selectedSummary) return null;
    return estimateInterventionImpact(
      selectedSummary.latestMonthReferrals,
      selectedSummary.latestWaitDays,
      addedMonthlySlots,
    );
  }, [selectedSummary, addedMonthlySlots]);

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
      return {
        ownerName: ownerKey.slice(5),
        ownerRole: "Institutional Support Team",
      };
    }
    return {
      ownerName: selectedSummary?.department.deanName ?? "",
      ownerRole: selectedSummary ? `Dean, ${selectedSummary.department.name}` : "",
    };
  }, [ownerKey, selectedSummary, customOwnerName, customOwnerRole]);

  const handlePrefill = () => {
    if (!selectedSummary) return;
    setTitle(
      `Supplemental triage capacity & cohort check-in (${selectedSummary.department.code})`,
    );
    setConcernSummary(
      `H2 referral activity rose +${selectedSummary.referralChangePct.toFixed(1)}% with ${selectedSummary.latestWaitDays}-day average first-appointment wait (${selectedSummary.latestCapacityPct}% capacity).`,
    );
    setIntendedAction(
      `Coordinate joint triage review with ${selectedSummary.department.deanName} and ${selectedSummary.department.supportLiaison} to add drop-in capacity.`,
    );
    setPriority(selectedSummary.status === "priority_review" ? "High" : "Medium");
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = {
      departmentId,
      title,
      concernSummary,
      intendedAction,
      ownerName: resolvedOwner.ownerName,
      ownerRole: resolvedOwner.ownerRole,
      priority,
      targetDate,
      estimatedMonthlySlots: addedMonthlySlots,
    };
    const result = validateInterventionInput(input, validDepartmentIds);
    setErrors(result.errors);
    if (!result.valid) return;

    const created = createIntervention(input);
    onClose();
    router.push(`/interventions?selected=${created.id}`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
          <span>Please complete all highlighted fields below.</span>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="modal-dept"
            className="text-xs font-semibold text-slate-800"
          >
            Department <span className="text-rose-600">*</span>
          </label>
          {selectedSummary && (
            <button
              type="button"
              onClick={handlePrefill}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pre-fill from {selectedSummary.department.code} signals
            </button>
          )}
        </div>
        <select
          id="modal-dept"
          value={departmentId}
          onChange={(e) => {
            setDepartmentId(e.target.value);
            if (errors.departmentId) setErrors((p) => ({ ...p, departmentId: undefined }));
          }}
          className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none ${
            errors.departmentId
              ? "border-rose-400 bg-rose-50/40"
              : "border-slate-300 bg-white focus:border-teal-600"
          }`}
        >
          <option value="">Select department…</option>
          {departmentSummaries.map((s) => (
            <option key={s.department.id} value={s.department.id}>
              {s.department.name} ({s.department.code}) • +{s.referralChangePct.toFixed(1)}%, {s.latestWaitDays}d wait
            </option>
          ))}
        </select>
        {selectedSummary && (
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <ConcernStatusBadge status={selectedSummary.status} compact />
            <span>Dean: {selectedSummary.department.deanName}</span>
            <span>•</span>
            <span>+{selectedSummary.referralChangePct.toFixed(1)}% H2</span>
            <span>•</span>
            <span>{selectedSummary.latestWaitDays}d wait</span>
          </div>
        )}
        {errors.departmentId && (
          <p className="mt-1 text-xs text-rose-700">{errors.departmentId}</p>
        )}
      </div>

      <div>
        <label htmlFor="modal-title" className="text-xs font-semibold text-slate-800">
          Intervention Title <span className="text-rose-600">*</span>
        </label>
        <input
          id="modal-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
          }}
          placeholder="e.g., Supplemental embedded triage hours for ENG"
          className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none ${
            errors.title
              ? "border-rose-400 bg-rose-50/40"
              : "border-slate-300 bg-white focus:border-teal-600"
          }`}
        />
        {errors.title && <p className="mt-1 text-xs text-rose-700">{errors.title}</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="modal-concern"
            className="text-xs font-semibold text-slate-800"
          >
            Observed Concern <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="modal-concern"
            rows={3}
            value={concernSummary}
            onChange={(e) => {
              setConcernSummary(e.target.value);
              if (errors.concernSummary) {
                setErrors((p) => ({ ...p, concernSummary: undefined }));
              }
            }}
            placeholder="Summarize aggregated referral or wait-time signal…"
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs text-slate-900 focus:outline-none ${
              errors.concernSummary
                ? "border-rose-400 bg-rose-50/40"
                : "border-slate-300 bg-white focus:border-teal-600"
            }`}
          />
          {errors.concernSummary && (
            <p className="mt-1 text-xs text-rose-700">{errors.concernSummary}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="modal-action"
            className="text-xs font-semibold text-slate-800"
          >
            Intended Action <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="modal-action"
            rows={3}
            value={intendedAction}
            onChange={(e) => {
              setIntendedAction(e.target.value);
              if (errors.intendedAction) {
                setErrors((p) => ({ ...p, intendedAction: undefined }));
              }
            }}
            placeholder="Define coordinated action with Dean or support team…"
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs text-slate-900 focus:outline-none ${
              errors.intendedAction
                ? "border-rose-400 bg-rose-50/40"
                : "border-slate-300 bg-white focus:border-teal-600"
            }`}
          />
          {errors.intendedAction && (
            <p className="mt-1 text-xs text-rose-700">{errors.intendedAction}</p>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="modal-owner" className="text-xs font-semibold text-slate-800">
            Responsible Owner <span className="text-rose-600">*</span>
          </label>
          <select
            id="modal-owner"
            value={ownerKey}
            onChange={(e) => setOwnerKey(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="dean">
              {selectedSummary
                ? `${selectedSummary.department.deanName} (Dean)`
                : "Department Dean"}
            </option>
            {SUPPORT_TEAM_OWNERS.map((team) => (
              <option key={team} value={`team:${team}`}>
                {team}
              </option>
            ))}
            <option value="custom">Custom owner…</option>
          </select>
        </div>

        <div>
          <label htmlFor="modal-priority" className="text-xs font-semibold text-slate-800">
            Priority
          </label>
          <select
            id="modal-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as InterventionPriority)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Standard">Standard</option>
          </select>
        </div>

        <div>
          <label htmlFor="modal-date" className="text-xs font-semibold text-slate-800">
            Target Date <span className="text-rose-600">*</span>
          </label>
          <input
            id="modal-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {ownerKey === "custom" && (
        <div className="grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
          <input
            type="text"
            value={customOwnerName}
            onChange={(e) => setCustomOwnerName(e.target.value)}
            placeholder="Owner full name"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
          <input
            type="text"
            value={customOwnerRole}
            onChange={(e) => setCustomOwnerRole(e.target.value)}
            placeholder="Role / support team"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
        </div>
      )}
      {errors.ownerName && <p className="text-xs text-rose-700">{errors.ownerName}</p>}

      {/* Capacity Relief & Wait-Time Planning Estimate */}
      <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-teal-950">
            <Clock className="h-3.5 w-3.5 text-teal-700" />
            Capacity Relief Planning Estimate
          </span>
          <select
            aria-label="Select support capacity lever"
            value={addedMonthlySlots}
            onChange={(e) => setAddedMonthlySlots(Number(e.target.value))}
            className="rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            {CAPACITY_LEVER_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.slots}>
                {preset.label} (+{preset.slots} slots/mo)
              </option>
            ))}
            <option value={0}>No added capacity (review only)</option>
          </select>
        </div>
        {impactEstimate && addedMonthlySlots > 0 ? (
          <p className="mt-2 text-slate-700">
            Estimated wait-time relief for {selectedSummary?.department.code}:{" "}
            <span className="font-semibold text-slate-900">
              {impactEstimate.currentWaitDays}d → ~{impactEstimate.projectedWaitDays}d
            </span>{" "}
            ({impactEstimate.estimatedDaysReduced > 0
              ? `-${impactEstimate.estimatedDaysReduced}d`
              : "maintained"}
            , +{impactEstimate.capacityReliefPct}% monthly triage capacity).{" "}
            <span className="text-[11px] text-slate-500">
              Illustrative planning estimate only.
            </span>
          </p>
        ) : (
          <p className="mt-2 text-slate-500">
            Select a department and capacity lever to preview estimated wait-time relief.
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#032D42] px-4 py-2 text-xs font-medium text-white hover:bg-[#063c57]"
        >
          <FilePlus2 className="h-3.5 w-3.5 text-[#62D84E]" />
          Save &amp; Assign
        </button>
      </div>
    </form>
  );
}

export function CreateInterventionModal() {
  const { createModalOpen, createModalDepartmentId, closeCreateModal } =
    useCommandCentre();

  if (!createModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-modal-heading"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-100 pb-3.5">
          <div>
            <h2
              id="create-modal-heading"
              className="text-base font-semibold text-slate-900"
            >
              Initiate Institutional Intervention
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Assign a coordinated response to a Dean or support team (non-diagnostic).
            </p>
          </div>
          <button
            type="button"
            onClick={closeCreateModal}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ModalFormBody
          key={createModalDepartmentId || "empty"}
          initialDepartmentId={createModalDepartmentId}
          onClose={closeCreateModal}
        />
      </div>
    </div>
  );
}
