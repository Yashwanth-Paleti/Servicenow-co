"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DEPARTMENTS,
  INITIAL_INSIGHTS,
  INITIAL_INTERVENTIONS,
  MONTHLY_OBSERVATIONS,
} from "@/data/mock-data";
import {
  computeAllDepartmentSummaries,
  computeInstitutionalForecast,
  computeInstitutionalMonthlySeries,
  computeInstitutionalSummary,
} from "@/lib/analytics";
import {
  CHALLENGE_SCENARIO_BENCHMARKS,
  STORAGE_KEY,
  USER_PERSONAS,
} from "@/lib/constants";
import { useIsClient } from "@/hooks/useIsClient";
import type {
  CreateInterventionInput,
  DepartmentAnalyticsSummary,
  InstitutionalForecastSummary,
  InstitutionalInsight,
  InstitutionalMonthlyPoint,
  InstitutionalSummary,
  Intervention,
  InterventionStatus,
  ReportingWindow,
  RoleId,
} from "@/types/wellbeing";

export interface FeedbackBanner {
  id: string;
  type: "success" | "info";
  message: string;
}

export interface RecentActivityItem {
  id: string;
  interventionId: string;
  interventionTitle: string;
  departmentId: string;
  departmentName: string;
  actorName: string;
  actorRole: string;
  timestamp: string;
  summary: string;
  status: InterventionStatus;
}

interface PersistedState {
  interventions: Intervention[];
  activeRole: RoleId;
  activeDeanDepartmentId: string;
  reportingWindow: ReportingWindow;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  interventions: INITIAL_INTERVENTIONS,
  activeRole: "registrar",
  activeDeanDepartmentId: "dept-eng",
  reportingWindow: "12m",
};

const storeListeners = new Set<() => void>();
let cachedRawStorage: string | null | undefined = undefined;
let cachedSnapshot: PersistedState = DEFAULT_PERSISTED_STATE;

function parsePersistedState(raw: string | null): PersistedState {
  if (!raw) return DEFAULT_PERSISTED_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      interventions:
        Array.isArray(parsed.interventions) && parsed.interventions.length > 0
          ? parsed.interventions
          : DEFAULT_PERSISTED_STATE.interventions,
      activeRole:
        parsed.activeRole === "registrar" ||
        parsed.activeRole === "vc" ||
        parsed.activeRole === "dean"
          ? parsed.activeRole
          : DEFAULT_PERSISTED_STATE.activeRole,
      activeDeanDepartmentId:
        typeof parsed.activeDeanDepartmentId === "string" &&
        DEPARTMENTS.some((d) => d.id === parsed.activeDeanDepartmentId)
          ? parsed.activeDeanDepartmentId
          : DEFAULT_PERSISTED_STATE.activeDeanDepartmentId,
      reportingWindow:
        parsed.reportingWindow === "3m" ||
        parsed.reportingWindow === "6m" ||
        parsed.reportingWindow === "12m"
          ? parsed.reportingWindow
          : DEFAULT_PERSISTED_STATE.reportingWindow,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

function getClientSnapshot(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_PERSISTED_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRawStorage) {
      cachedRawStorage = raw;
      cachedSnapshot = parsePersistedState(raw);
    }
    return cachedSnapshot;
  } catch {
    return cachedSnapshot;
  }
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_PERSISTED_STATE;
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRawStorage = undefined;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    storeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updatePersistedState(updater: (prev: PersistedState) => PersistedState): void {
  const prev = getClientSnapshot();
  const next = updater(prev);
  const serialized = JSON.stringify(next);
  cachedRawStorage = serialized;
  cachedSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }
  storeListeners.forEach((listener) => listener());
}

function resetPersistedState(): void {
  cachedRawStorage = null;
  cachedSnapshot = DEFAULT_PERSISTED_STATE;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }
  storeListeners.forEach((listener) => listener());
}

interface CommandCentreContextValue {
  hasHydrated: boolean;
  activeRole: RoleId;
  activeDeanDepartmentId: string;
  currentActorLabel: string;
  currentActorRoleLabel: string;
  reportingWindow: ReportingWindow;
  interventions: Intervention[];
  insights: InstitutionalInsight[];
  departmentSummaries: DepartmentAnalyticsSummary[];
  institutionalSummary: InstitutionalSummary;
  institutionalMonthlySeries: InstitutionalMonthlyPoint[];
  forecastSummary: InstitutionalForecastSummary;
  recentUpdates: RecentActivityItem[];
  feedback: FeedbackBanner | null;
  setActiveRole: (role: RoleId) => void;
  setActiveDeanDepartmentId: (deptId: string) => void;
  setReportingWindow: (window: ReportingWindow) => void;
  createIntervention: (input: CreateInterventionInput) => Intervention;
  updateInterventionStatus: (
    id: string,
    newStatus: InterventionStatus,
    noteContent?: string,
  ) => void;
  addInterventionNote: (id: string, content: string) => void;
  reassignInterventionOwner: (id: string, ownerName: string, ownerRole: string) => void;
  escalateIntervention: (id: string) => void;
  updateInterventionDetails: (
    id: string,
    updates: Partial<
      Pick<
        Intervention,
        "title" | "concernSummary" | "intendedAction" | "priority" | "targetDate"
      >
    >,
  ) => void;
  resetDemoData: () => void;
  dismissFeedback: () => void;
  createModalOpen: boolean;
  createModalDepartmentId: string;
  openCreateModal: (departmentId?: string) => void;
  closeCreateModal: () => void;
}

const CommandCentreContext = createContext<CommandCentreContextValue | null>(null);

function getTodayIso(): string {
  return CHALLENGE_SCENARIO_BENCHMARKS.referenceDateIso;
}

function getNextInterventionId(existing: Intervention[]): string {
  const maxNum = existing.reduce((max, inv) => {
    const match = inv.id.match(/INT-\d{4}-(\d+)/);
    const num = match ? parseInt(match[1], 10) : 0;
    return Math.max(max, num);
  }, 0);
  return `INT-2026-${String(maxNum + 1).padStart(3, "0")}`;
}

export function CommandCentreProvider({ children }: { children: React.ReactNode }) {
  const hasHydrated = useIsClient();
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot,
  );
  const { interventions, activeRole, activeDeanDepartmentId, reportingWindow } = state;

  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createModalDepartmentId, setCreateModalDepartmentId] = useState("");

  const openCreateModal = useCallback((departmentId?: string) => {
    setCreateModalDepartmentId(departmentId ?? "");
    setCreateModalOpen(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setCreateModalOpen(false);
  }, []);

  const showFeedback = useCallback((type: "success" | "info", message: string) => {
    setFeedback({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      message,
    });
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const { currentActorLabel, currentActorRoleLabel } = useMemo(() => {
    if (activeRole === "dean") {
      const dept =
        DEPARTMENTS.find((d) => d.id === activeDeanDepartmentId) ?? DEPARTMENTS[0];
      return {
        currentActorLabel: dept.deanName,
        currentActorRoleLabel: `Dean, ${dept.name}`,
      };
    }
    const persona = USER_PERSONAS[activeRole];
    return {
      currentActorLabel: persona.name,
      currentActorRoleLabel: persona.title,
    };
  }, [activeRole, activeDeanDepartmentId]);

  const setActiveRole = useCallback(
    (role: RoleId) => {
      updatePersistedState((prev) => ({ ...prev, activeRole: role }));
      showFeedback(
        "info",
        `Switched view to ${USER_PERSONAS[role].title} perspective.`,
      );
    },
    [showFeedback],
  );

  const setActiveDeanDepartmentId = useCallback((deptId: string) => {
    updatePersistedState((prev) => ({ ...prev, activeDeanDepartmentId: deptId }));
  }, []);

  const setReportingWindow = useCallback((window: ReportingWindow) => {
    updatePersistedState((prev) => ({ ...prev, reportingWindow: window }));
  }, []);

  const createIntervention = useCallback(
    (input: CreateInterventionInput): Intervention => {
      const today = getTodayIso();
      const newId = getNextInterventionId(interventions);
      const dept = DEPARTMENTS.find((d) => d.id === input.departmentId);

      const created: Intervention = {
        id: newId,
        departmentId: input.departmentId,
        title: input.title.trim(),
        concernSummary: input.concernSummary.trim(),
        intendedAction: input.intendedAction.trim(),
        ownerName: input.ownerName.trim(),
        ownerRole: input.ownerRole.trim(),
        priority: input.priority,
        status: "Pending",
        targetDate: input.targetDate,
        createdAt: today,
        updatedAt: today,
        createdByRole: activeRole,
        estimatedMonthlySlots: input.estimatedMonthlySlots,
        workflowRef: newId.replace("INT-", "SN-WB-"),
        progressNotes: [
          {
            id: `note-${Date.now()}`,
            authorName: currentActorLabel,
            authorRole: currentActorRoleLabel,
            createdAt: today,
            content: `Intervention initiated for ${dept?.name ?? input.departmentId} and assigned to ${input.ownerName.trim()}.`,
            statusSnapshot: "Pending",
          },
        ],
        history: [
          {
            id: `hist-${Date.now()}`,
            timestamp: today,
            actor: `${currentActorLabel} (${currentActorRoleLabel})`,
            action: "Created Intervention",
            details: `Priority: ${input.priority} • Target: ${input.targetDate} • Owner: ${input.ownerName.trim()}`,
          },
        ],
      };

      updatePersistedState((prev) => ({
        ...prev,
        interventions: [created, ...prev.interventions],
      }));
      showFeedback(
        "success",
        `Intervention ${newId} created for ${dept?.name ?? "department"} and added to Intervention Tracking.`,
      );
      return created;
    },
    [interventions, activeRole, currentActorLabel, currentActorRoleLabel, showFeedback],
  );

  const updateInterventionStatus = useCallback(
    (id: string, newStatus: InterventionStatus, noteContent?: string) => {
      const today = getTodayIso();
      updatePersistedState((prev) => ({
        ...prev,
        interventions: prev.interventions.map((inv) => {
          if (inv.id !== id) return inv;
          const prevStatus = inv.status;
          const trimmedNote = noteContent?.trim();
          const nextNotes = trimmedNote
            ? [
                ...inv.progressNotes,
                {
                  id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  authorName: currentActorLabel,
                  authorRole: currentActorRoleLabel,
                  createdAt: today,
                  content: trimmedNote,
                  statusSnapshot: newStatus,
                },
              ]
            : inv.progressNotes;

          return {
            ...inv,
            status: newStatus,
            updatedAt: today,
            progressNotes: nextNotes,
            history: [
              ...inv.history,
              {
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                timestamp: today,
                actor: `${currentActorLabel} (${currentActorRoleLabel})`,
                action: newStatus === "Completed" ? "Marked Completed" : "Status Updated",
                details: `Changed status from ${prevStatus} to ${newStatus}${
                  trimmedNote ? " with progress note." : "."
                }`,
              },
            ],
          };
        }),
      }));
      showFeedback("success", `${id} status updated to "${newStatus}".`);
    },
    [currentActorLabel, currentActorRoleLabel, showFeedback],
  );

  const addInterventionNote = useCallback(
    (id: string, content: string) => {
      const today = getTodayIso();
      const trimmed = content.trim();
      if (!trimmed) return;

      updatePersistedState((prev) => ({
        ...prev,
        interventions: prev.interventions.map((inv) => {
          if (inv.id !== id) return inv;
          return {
            ...inv,
            updatedAt: today,
            progressNotes: [
              ...inv.progressNotes,
              {
                id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                authorName: currentActorLabel,
                authorRole: currentActorRoleLabel,
                createdAt: today,
                content: trimmed,
                statusSnapshot: inv.status,
              },
            ],
            history: [
              ...inv.history,
              {
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                timestamp: today,
                actor: `${currentActorLabel} (${currentActorRoleLabel})`,
                action: "Added Progress Note",
                details: trimmed.length > 80 ? `${trimmed.slice(0, 77)}...` : trimmed,
              },
            ],
          };
        }),
      }));
      showFeedback("success", `Progress note recorded on ${id}.`);
    },
    [currentActorLabel, currentActorRoleLabel, showFeedback],
  );

  const reassignInterventionOwner = useCallback(
    (id: string, ownerName: string, ownerRole: string) => {
      const today = getTodayIso();
      updatePersistedState((prev) => ({
        ...prev,
        interventions: prev.interventions.map((inv) => {
          if (inv.id !== id) return inv;
          return {
            ...inv,
            ownerName: ownerName.trim(),
            ownerRole: ownerRole.trim(),
            updatedAt: today,
            history: [
              ...inv.history,
              {
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                timestamp: today,
                actor: `${currentActorLabel} (${currentActorRoleLabel})`,
                action: "Owner Reassigned",
                details: `Reassigned ownership from ${inv.ownerName} to ${ownerName.trim()}.`,
              },
            ],
          };
        }),
      }));
      showFeedback("success", `Ownership for ${id} updated to ${ownerName.trim()}.`);
    },
    [currentActorLabel, currentActorRoleLabel, showFeedback],
  );

  const escalateIntervention = useCallback(
    (id: string) => {
      const today = getTodayIso();
      let ownerNotified = "assigned owner";
      updatePersistedState((prev) => ({
        ...prev,
        interventions: prev.interventions.map((inv) => {
          if (inv.id !== id) return inv;
          ownerNotified = inv.ownerName;
          return {
            ...inv,
            updatedAt: today,
            progressNotes: [
              ...inv.progressNotes,
              {
                id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                authorName: currentActorLabel,
                authorRole: currentActorRoleLabel,
                createdAt: today,
                content: `Governance follow-up reminder dispatched to ${inv.ownerName} regarding target date ${inv.targetDate}.`,
                statusSnapshot: inv.status,
              },
            ],
            history: [
              ...inv.history,
              {
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                timestamp: today,
                actor: `${currentActorLabel} (${currentActorRoleLabel})`,
                action: "Dispatched SLA Reminder",
                details: `Sent overdue follow-up notification to ${inv.ownerName}.`,
              },
            ],
          };
        }),
      }));
      showFeedback(
        "info",
        `Follow-up reminder logged and dispatched to ${ownerNotified} for ${id}.`,
      );
    },
    [currentActorLabel, currentActorRoleLabel, showFeedback],
  );

  const updateInterventionDetails = useCallback(
    (
      id: string,
      updates: Partial<
        Pick<
          Intervention,
          "title" | "concernSummary" | "intendedAction" | "priority" | "targetDate"
        >
      >,
    ) => {
      const today = getTodayIso();
      updatePersistedState((prev) => ({
        ...prev,
        interventions: prev.interventions.map((inv) => {
          if (inv.id !== id) return inv;
          return {
            ...inv,
            ...updates,
            updatedAt: today,
            history: [
              ...inv.history,
              {
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                timestamp: today,
                actor: `${currentActorLabel} (${currentActorRoleLabel})`,
                action: "Edited Intervention Details",
                details: "Updated intervention parameters or target date.",
              },
            ],
          };
        }),
      }));
      showFeedback("success", `Updated details for ${id}.`);
    },
    [currentActorLabel, currentActorRoleLabel, showFeedback],
  );

  const resetDemoData = useCallback(() => {
    resetPersistedState();
    showFeedback("info", "Demonstration state restored to initial scenario baseline.");
  }, [showFeedback]);

  const departmentSummaries = useMemo(
    () =>
      computeAllDepartmentSummaries(
        interventions,
        reportingWindow,
        DEPARTMENTS,
        MONTHLY_OBSERVATIONS,
      ),
    [interventions, reportingWindow],
  );

  const institutionalSummary = useMemo(
    () =>
      computeInstitutionalSummary(
        interventions,
        departmentSummaries,
        MONTHLY_OBSERVATIONS,
      ),
    [interventions, departmentSummaries],
  );

  const institutionalMonthlySeries = useMemo(
    () => computeInstitutionalMonthlySeries(MONTHLY_OBSERVATIONS, reportingWindow),
    [reportingWindow],
  );

  const fullYearMonthlySeries = useMemo(
    () => computeInstitutionalMonthlySeries(MONTHLY_OBSERVATIONS, "12m"),
    [],
  );

  const forecastSummary = useMemo(
    () =>
      computeInstitutionalForecast(
        departmentSummaries,
        interventions,
        fullYearMonthlySeries,
      ),
    [departmentSummaries, interventions, fullYearMonthlySeries],
  );

  const recentUpdates = useMemo<RecentActivityItem[]>(() => {
    const items: RecentActivityItem[] = [];
    for (const inv of interventions) {
      const dept = DEPARTMENTS.find((d) => d.id === inv.departmentId);
      const latestNote = inv.progressNotes[inv.progressNotes.length - 1];
      if (latestNote) {
        items.push({
          id: `${inv.id}-${latestNote.id}`,
          interventionId: inv.id,
          interventionTitle: inv.title,
          departmentId: inv.departmentId,
          departmentName: dept?.name ?? inv.departmentId,
          actorName: latestNote.authorName,
          actorRole: latestNote.authorRole,
          timestamp: latestNote.createdAt,
          summary: latestNote.content,
          status: inv.status,
        });
      }
    }
    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [interventions]);

  const value: CommandCentreContextValue = {
    hasHydrated,
    activeRole,
    activeDeanDepartmentId,
    currentActorLabel,
    currentActorRoleLabel,
    reportingWindow,
    interventions,
    insights: INITIAL_INSIGHTS,
    departmentSummaries,
    institutionalSummary,
    institutionalMonthlySeries,
    forecastSummary,
    recentUpdates,
    feedback,
    setActiveRole,
    setActiveDeanDepartmentId,
    setReportingWindow,
    createIntervention,
    updateInterventionStatus,
    addInterventionNote,
    reassignInterventionOwner,
    escalateIntervention,
    updateInterventionDetails,
    resetDemoData,
    dismissFeedback,
    createModalOpen,
    createModalDepartmentId,
    openCreateModal,
    closeCreateModal,
  };

  return (
    <CommandCentreContext.Provider value={value}>
      {children}
    </CommandCentreContext.Provider>
  );
}

export function useCommandCentre() {
  const ctx = useContext(CommandCentreContext);
  if (!ctx) {
    throw new Error("useCommandCentre must be used within CommandCentreProvider");
  }
  return ctx;
}
