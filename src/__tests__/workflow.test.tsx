import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  CommandCentreProvider,
  useCommandCentre,
} from "@/context/CommandCentreContext";
import { STORAGE_KEY } from "@/lib/constants";

// React 19 act() environment flag for JSDOM
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

type ContextSnapshot = ReturnType<typeof useCommandCentre>;

function ContextHarness({
  onUpdate,
}: {
  onUpdate: (ctx: ContextSnapshot) => void;
}) {
  const ctx = useCommandCentre();
  React.useEffect(() => {
    onUpdate(ctx);
  });
  return null;
}

describe("Registrar Command Centre End-to-End Workflow", () => {
  let container: HTMLDivElement;
  let root: Root;
  let latestCtx: ContextSnapshot;

  beforeEach(() => {
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <CommandCentreProvider>
          <ContextHarness
            onUpdate={(ctx) => {
              latestCtx = ctx;
            }}
          />
        </CommandCentreProvider>,
      );
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    window.localStorage.clear();
  });

  it("executes the full Registrar demonstration journey with persistence and reset", () => {
    // 1. Verify initial Institutional Overview metrics
    expect(latestCtx.activeRole).toBe("registrar");
    expect(latestCtx.institutionalSummary.totalDepartments).toBe(12);
    expect(latestCtx.institutionalSummary.referralChangePct).toBe(40);
    expect(latestCtx.institutionalSummary.avgWaitDays).toBe(21);
    expect(latestCtx.institutionalSummary.activeInterventionsCount).toBe(3);

    const engBefore = latestCtx.departmentSummaries.find(
      (s) => s.department.id === "dept-eng",
    );
    expect(engBefore?.status).toBe("priority_review");
    expect(engBefore?.activeInterventionCount).toBe(0);

    // 2. Create intervention for Engineering & Computing
    let createdId = "";
    act(() => {
      const created = latestCtx.createIntervention({
        departmentId: "dept-eng",
        title: "Supplemental lab-cohort triage hours for ENG",
        concernSummary:
          "Engineering referrals grew +67.3% over H1 with 28-day average first-appointment wait.",
        intendedAction:
          "Coordinate Tuesday/Thursday embedded drop-in triage coverage with Prof. Maya Lin.",
        ownerName: "Prof. Maya Lin",
        ownerRole: "Dean, Engineering & Computing",
        priority: "High",
        targetDate: "2026-12-28",
        estimatedMonthlySlots: 16,
      });
      createdId = created.id;
    });

    expect(createdId).toBe("INT-2026-005");
    expect(latestCtx.interventions[0]?.workflowRef).toBe("SN-WB-2026-005");
    expect(latestCtx.interventions[0]?.estimatedMonthlySlots).toBe(16);
    expect(latestCtx.forecastSummary.uncoveredPriorityCount).toBe(1);
    expect(latestCtx.forecastSummary.projectedCurrentWaitDays).toBeLessThan(
      latestCtx.forecastSummary.baselineWaitDays,
    );
    expect(latestCtx.institutionalSummary.activeInterventionsCount).toBe(4);
    expect(
      latestCtx.departmentSummaries.find((s) => s.department.id === "dept-eng")
        ?.activeInterventionCount,
    ).toBe(1);
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain("INT-2026-005");

    // 3. Switch to Dean role, update status & add progress note
    act(() => {
      latestCtx.setActiveRole("dean");
      latestCtx.setActiveDeanDepartmentId("dept-eng");
    });
    expect(latestCtx.currentActorLabel).toBe("Prof. Maya Lin");

    act(() => {
      latestCtx.updateInterventionStatus(
        createdId,
        "In Progress",
        "Confirmed seminar room and advisor rota for Tue/Thu drop-ins.",
      );
    });

    const updated = latestCtx.interventions.find((i) => i.id === createdId);
    expect(updated?.status).toBe("In Progress");
    expect(updated?.progressNotes).toHaveLength(2);
    expect(updated?.history.length).toBeGreaterThanOrEqual(2);
    expect(latestCtx.recentUpdates[0]?.summary).toContain(
      "Confirmed seminar room and advisor rota",
    );

    // 4. Mark completed as Registrar and verify overview counts update
    act(() => {
      latestCtx.setActiveRole("registrar");
      latestCtx.updateInterventionStatus(createdId, "Completed");
    });

    expect(latestCtx.institutionalSummary.activeInterventionsCount).toBe(3);
    expect(latestCtx.institutionalSummary.completedInterventionsCount).toBe(2);

    // 4b. Escalate overdue INT-2026-002 and verify SLA reminder history
    act(() => {
      latestCtx.escalateIntervention("INT-2026-002");
    });
    const escalated = latestCtx.interventions.find((i) => i.id === "INT-2026-002");
    expect(
      escalated?.history.some((h) => h.action === "Dispatched SLA Reminder"),
    ).toBe(true);

    // 5. Reset Demo Data and confirm restoration to baseline
    act(() => {
      latestCtx.resetDemoData();
    });

    expect(latestCtx.interventions).toHaveLength(4);
    expect(latestCtx.interventions.some((i) => i.id === "INT-2026-005")).toBe(
      false,
    );
    expect(latestCtx.institutionalSummary.activeInterventionsCount).toBe(3);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
