# Registrar Command Centre — Wellbeing Intelligence Dashboard

**ServiceNow Virtual Co-Innovation Day — Track 05: Wellbeing Intelligence Dashboard**

A centralized, decision-support web application designed for a mid-sized university facing a +40% rise in student mental-health referrals, fragmented support visibility across 12 departments, and an average first-appointment wait of ~3 weeks (21 days).

> **Responsible Design & Privacy Notice:** All departmental metrics, trends, and observations in this prototype are **illustrative synthetic mock data**. The platform displays aggregated, non-identifiable departmental signals requiring human review — never individual student names, medical/counselling records, or automated diagnoses.

---

## Key Capabilities & Role Hierarchy

- **University Registrar (Primary User — Dr. Eleanor Vance):** Monitors university-wide wellbeing indicators, investigates concerning departmental patterns, creates and assigns coordinated interventions to Deans or support teams, reassigns ownership, and tracks progress to completion.
- **Vice-Chancellor (Prof. Alistair Thorne):** Reviews institutional-level posture, executive briefing summaries, and active intervention coverage.
- **Faculty Deans (Departmental Leadership):** Switches into any of the 12 departmental Dean lenses to review department-specific signals, update assigned interventions, and record progress notes.

### Connected 4-Screen Workflow

1. **Institutional Overview (`/`):** High-level KPI cards (12 departments monitored, +40.0% referral rise, 3.0-week / 21.0-day average wait, live active intervention count), Priority Review callouts ("Where to look first"), 12-month institutional trend chart, clickable department comparison chart, recent signals, and recent intervention updates.
2. **Department Insights (`/departments` & `/departments/[id]`):** Searchable, filterable, sortable table and comparison chart for all 12 departments with transparent classification thresholds (`Priority Review`, `Elevated Watch`, `Within Capacity`), plus a deep-dive investigation view comparing each department's historical trend against the institutional average and suggesting non-diagnostic areas for human review.
3. **Create Intervention (`/interventions/new`):** Validated intervention initiation workflow with department pre-selection from investigation pages, optional signal pre-fill, Dean/support-team assignment, priority, and target date.
4. **Intervention Tracking (`/interventions`):** Master-detail tracking workspace with status summary filters (`Active`, `Pending`, `In Progress / Review`, `Completed`, `Overdue`), inline detail editing, ownership reassignment, status transitions, validated progress notes, and chronological audit history.

---

## Technology Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Charts:** Recharts
- **Icons:** Lucide React
- **Testing:** Vitest + JSDOM
- **Local Persistence:** React Context + `localStorage` (`registrar-command-centre-state-v1`) with an instant **Reset Demo** action in the header

---

## Project Architecture

```text
src/
├── app/
│   ├── layout.tsx                   # Root layout, fonts, CommandCentreProvider, AppShell
│   ├── globals.css                  # Design tokens & global styles
│   ├── page.tsx                     # Screen 1: Institutional Overview
│   ├── departments/
│   │   ├── page.tsx                 # Screen 2a: Department Insights (12-dept comparison & table)
│   │   └── [id]/page.tsx            # Screen 2b: Department Investigation View
│   └── interventions/
│       ├── page.tsx                 # Screen 4: Intervention Tracking & progress workspace
│       └── new/page.tsx             # Screen 3: Intervention Creation & validation workflow
├── components/
│   ├── charts/                      # Recharts visualizations (Institutional, Comparison, Dept History)
│   ├── layout/AppShell.tsx          # Responsive sidebar, header, role switcher, window selector, demo reset
│   └── ui/                          # Reusable KPI cards, status badges, empty states, privacy banner, toasts
├── context/
│   └── CommandCentreContext.tsx     # Centralized state, localStorage persistence, live selectors
├── data/
│   └── mock-data.ts                 # 12 departments, 12-month synthetic series, insights, seed interventions
├── lib/
│   ├── analytics.ts                 # Pure calculation & explainable classification functions
│   ├── constants.ts                 # Scenario benchmarks, thresholds, personas, styling metadata
│   └── validation.ts                # Intervention & progress-note validation rules
├── types/
│   └── wellbeing.ts                 # Strict TypeScript domain interfaces
└── __tests__/
    ├── analytics.test.ts            # Unit tests for scenario math, thresholds, overdue & window logic
    └── validation.test.ts           # Unit tests for intervention & progress note validation
```

---

## Mock Data & Explainable Analytics

- **Scenario Reconciliation:** Across the 12 fictional departments (`Jan–Dec 2026`), baseline H1 (`Jan–Jun`) referrals total `1,000` and current H2 (`Jul–Dec`) referrals total `1,400` (`+40.0%` institutional rise). In `Dec 2026`, the mean first-appointment wait across all 12 departments is `21.0 days` (`3.0 weeks`).
- **Transparent Classification Rules (No Black-Box Scores):**
  - **Priority Review:** H2 referral growth `>= +45%`, OR Dec wait time `>= 25 days`, OR support capacity `>= 90%`.
  - **Elevated Watch:** H2 referral growth `>= +30%`, OR Dec wait time `>= 19 days`, OR support capacity `>= 78%`.
  - **Within Capacity:** Below all Elevated Watch thresholds.

---

## Local Setup & Commands

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Start the local development server
npm run dev

# 3. Run unit & business-logic tests
npm test

# 4. Run TypeScript type checks
npm run typecheck

# 5. Run ESLint
npm run lint

# 6. Build for production
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Live Demonstration Walkthrough

1. **Institutional Overview (`/`):** Review the 4 top KPIs (12 departments, +40.0% referral rise, 3.0 weeks / 21.0 days wait, 3 active interventions) and note the 3 Priority Review departments. Notice `Engineering & Computing (ENG)` currently has `0` active actions.
2. **Department Insights (`/departments`):** Filter or sort the 12 departments, then click **Investigate** on **Engineering & Computing**.
3. **Department Investigation (`/departments/dept-eng`):** Review its +67.3% referral rise, 28-day wait (+7.0d above institutional mean), explainable classification criteria, and suggested areas for human review. Click **Initiate Intervention for ENG**.
4. **Create Intervention (`/interventions/new?departmentId=dept-eng`):** Click **Pre-fill from ENG signals** (or customize the title, concern, intended action, Dean owner `Prof. Maya Lin`, High priority, and target date) and submit.
5. **Intervention Tracking (`/interventions`):** Locate the newly created `INT-2026-005`, transition its status from `Pending` to `In Progress`, add a progress note, and review the updated audit history.
6. **Return to Overview (`/`):** Confirm the Active Interventions KPI incremented from `3` to `4` and the new progress update appears in Recent Progress Updates.
7. **Reset Demo:** Use the **Reset Demo** button in the top header anytime to restore the original baseline state.
