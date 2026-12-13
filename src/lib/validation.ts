import type { CreateInterventionInput } from "@/types/wellbeing";

export interface ValidationErrors {
  departmentId?: string;
  title?: string;
  concernSummary?: string;
  intendedAction?: string;
  ownerName?: string;
  targetDate?: string;
}

export function validateInterventionInput(
  input: CreateInterventionInput,
  validDepartmentIds: string[],
): { valid: boolean; errors: ValidationErrors } {
  const errors: ValidationErrors = {};

  if (!input.departmentId || !validDepartmentIds.includes(input.departmentId)) {
    errors.departmentId = "Please select a valid university department.";
  }

  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    errors.title = "An intervention title is required.";
  } else if (trimmedTitle.length < 6) {
    errors.title = "Title should be at least 6 characters for clear tracking.";
  }

  const trimmedConcern = input.concernSummary.trim();
  if (!trimmedConcern) {
    errors.concernSummary = "Please summarize the departmental pattern or concern being addressed.";
  } else if (trimmedConcern.length < 15) {
    errors.concernSummary = "Provide at least 15 characters describing the concern.";
  }

  const trimmedAction = input.intendedAction.trim();
  if (!trimmedAction) {
    errors.intendedAction = "Please define the intended institutional action.";
  } else if (trimmedAction.length < 15) {
    errors.intendedAction = "Provide at least 15 characters describing the intended action.";
  }

  if (!input.ownerName.trim()) {
    errors.ownerName = "Assign a responsible Dean or support team owner.";
  }

  if (!input.targetDate) {
    errors.targetDate = "Select a target completion date.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.targetDate)) {
    errors.targetDate = "Target date must be in YYYY-MM-DD format.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProgressNote(content: string): string | null {
  const trimmed = content.trim();
  if (!trimmed) {
    return "Enter a progress note before submitting.";
  }
  if (trimmed.length < 5) {
    return "Progress note must be at least 5 characters long.";
  }
  return null;
}
