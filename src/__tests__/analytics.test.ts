import { describe, expect, it } from "vitest";
import { DEPARTMENTS, INITIAL_INTERVENTIONS, MONTHLY_OBSERVATIONS } from "@/data/mock-data";
import {
  calculatePercentChange,
  classifyDepartmentConcern,
  computeAllDepartmentSummaries,
  computeInstitutionalForecast,
  computeInstitutionalMonthlySeries,
  computeInstitutionalSummary,
  estimateInterventionImpact,
  formatExecutiveBrief,
  getSuggestedReviewAreas,
  isInterventionOverdue,
} from "@/lib/analytics";
import { CHALLENGE_SCENARIO_BENCHMARKS } from "@/lib/constants";

describe("Wellbeing Analytics & Scenario Coherence", () => {
  it("monitors exactly 12 fictional departments with 12 monthly observations each", () => {
    expect(DEPARTMENTS).toHaveLength(CHALLENGE_SCENARIO_BENCHMARKS.totalDepartments);
    expect(MONTHLY_OBSERVATIONS).toHaveLength(12 * 12);
  });

  it("reconciles institutional referral growth (+40.0%) and average wait (~3 weeks / 21.0 days)", () => {
    const summaries = computeAllDepartmentSummaries(INITIAL_INTERVENTIONS, "12m");
    const institutional = computeInstitutionalSummary(INITIAL_INTERVENTIONS, summaries);

    expect(institutional.totalDepartments).toBe(12);
    expect(institutional.baselinePeriodReferrals).toBe(1000);
    expect(institutional.currentPeriodReferrals).toBe(1400);
    expect(institutional.referralChangePct).toBe(40);
    expect(institutional.avgWaitDays).toBe(21);
    expect(institutional.avgWaitWeeks).toBe(3);
  });

  it("classifies departments transparently using documented thresholds", () => {
    const priority = classifyDepartmentConcern(50, 26, 91);
    expect(priority.status).toBe("priority_review");
    expect(priority.triggeredCriteria.every((c) => c.triggered)).toBe(true);

    const watch = classifyDepartmentConcern(35, 20, 80);
    expect(watch.status).toBe("elevated_watch");

    const stable = classifyDepartmentConcern(15, 16, 65);
    expect(stable.status).toBe("stable");
  });

  it("identifies the 3 Priority Review, 4 Elevated Watch, and 5 Stable departments", () => {
    const summaries = computeAllDepartmentSummaries(INITIAL_INTERVENTIONS, "12m");
    const institutional = computeInstitutionalSummary(INITIAL_INTERVENTIONS, summaries);

    expect(institutional.priorityReviewCount).toBe(3);
    expect(institutional.elevatedWatchCount).toBe(4);
    expect(institutional.stableCount).toBe(5);
    expect(institutional.attentionRequiredCount).toBe(7);
  });

  it("reflects new and completed interventions accurately in institutional counts", () => {
    const base = computeInstitutionalSummary(INITIAL_INTERVENTIONS);
    expect(base.activeInterventionsCount).toBe(3);
    expect(base.completedInterventionsCount).toBe(1);
    expect(base.overdueInterventionsCount).toBe(1);

    const withNew = [
      ...INITIAL_INTERVENTIONS,
      {
        ...INITIAL_INTERVENTIONS[0],
        id: "INT-2026-999",
        departmentId: "dept-eng",
        status: "Pending" as const,
        targetDate: "2026-12-30",
      },
    ];
    const updated = computeInstitutionalSummary(withNew);
    expect(updated.activeInterventionsCount).toBe(4);
    expect(updated.pendingInterventionsCount).toBe(2);
  });

  it("detects overdue interventions only when not Completed and targetDate < reference date", () => {
    expect(
      isInterventionOverdue({
        ...INITIAL_INTERVENTIONS[1], // 2026-12-05, Pending
      }),
    ).toBe(true);

    expect(
      isInterventionOverdue({
        ...INITIAL_INTERVENTIONS[1],
        status: "Completed",
      }),
    ).toBe(false);
  });

  it("slices institutional monthly series correctly across 3M, 6M, and 12M windows", () => {
    expect(computeInstitutionalMonthlySeries(MONTHLY_OBSERVATIONS, "3m")).toHaveLength(3);
    expect(computeInstitutionalMonthlySeries(MONTHLY_OBSERVATIONS, "6m")).toHaveLength(6);
    expect(computeInstitutionalMonthlySeries(MONTHLY_OBSERVATIONS, "12m")).toHaveLength(12);
  });

  it("produces non-diagnostic human-review suggestions for high-concern departments", () => {
    const summaries = computeAllDepartmentSummaries(INITIAL_INTERVENTIONS, "12m");
    const eng = summaries.find((s) => s.department.id === "dept-eng");
    expect(eng).toBeDefined();
    const suggestions = getSuggestedReviewAreas(eng!);
    expect(suggestions.length).toBeGreaterThanOrEqual(3);
    expect(suggestions.join(" ")).not.toMatch(/diagnos|disorder|illness/i);
  });

  it("handles zero-baseline percentage calculation safely", () => {
    expect(calculatePercentChange(10, 0)).toBe(100);
    expect(calculatePercentChange(0, 0)).toBe(0);
  });

  it("estimates capacity relief and projected wait-time reduction transparently", () => {
    const est = estimateInterventionImpact(37, 28, 16);
    expect(est.projectedWaitDays).toBe(20);
    expect(est.estimatedDaysReduced).toBe(8);
    expect(est.capacityReliefPct).toBe(43.2);

    const zeroEst = estimateInterventionImpact(37, 28, 0);
    expect(zeroEst.projectedWaitDays).toBe(28);
    expect(zeroEst.estimatedDaysReduced).toBe(0);
  });

  it("formats a concise executive brief matching institutional benchmarks", () => {
    const summaries = computeAllDepartmentSummaries(INITIAL_INTERVENTIONS, "12m");
    const institutional = computeInstitutionalSummary(INITIAL_INTERVENTIONS, summaries);
    const eng = summaries.find((s) => s.department.id === "dept-eng");
    const brief = formatExecutiveBrief(institutional, eng);

    expect(brief).toContain("12 departments monitored");
    expect(brief).toContain("+40.0%");
    expect(brief).toContain("3.0 weeks");
    expect(brief).toContain("Engineering & Computing");
  });

  it("computes 90-day forecast showing unaddressed climb vs intervention-mitigated wait reduction", () => {
    const summaries = computeAllDepartmentSummaries(INITIAL_INTERVENTIONS, "12m");
    const monthlySeries = computeInstitutionalMonthlySeries(MONTHLY_OBSERVATIONS, "12m");
    const forecastBefore = computeInstitutionalForecast(
      summaries,
      INITIAL_INTERVENTIONS,
      monthlySeries,
    );

    expect(forecastBefore.baselineWaitDays).toBe(21);
    expect(forecastBefore.projectedCurrentWaitDays).toBeLessThan(
      forecastBefore.baselineWaitDays,
    );
    expect(forecastBefore.unaddressed90dWaitDays).toBeGreaterThan(
      forecastBefore.baselineWaitDays,
    );
    expect(forecastBefore.mitigated90dWaitDays).toBeLessThan(
      forecastBefore.unaddressed90dWaitDays,
    );
    expect(forecastBefore.uncoveredPriorityCount).toBe(2); // ENG and PSY
    expect(forecastBefore.trajectorySeries).toHaveLength(6);

    // Adding an intervention on ENG reduces uncoveredPriorityCount and lowers projected wait
    const withEngAction = [
      ...INITIAL_INTERVENTIONS,
      {
        ...INITIAL_INTERVENTIONS[0],
        id: "INT-2026-005",
        departmentId: "dept-eng",
        status: "In Progress" as const,
        estimatedMonthlySlots: 16,
      },
    ];
    const forecastAfter = computeInstitutionalForecast(
      summaries,
      withEngAction,
      monthlySeries,
    );
    expect(forecastAfter.uncoveredPriorityCount).toBe(1);
    expect(forecastAfter.projectedCurrentWaitDays).toBeLessThan(
      forecastBefore.projectedCurrentWaitDays,
    );
  });
});
