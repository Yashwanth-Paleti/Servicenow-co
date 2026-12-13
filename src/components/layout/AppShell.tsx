"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Building2,
  ChevronDown,
  ClipboardCheck,
  FilePlus2,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useCommandCentre } from "@/context/CommandCentreContext";
import { DEPARTMENTS } from "@/data/mock-data";
import { USER_PERSONAS } from "@/lib/constants";
import { FeedbackToast } from "@/components/ui/FeedbackToast";
import { PrivacyMethodologyModal } from "@/components/ui/PrivacyMethodologyModal";
import { CreateInterventionModal } from "@/components/interventions/CreateInterventionModal";
import type { ReportingWindow, RoleId } from "@/types/wellbeing";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Overview",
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
    href: "/interventions",
    label: "Interventions",
    icon: ClipboardCheck,
    match: (pathname: string) => pathname.startsWith("/interventions"),
  },
];

function getBreadcrumbLabel(pathname: string): string {
  if (pathname === "/") return "Institutional Overview";
  if (pathname === "/departments") return "Department Insights";
  if (pathname.startsWith("/departments/")) return "Department Investigation";
  if (pathname === "/interventions/new") return "Create Intervention";
  if (pathname.startsWith("/interventions")) return "Intervention Tracking";
  return "Overview";
}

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
      <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
        Workspace
      </p>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.match(pathname);
        const showActiveCount = item.href === "/interventions";

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-[#0B4A65] text-white shadow-xs ring-1 ring-[#62D84E]/45"
                : "text-slate-300 hover:bg-white/6 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon
                className={`h-4 w-4 ${
                  isActive ? "text-[#62D84E]" : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
            </span>
            {showActiveCount && (
              <span className="rounded-full bg-[#62D84E]/20 px-2 py-0.5 text-xs font-semibold text-[#84E774] tabular-nums">
                {activeCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function HeaderBreadcrumb() {
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className="hidden font-medium text-slate-400 sm:inline">
        Registrar Command Centre
      </span>
      <span className="hidden text-slate-300 sm:inline">/</span>
      <span className="font-semibold text-slate-800">
        {getBreadcrumbLabel(pathname)}
      </span>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setSearchFocused(false);
        setPersonaMenuOpen(false);
        setConfirmResetOpen(false);
        setPrivacyModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const {
    activeRole,
    activeDeanDepartmentId,
    currentActorLabel,
    currentActorRoleLabel,
    reportingWindow,
    departmentSummaries,
    interventions,
    institutionalSummary,
    setActiveRole,
    setActiveDeanDepartmentId,
    setReportingWindow,
    openCreateModal,
    resetDemoData,
  } = useCommandCentre();

  const quickResults = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return { depts: [], actions: [] };

    const depts = departmentSummaries
      .filter((s) =>
        `${s.department.name} ${s.department.code} ${s.department.deanName}`
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 4);

    const actions = interventions
      .filter((i) =>
        `${i.id} ${i.title} ${i.ownerName}`.toLowerCase().includes(q),
      )
      .slice(0, 3);

    return { depts, actions };
  }, [quickSearch, departmentSummaries, interventions]);

  const initials = currentActorLabel
    .split(" ")
    .filter((w) => !w.endsWith("."))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#032D42] text-slate-100">
      <div>
        <div className="border-b border-white/10 px-5 py-4">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#62D84E]/15 text-[#62D84E] ring-1 ring-[#62D84E]/35">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                Registrar Command
              </p>
              <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                Wellbeing Intelligence
              </p>
            </div>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="space-y-2 px-3 py-4">
              <div className="h-9 rounded-xl bg-white/5" />
              <div className="h-9 rounded-xl bg-white/5" />
            </div>
          }
        >
          <PrimaryNav
            activeCount={institutionalSummary.activeInterventionsCount}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </Suspense>

        {activeRole !== "vc" && (
          <div className="px-4 pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openCreateModal();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#62D84E]/35 bg-[#62D84E]/12 px-3 py-2 text-xs font-semibold text-[#84E774] transition hover:bg-[#62D84E]/20"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New Intervention
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        <button
          type="button"
          onClick={() => setPrivacyModalOpen(true)}
          className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:bg-white/10"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#62D84E]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Privacy Protected</span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-300">
            Aggregate signals only. Click for rules &amp; thresholds.
          </p>
        </button>

        <div className="flex items-center gap-2.5 px-1">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
            {initials || "EV"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">
              {currentActorLabel}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {currentActorRoleLabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw]">{sidebarContent}</div>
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
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Clean Single-Row Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <Suspense
                fallback={
                  <span className="text-xs font-semibold text-slate-800">
                    Registrar Command Centre
                  </span>
                }
              >
                <HeaderBreadcrumb />
              </Suspense>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Instant Global Quick Search */}
              <div className="relative hidden md:block">
                <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={quickSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Quick jump: dept or ID…"
                  aria-label="Quick search departments or interventions"
                  className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-11 pl-8 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:w-72 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
                {!searchFocused && !quickSearch && (
                  <kbd className="pointer-events-none absolute top-1.5 right-2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    /
                  </kbd>
                )}

                {searchFocused && quickSearch.trim().length > 0 && (
                  <div className="absolute right-0 mt-1.5 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                    {quickResults.depts.length === 0 &&
                    quickResults.actions.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-slate-500">
                        No matching departments or interventions.
                      </p>
                    ) : (
                      <div className="space-y-1 text-xs">
                        {quickResults.depts.map((s) => (
                          <button
                            key={s.department.id}
                            type="button"
                            onMouseDown={() => {
                              setQuickSearch("");
                              router.push(`/departments/${s.department.id}`);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-slate-50"
                          >
                            <span className="font-medium text-slate-900">
                              {s.department.code} — {s.department.name}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              +{s.referralChangePct.toFixed(0)}%
                            </span>
                          </button>
                        ))}
                        {quickResults.actions.map((inv) => (
                          <button
                            key={inv.id}
                            type="button"
                            onMouseDown={() => {
                              setQuickSearch("");
                              router.push(`/interventions?selected=${inv.id}`);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-slate-50"
                          >
                            <span className="truncate font-medium text-slate-900">
                              {inv.id} — {inv.title}
                            </span>
                            <span className="ml-2 shrink-0 text-[11px] text-teal-700">
                              {inv.status}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Window Switcher */}
              <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:flex">
                {(
                  [
                    { id: "6m", label: "6M" },
                    { id: "12m", label: "12M" },
                  ] as Array<{ id: ReportingWindow; label: string }>
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setReportingWindow(w.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      reportingWindow === w.id
                        ? "bg-white text-[#032D42] shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              {/* Compact Persona Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPersonaMenuOpen((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  aria-expanded={personaMenuOpen}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#032D42] text-[10px] font-semibold text-white">
                    {initials || "EV"}
                  </span>
                  <span className="hidden sm:inline">
                    {USER_PERSONAS[activeRole].title}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {personaMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                    <p className="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Switch Role View
                    </p>
                    {(["registrar", "vc", "dean"] as RoleId[]).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setActiveRole(role);
                          if (role !== "dean") setPersonaMenuOpen(false);
                        }}
                        className={`flex w-full flex-col rounded-lg px-2.5 py-2 text-left text-xs transition ${
                          activeRole === role
                            ? "bg-teal-50 text-teal-900"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="font-semibold">
                          {USER_PERSONAS[role].title}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {USER_PERSONAS[role].name}
                        </span>
                      </button>
                    ))}

                    {activeRole === "dean" && (
                      <div className="mt-1.5 border-t border-slate-100 px-2 pt-2 pb-1">
                        <label
                          htmlFor="header-dean-dept"
                          className="block text-[10px] font-semibold text-slate-500 uppercase"
                        >
                          Dean Department
                        </label>
                        <select
                          id="header-dean-dept"
                          value={activeDeanDepartmentId}
                          onChange={(e) => {
                            setActiveDeanDepartmentId(e.target.value);
                            setPersonaMenuOpen(false);
                          }}
                          className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800"
                        >
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.code} — {dept.deanName}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Reset Demo */}
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                title="Restore initial demonstration baseline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Reset</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6">
          <FeedbackToast />
          {children}
        </main>
      </div>

      {/* Modals */}
      <CreateInterventionModal />
      <PrivacyMethodologyModal
        open={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />

      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-demo-heading"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2
              id="reset-demo-heading"
              className="text-base font-semibold text-slate-900"
            >
              Reset Demonstration State?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Restores the 4 baseline interventions, clears session notes/updates, and resets to the Registrar view.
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
                className="rounded-lg bg-[#032D42] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#063c57]"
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
