import { describe, expect, it } from "vitest";
import { DEPARTMENTS } from "@/data/mock-data";
import { validateInterventionInput, validateProgressNote } from "@/lib/validation";

describe("Intervention & Progress Note Validation", () => {
  const validDeptIds = DEPARTMENTS.map((d) => d.id);

  it("rejects empty or incomplete intervention submissions", () => {
    const res = validateInterventionInput(
      {
        departmentId: "",
        title: "abc",
        concernSummary: "too short",
        intendedAction: "short",
        ownerName: "",
        ownerRole: "",
        priority: "High",
        targetDate: "",
      },
      validDeptIds,
    );

    expect(res.valid).toBe(false);
    expect(res.errors.departmentId).toBeDefined();
    expect(res.errors.title).toBeDefined();
    expect(res.errors.concernSummary).toBeDefined();
    expect(res.errors.intendedAction).toBeDefined();
    expect(res.errors.ownerName).toBeDefined();
    expect(res.errors.targetDate).toBeDefined();
  });

  it("accepts a complete, valid intervention submission", () => {
    const res = validateInterventionInput(
      {
        departmentId: "dept-eng",
        title: "Add supplemental Tuesday/Thursday triage hours",
        concernSummary:
          "Engineering & Computing referral volume rose +67.3% over H1 with 28-day waits.",
        intendedAction:
          "Coordinate embedded drop-in triage coverage with Prof. Maya Lin and central advisors.",
        ownerName: "Prof. Maya Lin",
        ownerRole: "Dean, Engineering & Computing",
        priority: "High",
        targetDate: "2026-12-28",
      },
      validDeptIds,
    );

    expect(res.valid).toBe(true);
    expect(Object.keys(res.errors)).toHaveLength(0);
  });

  it("rejects blank or overly short progress notes and accepts valid ones", () => {
    expect(validateProgressNote("   ")).toBeTruthy();
    expect(validateProgressNote("ok")).toBeTruthy();
    expect(validateProgressNote("Confirmed extra drop-in room booking with Dean.")).toBeNull();
  });
});
