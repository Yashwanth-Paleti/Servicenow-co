"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Building2,
  ClipboardCheck,
  FilePlus2,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Shield,
  UserCheck,
  X,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { DEPARTMENTS } from "@/data/mock-data";
import { CHALLENGE_TRACK_LABEL, USER_PERSONAS } from "@/lib/constants";
import { FeedbackToast } from "@/components/ui/FeedbackToast";
import { PrivacyNoticeBanner } from "@/components/ui/PrivacyNoticeBanner";
import type { ReportingWindow, RoleId } from "@/types/wellbeing";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Institutional Overview",
    icon: LayoutDashboard,
    match: (pathname: string) => pathname === "/",
  },
  {
    href: "/departments",
    label: "Department Insights",
    icon: Building2,
    match: (pathname: string) => pathname.startsWith("/departments"),
  },
  {
    href: "/interventions/new",
    label: "Create Intervention",
    icon: FilePlus2,
    match: (pathname: string) => pathname === "/interventions/new",
  },
  {
    href: "/interventions",
    label: "Intervention Tracking",
    icon: ClipboardCheck,
    match: (pathname: string) =>
      pathname === "/interventions" ||
      (pathname.startsWith("/interventions/") && pathname !== "/interventions/new"),
  },
];

function PrimaryNav({
  activeCount,
  onNavigate,
}: {
  activeCount: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary Navigation" className="space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.match(pathname);
        const showActiveCount = item.href === "/interventions";

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-[#173058] text-white ring-1 ring-teal-400/40"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon
                className={`h-4 w-4 ${isActive ? "text-teal-400" : "text-slate-400"}`}
              />
              <span>{item.label}</span>
            </span>
            {showActiveCount && (
              <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-xs font-semibold text-teal-300 tabular-nums">
                {activeCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const {
    activeRole,
    activeDeanDepartmentId,
    currentActorLabel,
    currentActorRoleLabel,
    reportingWindow,
    institutionalSummary,
    setActiveRole,
    setActiveDeanDepartmentId,
    setReportingWindow,
    resetDemoData,
  } = useCommandCentre();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#09152b] text-slate-100">
      <div>
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600/20 text-teal-400 ring-1 ring-teal-400/30">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                Registrar Command Centre
              </p>
              <p className="text-[11px] text-slate-400">
                Wellbeing Intelligence
              </p>
            </div>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="space-y-2 px-3 py-4">
              <div className="h-9 rounded-lg bg-white/5" />
              <div className="h-9 rounded-lg bg-white/5" />
            </div>
          }
        >
          <PrimaryNav
            activeCount={institutionalSummary.activeInterventionsCount}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </Suspense>
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-lg bg-white/5 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
            <UserCheck className="h-3.5 w-3.5" />
            <span>Active Session Persona</span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-white">{currentActorLabel}</p>
          <p className="text-[11px] text-slate-400">{currentActorRoleLabel}</p>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <Shield className="h-3.5 w-3.5 shrink-0 text-teal-400" />
          <span>{CHALLENGE_TRACK_LABEL}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-68 max-w-[85vw]">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="relative z-10 m-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-800 shadow-md"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#0f2140] uppercase">
                  University Wellbeing Governance
                </p>
                <p className="text-xs text-slate-500">
                  Reporting reference: Dec 2026 • {institutionalSummary.totalDepartments} Departments Monitored
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Role Switcher */}
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1">
                <span className="hidden px-2 text-[11px] font-medium text-slate-500 sm:inline">
                  Role:
                </span>
                {(["registrar", "vc", "dean"] as RoleId[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setActiveRole(role)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      activeRole === role
                        ? "bg-[#0f2140] text-white shadow-xs"
                        : "text-slate-600 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    {role === "vc"
                      ? "Vice-Chancellor"
                      : role === "registrar"
                        ? "Registrar"
                        : "Dean"}
                  </button>
                ))}
              </div>

              {/* Dean Department Picker (when Dean role active) */}
              {activeRole === "dean" && (
                <select
                  aria-label="Select Dean department"
                  value={activeDeanDepartmentId}
                  onChange={(e) => setActiveDeanDepartmentId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.deanName} ({dept.code})
                    </option>
                  ))}
                </select>
              )}

              {/* Reporting Window Selector */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                <span className="hidden px-1.5 text-[11px] font-medium text-slate-500 md:inline">
                  Window:
                </span>
                {(
                  [
                    { id: "3m", label: "3M" },
                    { id: "6m", label: "6M" },
                    { id: "12m", label: "12M" },
                  ] as Array<{ id: ReportingWindow; label: string }>
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setReportingWindow(w.id)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                      reportingWindow === w.id
                        ? "bg-teal-700 text-white shadow-xs"
                        : "text-slate-600 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              {/* Demo Reset Button */}
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                title="Restore initial demonstration baseline"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden sm:inline">Reset Demo</span>
              </button>
            </div>
          </div>

          {/* Role Context Strip */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-1.5 sm:px-6">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                <span className="font-semibold text-slate-800">
                  {USER_PERSONAS[activeRole].title} View:
                </span>{" "}
                {USER_PERSONAS[activeRole].scopeDescription}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6">
          <FeedbackToast />
          <PrivacyNoticeBanner />
          {children}
        </main>
      </div>

      {/* Confirmation Modal for Demo Reset */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-demo-heading"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2
              id="reset-demo-heading"
              className="text-base font-semibold text-slate-900"
            >
              Reset Demonstration State?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              This will restore the initial 4 seed interventions, clear any newly created interventions or progress notes added during your session, and return to the Registrar view.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="rounded-lg bg-[#0f2140] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#173058]"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
