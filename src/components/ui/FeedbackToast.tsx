"use client";

import React from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";

export function FeedbackToast() {
  const { feedback, dismissFeedback } = useCommandCentre();

  if (!feedback) return null;

  const isSuccess = feedback.type === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${
        isSuccess
          ? "border-teal-200 bg-teal-50 text-teal-900"
          : "border-slate-200 bg-white text-slate-800"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" />
        ) : (
          <Info className="h-4 w-4 shrink-0 text-[#0f2140]" />
        )}
        <span className="text-xs font-medium sm:text-sm">{feedback.message}</span>
      </div>
      <button
        type="button"
        onClick={dismissFeedback}
        aria-label="Dismiss notification"
        className="rounded-md p-1 text-slate-500 transition hover:bg-black/5 hover:text-slate-800"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
