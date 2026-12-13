import React from "react";
import {
  CONCERN_STATUS_META,
  INTERVENTION_PRIORITY_META,
  INTERVENTION_STATUS_META,
} from "@/lib/constants";
import type {
  ConcernStatus,
  InterventionPriority,
  InterventionStatus,
} from "@/types/wellbeing";

export function ConcernStatusBadge({
  status,
  compact = false,
}: {
  status: ConcernStatus;
  compact?: boolean;
}) {
  const meta = CONCERN_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
      title={meta.description}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function InterventionStatusBadge({
  status,
  overdue = false,
}: {
  status: InterventionStatus;
  overdue?: boolean;
}) {
  const meta = INTERVENTION_STATUS_META[status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
        {meta.label}
      </span>
      {overdue && (
        <span className="inline-flex items-center rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
          Overdue
        </span>
      )}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: InterventionPriority }) {
  const meta = INTERVENTION_PRIORITY_META[priority];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
