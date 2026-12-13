export type RoleId = "registrar" | "vc" | "dean";

export type ConcernStatus = "priority_review" | "elevated_watch" | "stable";

export type ReportingWindow = "6m" | "12m" | "3m";

export type InterventionStatus =
  | "Pending"
  | "In Progress"
  | "Under Review"
  | "Completed";

export type InterventionPriority = "High" | "Medium" | "Standard";

export interface UserPersona {
  id: RoleId;
  title: string;
  name: string;
  scopeDescription: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  facultyGroup: string;
  deanName: string;
  deanEmail: string;
  supportLiaison: string;
  studentCohortSize: number;
  /** Non-diagnostic contextual notes about the department's support setup */
  supportContextNote: string;
}

export interface MonthlyObservation {
  departmentId: string;
  /** Format: YYYY-MM, e.g. "2026-01" */
  period: string;
  /** Display label, e.g. "Jan 2026" */
  periodLabel: string;
  /** Aggregated non-identifiable referral count for the month */
  referralCount: number;
  /** Average days waited for first wellbeing appointment */
  avgWaitDays: number;
  /** Aggregated academic extension / mitigation requests (count) */
  extensionRequests: number;
  /** Aggregated advisory drop-in / triage sessions attended (count) */
  advisoryDropIns: number;
  /** Percentage of departmental pastoral/counselling capacity utilized (0-100+) */
  capacityUtilizationPct: number;
}

export interface ClassificationCriterion {
  metric: string;
  observed: string;
  threshold: string;
  triggered: boolean;
}

export interface DepartmentAnalyticsSummary {
  department: Department;
  status: ConcernStatus;
  statusLabel: string;
  triggeredCriteria: ClassificationCriterion[];
  currentPeriodReferrals: number;
  baselinePeriodReferrals: number;
  referralChangePct: number;
  monthOverMonthChangePct: number;
  latestMonthReferrals: number;
  previousMonthReferrals: number;
  latestWaitDays: number;
  periodAvgWaitDays: number;
  waitDaysDeltaVsInstitution: number;
  latestCapacityPct: number;
  extensionRequestsLatest: number;
  advisoryDropInsLatest: number;
  activeInterventionCount: number;
  observations: MonthlyObservation[];
}

export interface InstitutionalSummary {
  totalDepartments: number;
  priorityReviewCount: number;
  elevatedWatchCount: number;
  stableCount: number;
  attentionRequiredCount: number;
  currentPeriodReferrals: number;
  baselinePeriodReferrals: number;
  referralChangePct: number;
  avgWaitDays: number;
  avgWaitWeeks: number;
  activeInterventionsCount: number;
  pendingInterventionsCount: number;
  inProgressInterventionsCount: number;
  completedInterventionsCount: number;
  overdueInterventionsCount: number;
}

export interface InstitutionalMonthlyPoint {
  period: string;
  periodLabel: string;
  totalReferrals: number;
  avgWaitDays: number;
  totalExtensionRequests: number;
  avgCapacityPct: number;
}

export interface InstitutionalInsight {
  id: string;
  departmentId: string | null;
  title: string;
  signalType: "Increased referral activity" | "Support capacity concern" | "Emerging pattern" | "Coordinated review";
  severity: ConcernStatus;
  summary: string;
  suggestedHumanReview: string;
  detectedPeriod: string;
}

export interface ProgressNote {
  id: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  content: string;
  statusSnapshot?: InterventionStatus;
}

export interface InterventionHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export interface AcademicMilestone {
  period: string;
  periodLabel: string;
  label: string;
  shortLabel: string;
}

export interface InterventionImpactEstimate {
  currentWaitDays: number;
  projectedWaitDays: number;
  estimatedDaysReduced: number;
  addedMonthlySlots: number;
  capacityReliefPct: number;
}

export interface Intervention {
  id: string;
  departmentId: string;
  title: string;
  concernSummary: string;
  intendedAction: string;
  ownerName: string;
  ownerRole: string;
  priority: InterventionPriority;
  status: InterventionStatus;
  targetDate: string; // YYYY-MM-DD
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
  createdByRole: RoleId;
  estimatedMonthlySlots?: number;
  workflowRef?: string;
  progressNotes: ProgressNote[];
  history: InterventionHistoryEntry[];
}

export interface ForecastPoint {
  period: string;
  periodLabel: string;
  /** Historical actual/mock wait days (present for historical months) */
  historicalWaitDays?: number;
  /** Projected wait days if no further action is taken */
  unaddressedWaitDays: number;
  /** Projected wait days accounting for staged/active/completed interventions */
  mitigatedWaitDays: number;
}

export interface DepartmentForecast {
  departmentId: string;
  departmentCode: string;
  departmentName: string;
  deanName: string;
  status: ConcernStatus;
  latestWaitDays: number;
  unaddressed90dWaitDays: number;
  mitigatedWaitDays: number;
  estimatedDaysSaved: number;
  stagedMonthlySlots: number;
  coverageState: "uncovered_risk" | "mitigated" | "stable";
  forecastReason: string;
}

export interface InstitutionalForecastSummary {
  baselineWaitDays: number;
  projectedCurrentWaitDays: number;
  waitDaysReduced: number;
  unaddressed90dWaitDays: number;
  mitigated90dWaitDays: number;
  totalStagedSlots: number;
  uncoveredPriorityCount: number;
  uncoveredAttentionCount: number;
  mitigatedDepartmentsCount: number;
  trajectorySeries: ForecastPoint[];
  departmentForecasts: DepartmentForecast[];
}

export interface CreateInterventionInput {
  departmentId: string;
  title: string;
  concernSummary: string;
  intendedAction: string;
  ownerName: string;
  ownerRole: string;
  priority: InterventionPriority;
  targetDate: string;
  estimatedMonthlySlots?: number;
}
