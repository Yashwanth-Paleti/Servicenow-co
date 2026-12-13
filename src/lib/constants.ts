import type {
  AcademicMilestone,
  ConcernStatus,
  InterventionPriority,
  InterventionStatus,
  RoleId,
  UserPersona,
} from "@/types/wellbeing";

export const APP_TITLE = "Registrar Command Centre";
export const CHALLENGE_TRACK_LABEL = "ServiceNow Virtual Co-Innovation Day • Track 05";

/**
 * Challenge scenario reference benchmarks stated in the problem brief.
 * Displayed separately from or reconciled transparently against illustrative mock data.
 */
export const CHALLENGE_SCENARIO_BENCHMARKS = {
  totalDepartments: 12,
  referralRisePercent: 40,
  averageFirstAppointmentWaitDays: 21,
  averageFirstAppointmentWaitLabel: "~3 weeks",
  referenceDateIso: "2026-12-12",
} as const;

/**
 * Transparent, explainable thresholds used to classify departmental concern status.
 * No hidden or arbitrary risk scores are used anywhere in the platform.
 */
export const CLASSIFICATION_THRESHOLDS = {
  priorityReview: {
    referralChangePct: 45,
    waitDays: 25,
    capacityUtilizationPct: 90,
  },
  elevatedWatch: {
    referralChangePct: 30,
    waitDays: 19,
    capacityUtilizationPct: 78,
  },
} as const;

export const CONCERN_STATUS_META: Record<
  ConcernStatus,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    dotClass: string;
    description: string;
  }
> = {
  priority_review: {
    label: "Priority Review",
    shortLabel: "Priority",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-600",
    description:
      "Referral growth ≥ 45%, first-appointment wait ≥ 25 days, or support capacity ≥ 90%. Requires immediate Registrar & Dean review.",
  },
  elevated_watch: {
    label: "Elevated Watch",
    shortLabel: "Watch",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
    description:
      "Referral growth 30–44.9%, wait time 19–24.9 days, or capacity 78–89.9%. Monitor capacity and assessment cycles.",
  },
  stable: {
    label: "Within Capacity",
    shortLabel: "Stable",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    dotClass: "bg-teal-600",
    description:
      "Referral activity and first-appointment wait times remain below elevated review thresholds.",
  },
};

export const INTERVENTION_STATUS_META: Record<
  InterventionStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  Pending: {
    label: "Pending",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    dotClass: "bg-slate-500",
  },
  "In Progress": {
    label: "In Progress",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    dotClass: "bg-sky-600",
  },
  "Under Review": {
    label: "Under Review",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
  Completed: {
    label: "Completed",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    dotClass: "bg-teal-600",
  },
};

export const INTERVENTION_PRIORITY_META: Record<
  InterventionPriority,
  {
    label: string;
    badgeClass: string;
  }
> = {
  High: {
    label: "High Priority",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
  Medium: {
    label: "Medium Priority",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Standard: {
    label: "Standard",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const USER_PERSONAS: Record<RoleId, UserPersona> = {
  registrar: {
    id: "registrar",
    title: "University Registrar",
    name: "Dr. Eleanor Vance",
    scopeDescription:
      "Primary operational lead: monitors all 12 departments, investigates emerging patterns, initiates and tracks coordinated interventions.",
  },
  vc: {
    id: "vc",
    title: "Vice-Chancellor",
    name: "Prof. Alistair Thorne",
    scopeDescription:
      "Executive leadership view: reviews institutional posture, cross-faculty trends, and strategic intervention outcomes.",
  },
  dean: {
    id: "dean",
    title: "Faculty Dean",
    name: "Departmental Leadership",
    scopeDescription:
      "Departmental view: reviews signals for the selected department, updates assigned interventions, and posts progress notes.",
  },
};

export const STORAGE_KEY = "registrar-command-centre-state-v1";

export const SUPPORT_TEAM_OWNERS = [
  "Central Student Wellbeing & Triage Team",
  "Academic Registry & Mitigating Circumstances Office",
  "Postgraduate & Research Support Hub",
  "Clinical Placement Liaison Team",
] as const;

export const ACADEMIC_CALENDAR_MILESTONES: AcademicMilestone[] = [
  {
    period: "2026-09",
    periodLabel: "Sep 2026",
    label: "Autumn Intake & Transition",
    shortLabel: "Intake",
  },
  {
    period: "2026-10",
    periodLabel: "Oct 2026",
    label: "Midterm Assessment Peak",
    shortLabel: "Midterms",
  },
  {
    period: "2026-11",
    periodLabel: "Nov 2026",
    label: "Lab & Clinical Deadlines",
    shortLabel: "Deadlines",
  },
];

export const CAPACITY_LEVER_PRESETS = [
  {
    id: "evening-triage",
    label: "Evening Remote Triage (2x/wk)",
    slots: 16,
  },
  {
    id: "embedded-desk",
    label: "Embedded Dept Drop-in Desk",
    slots: 12,
  },
  {
    id: "assessment-workshops",
    label: "Pre-Assessment Group Workshops",
    slots: 10,
  },
  {
    id: "peer-navigation",
    label: "Peer-Navigation Check-ins",
    slots: 8,
  },
] as const;
