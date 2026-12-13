import {
  CHALLENGE_SCENARIO_BENCHMARKS,
  CLASSIFICATION_THRESHOLDS,
  CONCERN_STATUS_META,
} from "@/lib/constants";
import {
  DEPARTMENTS,
  MONTHLY_OBSERVATIONS,
  REPORTING_PERIODS,
} from "@/data/mock-data";
import type {
  ClassificationCriterion,
  ConcernStatus,
  Department,
  DepartmentAnalyticsSummary,
  DepartmentForecast,
  ForecastPoint,
  InstitutionalForecastSummary,
  InstitutionalMonthlyPoint,
  InstitutionalSummary,
  Intervention,
  InterventionImpactEstimate,
  MonthlyObservation,
  ReportingWindow,
} from "@/types/wellbeing";

export function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function calculatePercentChange(current: number, baseline: number): number {
  if (baseline <= 0) return current > 0 ? 100 : 0;
  return roundToOneDecimal(((current - baseline) / baseline) * 100);
}

/**
 * Explainable, transparent classification logic based on documented thresholds.
 * Evaluates referral growth %, first-appointment wait days, and support capacity utilization.
 */
export function classifyDepartmentConcern(
  referralChangePct: number,
  latestWaitDays: number,
  latestCapacityPct: number,
): {
  status: ConcernStatus;
  triggeredCriteria: ClassificationCriterion[];
} {
  const priorityCriteria: ClassificationCriterion[] = [
    {
      metric: "Referral Growth (vs H1 Baseline)",
      observed: `${referralChangePct > 0 ? "+" : ""}${referralChangePct.toFixed(1)}%`,
      threshold: `≥ +${CLASSIFICATION_THRESHOLDS.priorityReview.referralChangePct}%`,
      triggered: referralChangePct >= CLASSIFICATION_THRESHOLDS.priorityReview.referralChangePct,
    },
    {
      metric: "First-Appointment Wait Time",
      observed: `${latestWaitDays} days`,
      threshold: `≥ ${CLASSIFICATION_THRESHOLDS.priorityReview.waitDays} days`,
      triggered: latestWaitDays >= CLASSIFICATION_THRESHOLDS.priorityReview.waitDays,
    },
    {
      metric: "Support Capacity Utilization",
      observed: `${latestCapacityPct}%`,
      threshold: `≥ ${CLASSIFICATION_THRESHOLDS.priorityReview.capacityUtilizationPct}%`,
      triggered: latestCapacityPct >= CLASSIFICATION_THRESHOLDS.priorityReview.capacityUtilizationPct,
    },
  ];

  if (priorityCriteria.some((c) => c.triggered)) {
    return { status: "priority_review", triggeredCriteria: priorityCriteria };
  }

  const watchCriteria: ClassificationCriterion[] = [
    {
      metric: "Referral Growth (vs H1 Baseline)",
      observed: `${referralChangePct > 0 ? "+" : ""}${referralChangePct.toFixed(1)}%`,
      threshold: `≥ +${CLASSIFICATION_THRESHOLDS.elevatedWatch.referralChangePct}%`,
      triggered: referralChangePct >= CLASSIFICATION_THRESHOLDS.elevatedWatch.referralChangePct,
    },
    {
      metric: "First-Appointment Wait Time",
      observed: `${latestWaitDays} days`,
      threshold: `≥ ${CLASSIFICATION_THRESHOLDS.elevatedWatch.waitDays} days`,
      triggered: latestWaitDays >= CLASSIFICATION_THRESHOLDS.elevatedWatch.waitDays,
    },
    {
      metric: "Support Capacity Utilization",
      observed: `${latestCapacityPct}%`,
      threshold: `≥ ${CLASSIFICATION_THRESHOLDS.elevatedWatch.capacityUtilizationPct}%`,
      triggered: latestCapacityPct >= CLASSIFICATION_THRESHOLDS.elevatedWatch.capacityUtilizationPct,
    },
  ];

  if (watchCriteria.some((c) => c.triggered)) {
    return { status: "elevated_watch", triggeredCriteria: watchCriteria };
  }

  return { status: "stable", triggeredCriteria: watchCriteria };
}

export function isInterventionOverdue(
  intervention: Intervention,
  referenceDateIso: string = CHALLENGE_SCENARIO_BENCHMARKS.referenceDateIso,
): boolean {
  if (intervention.status === "Completed") return false;
  return intervention.targetDate < referenceDateIso;
}

export function getObservationsForWindow(
  observations: MonthlyObservation[],
  windowSize: ReportingWindow,
): MonthlyObservation[] {
  const sorted = [...observations].sort((a, b) => a.period.localeCompare(b.period));
  if (windowSize === "3m") return sorted.slice(-3);
  if (windowSize === "6m") return sorted.slice(-6);
  return sorted;
}

export function computeDepartmentSummary(
  department: Department,
  allObservations: MonthlyObservation[],
  interventions: Intervention[],
  institutionalAvgWaitDays: number,
  windowSize: ReportingWindow = "12m",
): DepartmentAnalyticsSummary {
  const deptObs = allObservations
    .filter((o) => o.departmentId === department.id)
    .sort((a, b) => a.period.localeCompare(b.period));

  // H1 (first 6 months) vs H2 (latest 6 months) for coherent institutional baseline comparison
  const baselineSlice = deptObs.slice(0, 6);
  const currentSlice = deptObs.slice(-6);

  const baselinePeriodReferrals = baselineSlice.reduce((sum, o) => sum + o.referralCount, 0);
  const currentPeriodReferrals = currentSlice.reduce((sum, o) => sum + o.referralCount, 0);
  const referralChangePct = calculatePercentChange(currentPeriodReferrals, baselinePeriodReferrals);

  const latest = deptObs[deptObs.length - 1];
  const previous = deptObs[deptObs.length - 2] ?? latest;

  const latestMonthReferrals = latest?.referralCount ?? 0;
  const previousMonthReferrals = previous?.referralCount ?? 0;
  const monthOverMonthChangePct = calculatePercentChange(
    latestMonthReferrals,
    previousMonthReferrals,
  );

  const latestWaitDays = latest?.avgWaitDays ?? 0;
  const latestCapacityPct = latest?.capacityUtilizationPct ?? 0;

  const windowedObs = getObservationsForWindow(deptObs, windowSize);
  const periodAvgWaitDays =
    windowedObs.length > 0
      ? roundToOneDecimal(
          windowedObs.reduce((sum, o) => sum + o.avgWaitDays, 0) / windowedObs.length,
        )
      : 0;

  const { status, triggeredCriteria } = classifyDepartmentConcern(
    referralChangePct,
    latestWaitDays,
    latestCapacityPct,
  );

  const activeInterventionCount = interventions.filter(
    (inv) => inv.departmentId === department.id && inv.status !== "Completed",
  ).length;

  return {
    department,
    status,
    statusLabel: CONCERN_STATUS_META[status].label,
    triggeredCriteria,
    currentPeriodReferrals,
    baselinePeriodReferrals,
    referralChangePct,
    monthOverMonthChangePct,
    latestMonthReferrals,
    previousMonthReferrals,
    latestWaitDays,
    periodAvgWaitDays,
    waitDaysDeltaVsInstitution: roundToOneDecimal(latestWaitDays - institutionalAvgWaitDays),
    latestCapacityPct,
    extensionRequestsLatest: latest?.extensionRequests ?? 0,
    advisoryDropInsLatest: latest?.advisoryDropIns ?? 0,
    activeInterventionCount,
    observations: windowedObs,
  };
}

export function computeInstitutionalMonthlySeries(
  allObservations: MonthlyObservation[] = MONTHLY_OBSERVATIONS,
  windowSize: ReportingWindow = "12m",
): InstitutionalMonthlyPoint[] {
  const periods =
    windowSize === "3m"
      ? REPORTING_PERIODS.slice(-3)
      : windowSize === "6m"
        ? REPORTING_PERIODS.slice(-6)
        : REPORTING_PERIODS;

  return periods.map(({ period, periodLabel }) => {
    const monthObs = allObservations.filter((o) => o.period === period);
    const totalReferrals = monthObs.reduce((sum, o) => sum + o.referralCount, 0);
    const avgWaitDays =
      monthObs.length > 0
        ? roundToOneDecimal(
            monthObs.reduce((sum, o) => sum + o.avgWaitDays, 0) / monthObs.length,
          )
        : 0;
    const totalExtensionRequests = monthObs.reduce((sum, o) => sum + o.extensionRequests, 0);
    const avgCapacityPct =
      monthObs.length > 0
        ? roundToOneDecimal(
            monthObs.reduce((sum, o) => sum + o.capacityUtilizationPct, 0) / monthObs.length,
          )
        : 0;

    return {
      period,
      periodLabel,
      totalReferrals,
      avgWaitDays,
      totalExtensionRequests,
      avgCapacityPct,
    };
  });
}

export function computeAllDepartmentSummaries(
  interventions: Intervention[],
  windowSize: ReportingWindow = "12m",
  departments: Department[] = DEPARTMENTS,
  observations: MonthlyObservation[] = MONTHLY_OBSERVATIONS,
): DepartmentAnalyticsSummary[] {
  const monthlySeries = computeInstitutionalMonthlySeries(observations, "12m");
  const latestInstWait = monthlySeries[monthlySeries.length - 1]?.avgWaitDays ?? 21;

  return departments.map((dept) =>
    computeDepartmentSummary(dept, observations, interventions, latestInstWait, windowSize),
  );
}

export function computeInstitutionalSummary(
  interventions: Intervention[],
  departmentSummaries?: DepartmentAnalyticsSummary[],
  observations: MonthlyObservation[] = MONTHLY_OBSERVATIONS,
): InstitutionalSummary {
  const summaries =
    departmentSummaries ?? computeAllDepartmentSummaries(interventions, "12m");

  const baselinePeriodReferrals = summaries.reduce(
    (sum, s) => sum + s.baselinePeriodReferrals,
    0,
  );
  const currentPeriodReferrals = summaries.reduce(
    (sum, s) => sum + s.currentPeriodReferrals,
    0,
  );
  const referralChangePct = calculatePercentChange(
    currentPeriodReferrals,
    baselinePeriodReferrals,
  );

  const monthlySeries = computeInstitutionalMonthlySeries(observations, "12m");
  const avgWaitDays = monthlySeries[monthlySeries.length - 1]?.avgWaitDays ?? 0;
  const avgWaitWeeks = roundToOneDecimal(avgWaitDays / 7);

  const priorityReviewCount = summaries.filter((s) => s.status === "priority_review").length;
  const elevatedWatchCount = summaries.filter((s) => s.status === "elevated_watch").length;
  const stableCount = summaries.filter((s) => s.status === "stable").length;

  const activeInterventionsCount = interventions.filter((i) => i.status !== "Completed").length;
  const pendingInterventionsCount = interventions.filter((i) => i.status === "Pending").length;
  const inProgressInterventionsCount = interventions.filter(
    (i) => i.status === "In Progress" || i.status === "Under Review",
  ).length;
  const completedInterventionsCount = interventions.filter(
    (i) => i.status === "Completed",
  ).length;
  const overdueInterventionsCount = interventions.filter((i) =>
    isInterventionOverdue(i),
  ).length;

  return {
    totalDepartments: summaries.length,
    priorityReviewCount,
    elevatedWatchCount,
    stableCount,
    attentionRequiredCount: priorityReviewCount + elevatedWatchCount,
    currentPeriodReferrals,
    baselinePeriodReferrals,
    referralChangePct,
    avgWaitDays,
    avgWaitWeeks,
    activeInterventionsCount,
    pendingInterventionsCount,
    inProgressInterventionsCount,
    completedInterventionsCount,
    overdueInterventionsCount,
  };
}

export function getSuggestedReviewAreas(summary: DepartmentAnalyticsSummary): string[] {
  const areas: string[] = [];

  if (summary.referralChangePct >= 45) {
    areas.push(
      `Referral activity increased +${summary.referralChangePct.toFixed(1)}% over the H1 baseline. Review cohort workload schedules and assessment timing with ${summary.department.deanName}.`,
    );
  } else if (summary.referralChangePct >= 30) {
    areas.push(
      `Referral volume grew +${summary.referralChangePct.toFixed(1)}% above H1 baseline. Verify whether early-term signposting is reaching high-demand student groups.`,
    );
  }

  if (summary.latestWaitDays >= 24) {
    areas.push(
      `First-appointment waiting time (${summary.latestWaitDays} days) exceeds the institutional mean by ${summary.waitDaysDeltaVsInstitution.toFixed(1)} days. Consider supplemental triage slots or temporary advisor reallocation.`,
    );
  } else if (summary.latestWaitDays >= 19) {
    areas.push(
      `Average waiting time (${summary.latestWaitDays} days) is approaching 3+ weeks. Review booking bottlenecks and non-standard timetable constraints.`,
    );
  }

  if (summary.latestCapacityPct >= 88) {
    areas.push(
      `Estimated support capacity utilization is at ${summary.latestCapacityPct}%. Evaluate pastoral liaison coverage and cross-team overflow options.`,
    );
  }

  if (summary.extensionRequestsLatest >= 30) {
    areas.push(
      `Aggregated academic extension requests (${summary.extensionRequestsLatest} in Dec 2026) represent an elevated administrative signal worth reviewing alongside Academic Registry.`,
    );
  }

  if (areas.length === 0) {
    areas.push(
      "Current referral growth and appointment wait times are within capacity thresholds. Maintain routine monthly check-ins with the departmental support liaison.",
    );
  }

  return areas;
}

/**
 * Transparent capacity-relief planning estimate.
 * Computes illustrative wait-time relief from adding monthly triage slots relative to current monthly referrals.
 */
export function estimateInterventionImpact(
  latestMonthReferrals: number,
  latestWaitDays: number,
  addedMonthlySlots: number,
): InterventionImpactEstimate {
  const safeSlots = Math.max(0, addedMonthlySlots);
  const safeReferrals = Math.max(1, latestMonthReferrals);
  if (safeSlots === 0 || latestWaitDays <= 0) {
    return {
      currentWaitDays: latestWaitDays,
      projectedWaitDays: latestWaitDays,
      estimatedDaysReduced: 0,
      addedMonthlySlots: safeSlots,
      capacityReliefPct: 0,
    };
  }

  const ratio = safeReferrals / (safeReferrals + safeSlots);
  // Floor at 7 days so estimates remain grounded in realistic intake scheduling
  const projectedWaitDays = Math.max(7, Math.round(latestWaitDays * ratio));
  const estimatedDaysReduced = Math.max(0, latestWaitDays - projectedWaitDays);
  const capacityReliefPct = roundToOneDecimal((safeSlots / safeReferrals) * 100);

  return {
    currentWaitDays: latestWaitDays,
    projectedWaitDays,
    estimatedDaysReduced,
    addedMonthlySlots: safeSlots,
    capacityReliefPct,
  };
}

export function formatExecutiveBrief(
  summary: InstitutionalSummary,
  topDepartment: DepartmentAnalyticsSummary | undefined,
): string {
  const lines = [
    "REGISTRAR COMMAND CENTRE — INSTITUTIONAL WELLBEING BRIEF (DEC 2026)",
    `• Scope: ${summary.totalDepartments} departments monitored (Illustrative Mock Data)`,
    `• Referral Trend: +${summary.referralChangePct.toFixed(1)}% H2 vs H1 (${summary.currentPeriodReferrals} vs ${summary.baselinePeriodReferrals})`,
    `• Typical Wait: ${summary.avgWaitWeeks.toFixed(1)} weeks (${summary.avgWaitDays.toFixed(1)} days mean)`,
    `• Priority Posture: ${summary.priorityReviewCount} Priority Review, ${summary.elevatedWatchCount} Elevated Watch`,
  ];
  if (topDepartment) {
    lines.push(
      `• Top Signal: ${topDepartment.department.name} (+${topDepartment.referralChangePct.toFixed(1)}%, ${topDepartment.latestWaitDays}d wait, ${topDepartment.activeInterventionCount} active actions)`,
    );
  }
  lines.push(
    `• Coordinated Actions: ${summary.activeInterventionsCount} active, ${summary.completedInterventionsCount} completed, ${summary.overdueInterventionsCount} overdue`,
  );
  return lines.join("\n");
}

function getInterventionRealizationWeight(status: Intervention["status"]): number {
  if (status === "Completed") return 1.0;
  if (status === "In Progress" || status === "Under Review") return 0.75;
  return 0.5; // Pending (staged)
}

/**
 * Computes an explainable 90-day predictive trajectory per department and institution-wide,
 * comparing an unaddressed velocity baseline against the effect of active/staged interventions.
 */
export function computeInstitutionalForecast(
  summaries: DepartmentAnalyticsSummary[],
  interventions: Intervention[],
  monthlySeries: InstitutionalMonthlyPoint[],
): InstitutionalForecastSummary {
  const departmentForecasts: DepartmentForecast[] = summaries.map((s) => {
    const obs = s.observations;
    const recentSlice = obs.slice(-4);
    const firstRecent = recentSlice[0]?.avgWaitDays ?? s.latestWaitDays;
    const lastRecent = recentSlice[recentSlice.length - 1]?.avgWaitDays ?? s.latestWaitDays;
    const monthlyWaitVelocity =
      recentSlice.length > 1
        ? (lastRecent - firstRecent) / (recentSlice.length - 1)
        : 0.5;

    // Unaddressed 90-day projection (trailing 3-month velocity * 3 months, bounded cleanly)
    const unaddressed90dWaitDays = Math.min(
      36,
      Math.max(s.latestWaitDays, Math.round(s.latestWaitDays + Math.max(0.5, monthlyWaitVelocity) * 2.5)),
    );

    const deptInterventions = interventions.filter(
      (inv) => inv.departmentId === s.department.id,
    );

    const stagedMonthlySlots = deptInterventions.reduce(
      (sum, inv) => sum + (inv.estimatedMonthlySlots ?? 10),
      0,
    );

    const effectiveMonthlySlots = deptInterventions.reduce((sum, inv) => {
      const slots = inv.estimatedMonthlySlots ?? 10;
      return sum + slots * getInterventionRealizationWeight(inv.status);
    }, 0);

    const impact = estimateInterventionImpact(
      s.latestMonthReferrals,
      s.latestWaitDays,
      Math.round(effectiveMonthlySlots),
    );

    const hasActiveOrCompleted = deptInterventions.length > 0;
    const coverageState: DepartmentForecast["coverageState"] =
      hasActiveOrCompleted
        ? "mitigated"
        : s.status === "stable"
          ? "stable"
          : "uncovered_risk";

    const forecastReason = hasActiveOrCompleted
      ? `${deptInterventions.length} action(s) staged (+${stagedMonthlySlots} slots/mo): projected ${s.latestWaitDays}d → ~${impact.projectedWaitDays}d`
      : s.status === "stable"
        ? `Within capacity (${s.latestWaitDays}d wait); routine monitoring`
        : `No active intervention — projected to reach ~${unaddressed90dWaitDays}d within 90 days`;

    return {
      departmentId: s.department.id,
      departmentCode: s.department.code,
      departmentName: s.department.name,
      deanName: s.department.deanName,
      status: s.status,
      latestWaitDays: s.latestWaitDays,
      unaddressed90dWaitDays,
      mitigatedWaitDays: impact.projectedWaitDays,
      estimatedDaysSaved: impact.estimatedDaysReduced,
      stagedMonthlySlots,
      coverageState,
      forecastReason,
    };
  });

  const deptCount = Math.max(1, departmentForecasts.length);
  const baselineWaitDays = roundToOneDecimal(
    departmentForecasts.reduce((sum, d) => sum + d.latestWaitDays, 0) / deptCount,
  );
  const projectedCurrentWaitDays = roundToOneDecimal(
    departmentForecasts.reduce((sum, d) => sum + d.mitigatedWaitDays, 0) / deptCount,
  );
  const waitDaysReduced = roundToOneDecimal(
    Math.max(0, baselineWaitDays - projectedCurrentWaitDays),
  );
  const unaddressed90dWaitDays = roundToOneDecimal(
    departmentForecasts.reduce((sum, d) => sum + d.unaddressed90dWaitDays, 0) / deptCount,
  );

  // If interventions continue to cover demand, 90d mitigated wait curves down further toward 14-day target
  const totalStagedSlots = departmentForecasts.reduce(
    (sum, d) => sum + d.stagedMonthlySlots,
    0,
  );
  const mitigated90dWaitDays = roundToOneDecimal(
    Math.max(12, projectedCurrentWaitDays - Math.min(3.5, waitDaysReduced * 0.4)),
  );

  const uncoveredPriorityCount = departmentForecasts.filter(
    (d) => d.coverageState === "uncovered_risk" && d.status === "priority_review",
  ).length;
  const uncoveredAttentionCount = departmentForecasts.filter(
    (d) => d.coverageState === "uncovered_risk",
  ).length;
  const mitigatedDepartmentsCount = departmentForecasts.filter(
    (d) => d.coverageState === "mitigated",
  ).length;

  // Build 6-point trajectory: last 3 historical months (Oct–Dec 2026) + next 3 forecast months (Jan–Mar 2027)
  const tailHistorical = monthlySeries.slice(-3);
  const historicalPoints: ForecastPoint[] = tailHistorical.map((pt) => ({
    period: pt.period,
    periodLabel: pt.periodLabel,
    historicalWaitDays: pt.avgWaitDays,
    unaddressedWaitDays: pt.avgWaitDays,
    mitigatedWaitDays: pt.avgWaitDays,
  }));

  const stepUnaddressed = (unaddressed90dWaitDays - baselineWaitDays) / 3;
  const stepMitigated = (mitigated90dWaitDays - baselineWaitDays) / 3;

  const forecastMonths = [
    { period: "2027-01", periodLabel: "Jan 2027*" },
    { period: "2027-02", periodLabel: "Feb 2027*" },
    { period: "2027-03", periodLabel: "Mar 2027*" },
  ];

  const futurePoints: ForecastPoint[] = forecastMonths.map((fm, idx) => ({
    period: fm.period,
    periodLabel: fm.periodLabel,
    unaddressedWaitDays: roundToOneDecimal(baselineWaitDays + stepUnaddressed * (idx + 1)),
    mitigatedWaitDays: roundToOneDecimal(baselineWaitDays + stepMitigated * (idx + 1)),
  }));

  return {
    baselineWaitDays,
    projectedCurrentWaitDays,
    waitDaysReduced,
    unaddressed90dWaitDays,
    mitigated90dWaitDays,
    totalStagedSlots,
    uncoveredPriorityCount,
    uncoveredAttentionCount,
    mitigatedDepartmentsCount,
    trajectorySeries: [...historicalPoints, ...futurePoints],
    departmentForecasts,
  };
}
