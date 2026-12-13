"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { CLASSIFICATION_THRESHOLDS } from "@/lib/constants";

export function PrivacyNoticeBanner() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <p className="text-xs text-slate-700">
            <span className="font-semibold text-slate-900">
              Aggregated Decision-Support Only:
            </span>{" "}
            Displays synthetic, non-identifiable departmental signals requiring human review. No individual student names, clinical records, or automated diagnoses are stored or generated.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#0f2140] hover:bg-slate-100"
          aria-expanded={expanded}
        >
          {expanded ? "Hide Methodology" : "Data & Classification Rules"}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600 md:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3">
            <h4 className="font-semibold text-slate-900">
              Scenario Benchmarks vs. Illustrative Data
            </h4>
            <p className="mt-1 leading-relaxed">
              The Track 05 scenario cites 12 departments, a +40% rise in referrals, and ~3 weeks (21 days) average wait for a first appointment. Monthly department observations (Jan–Dec 2026) are illustrative mock figures constructed to reconcile coherently with those benchmarks.
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <h4 className="font-semibold text-slate-900">
              Explainable Status Thresholds (No Black-Box Scores)
            </h4>
            <ul className="mt-1 space-y-1 leading-relaxed">
              <li>
                <span className="font-medium text-rose-800">Priority Review:</span>{" "}
                Referral growth ≥ +{CLASSIFICATION_THRESHOLDS.priorityReview.referralChangePct}%, wait ≥ {CLASSIFICATION_THRESHOLDS.priorityReview.waitDays} days, or capacity ≥ {CLASSIFICATION_THRESHOLDS.priorityReview.capacityUtilizationPct}%.
              </li>
              <li>
                <span className="font-medium text-amber-800">Elevated Watch:</span>{" "}
                Referral growth ≥ +{CLASSIFICATION_THRESHOLDS.elevatedWatch.referralChangePct}%, wait ≥ {CLASSIFICATION_THRESHOLDS.elevatedWatch.waitDays} days, or capacity ≥ {CLASSIFICATION_THRESHOLDS.elevatedWatch.capacityUtilizationPct}%.
              </li>
              <li>
                <span className="font-medium text-teal-800">Within Capacity:</span>{" "}
                All three metrics below Elevated Watch thresholds.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
