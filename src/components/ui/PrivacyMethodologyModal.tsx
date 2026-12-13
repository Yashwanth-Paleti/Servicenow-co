"use client";

import React from "react";
import { ShieldCheck, X } from "lucide-react";
import { CLASSIFICATION_THRESHOLDS } from "@/lib/constants";

export function PrivacyMethodologyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="privacy-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Privacy Protection &amp; Classification Rules
              </h2>
              <p className="text-xs text-slate-500">
                Aggregated decision-support governance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close governance modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <h3 className="font-semibold text-slate-900">
              1. Aggregate Signals Only — Never Diagnostic
            </h3>
            <p className="mt-1">
              All metrics represent synthetic, department-level counts for human review. No individual student names, clinical records, or automated diagnoses are stored or generated.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <h3 className="font-semibold text-slate-900">
              2. Scenario Benchmarks vs. Illustrative Dataset
            </h3>
            <p className="mt-1">
              Challenge figures (12 departments, +40% referral rise, ~3-week first-appointment wait) are reconciled against a 12-month synthetic dataset (Jan–Dec 2026: 1,000 H1 referrals → 1,400 H2 referrals; 21.0-day Dec average wait).
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <h3 className="font-semibold text-slate-900">
              3. Explainable Status Thresholds (No Black-Box Scores)
            </h3>
            <ul className="mt-1.5 space-y-1">
              <li>
                <span className="font-semibold text-rose-700">Priority Review:</span>{" "}
                H2 referral rise ≥ +{CLASSIFICATION_THRESHOLDS.priorityReview.referralChangePct}%, wait ≥ {CLASSIFICATION_THRESHOLDS.priorityReview.waitDays} days, or capacity ≥ {CLASSIFICATION_THRESHOLDS.priorityReview.capacityUtilizationPct}%.
              </li>
              <li>
                <span className="font-semibold text-amber-700">Elevated Watch:</span>{" "}
                H2 referral rise ≥ +{CLASSIFICATION_THRESHOLDS.elevatedWatch.referralChangePct}%, wait ≥ {CLASSIFICATION_THRESHOLDS.elevatedWatch.waitDays} days, or capacity ≥ {CLASSIFICATION_THRESHOLDS.elevatedWatch.capacityUtilizationPct}%.
              </li>
              <li>
                <span className="font-semibold text-teal-700">Within Capacity:</span>{" "}
                Below all Elevated Watch thresholds.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#032D42] px-4 py-2 text-xs font-medium text-white hover:bg-[#063c57]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
