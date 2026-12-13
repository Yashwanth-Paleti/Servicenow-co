import type {
  Department,
  InstitutionalInsight,
  Intervention,
  MonthlyObservation,
} from "@/types/wellbeing";

export const REPORTING_PERIODS: Array<{ period: string; periodLabel: string }> = [
  { period: "2026-01", periodLabel: "Jan 2026" },
  { period: "2026-02", periodLabel: "Feb 2026" },
  { period: "2026-03", periodLabel: "Mar 2026" },
  { period: "2026-04", periodLabel: "Apr 2026" },
  { period: "2026-05", periodLabel: "May 2026" },
  { period: "2026-06", periodLabel: "Jun 2026" },
  { period: "2026-07", periodLabel: "Jul 2026" },
  { period: "2026-08", periodLabel: "Aug 2026" },
  { period: "2026-09", periodLabel: "Sep 2026" },
  { period: "2026-10", periodLabel: "Oct 2026" },
  { period: "2026-11", periodLabel: "Nov 2026" },
  { period: "2026-12", periodLabel: "Dec 2026" },
];

export const DEPARTMENTS: Department[] = [
  {
    id: "dept-eng",
    code: "ENG",
    name: "Engineering & Computing",
    facultyGroup: "STEM & Applied Sciences",
    deanName: "Prof. Maya Lin",
    deanEmail: "m.lin@university.edu",
    supportLiaison: "Jordan Vance (Senior Wellbeing Advisor)",
    studentCohortSize: 2150,
    supportContextNote:
      "Embedded faculty drop-in desk operates Tue/Thu; high project-lab workload clustering in Autumn term.",
  },
  {
    id: "dept-med",
    code: "MED",
    name: "Medicine & Health Sciences",
    facultyGroup: "Health & Life Sciences",
    deanName: "Prof. David Okafor",
    deanEmail: "d.okafor@university.edu",
    supportLiaison: "Dr. Priya Nair (Clinical Liaison)",
    studentCohortSize: 1680,
    supportContextNote:
      "Students rotate across off-campus clinical placements, creating scheduling friction for central appointments.",
  },
  {
    id: "dept-psy",
    code: "PSY",
    name: "Psychology & Behavioural Sciences",
    facultyGroup: "Health & Life Sciences",
    deanName: "Prof. Hannah Gallagher",
    deanEmail: "h.gallagher@university.edu",
    supportLiaison: "Samira Haddad (Student Support Lead)",
    studentCohortSize: 1320,
    supportContextNote:
      "High postgraduate taught cohort; advisory requests increased sharply following dissertation milestone deadlines.",
  },
  {
    id: "dept-law",
    code: "LAW",
    name: "Law & Public Policy",
    facultyGroup: "Social Sciences & Law",
    deanName: "Prof. Claire Beaumont",
    deanEmail: "c.beaumont@university.edu",
    supportLiaison: "Marcus Sterling (Pastoral Coordinator)",
    studentCohortSize: 1180,
    supportContextNote:
      "Concentrated mooting and assessment windows in Q4; referrals routed centrally with limited local triage.",
  },
  {
    id: "dept-bus",
    code: "BUS",
    name: "Business & Economics",
    facultyGroup: "Social Sciences & Law",
    deanName: "Prof. Rajesh Patel",
    deanEmail: "r.patel@university.edu",
    supportLiaison: "Amina Al-Sayed (Cohort Support Officer)",
    studentCohortSize: 2420,
    supportContextNote:
      "Largest undergraduate cohort; significant international student intake requiring early-term navigation support.",
  },
  {
    id: "dept-art",
    code: "ART",
    name: "Architecture, Design & Creative Arts",
    facultyGroup: "Arts & Humanities",
    deanName: "Prof. Elena Rossi",
    deanEmail: "e.rossi@university.edu",
    supportLiaison: "Liam O'Connor (Studio Wellbeing Advisor)",
    studentCohortSize: 940,
    supportContextNote:
      "Studio critique cycles generate clustered end-of-term fatigue and extension submissions.",
  },
  {
    id: "dept-sci",
    code: "SCI",
    name: "Natural & Mathematical Sciences",
    facultyGroup: "STEM & Applied Sciences",
    deanName: "Prof. Henrik Lindqvist",
    deanEmail: "h.lindqvist@university.edu",
    supportLiaison: "Dr. Mei Chen (Faculty Advisor)",
    studentCohortSize: 1540,
    supportContextNote:
      "First-year transition tutorials expanded in September; moderate upward shift in first-time triage inquiries.",
  },
  {
    id: "dept-hum",
    code: "HUM",
    name: "Humanities & Social Sciences",
    facultyGroup: "Arts & Humanities",
    deanName: "Prof. Sarah Jenkins",
    deanEmail: "s.jenkins@university.edu",
    supportLiaison: "Chloe Bennett (Departmental Tutor Lead)",
    studentCohortSize: 1410,
    supportContextNote:
      "Established personal-tutor check-in schedule maintains relatively steady triage turnaround.",
  },
  {
    id: "dept-vet",
    code: "VET",
    name: "Veterinary & Life Sciences",
    facultyGroup: "Health & Life Sciences",
    deanName: "Prof. Fiona MacLeod",
    deanEmail: "f.macleod@university.edu",
    supportLiaison: "Gareth Davies (Field Placement Advisor)",
    studentCohortSize: 820,
    supportContextNote:
      "Satellite campus clinic includes dedicated peer-mentor check-ins alongside central booking.",
  },
  {
    id: "dept-env",
    code: "ENV",
    name: "Environmental & Earth Sciences",
    facultyGroup: "STEM & Applied Sciences",
    deanName: "Prof. Tariq Al-Mansoor",
    deanEmail: "t.almansoor@university.edu",
    supportLiaison: "Nadia Kowalski (Student Experience Lead)",
    studentCohortSize: 760,
    supportContextNote:
      "Fieldwork cohorts receive pre-departure briefings; appointment wait times remain below institutional mean.",
  },
  {
    id: "dept-edu",
    code: "EDU",
    name: "Education & Childhood Studies",
    facultyGroup: "Social Sciences & Law",
    deanName: "Prof. Samuel Boateng",
    deanEmail: "s.boateng@university.edu",
    supportLiaison: "Rachel Green (Placement Support Officer)",
    studentCohortSize: 890,
    supportContextNote:
      "School-placement mentors provide regular reflective check-ins; low backlog in first appointments.",
  },
  {
    id: "dept-mus",
    code: "MUS",
    name: "Music, Media & Performing Arts",
    facultyGroup: "Arts & Humanities",
    deanName: "Prof. Julian Mercer",
    deanEmail: "j.mercer@university.edu",
    supportLiaison: "Tessa Lindholm (Performance Support)",
    studentCohortSize: 670,
    supportContextNote:
      "Small cohort ratio with proactive ensemble pastoral leads keeps waiting times under 2.5 weeks.",
  },
];

interface RawDepartmentSeries {
  departmentId: string;
  /** 12 monthly referral counts (Jan–Dec 2026). H1 sum + H2 sum across all 12 = 1000 -> 1400 (+40.0%) */
  referrals: number[];
  /** 12 monthly avg wait days (Jan–Dec 2026). Dec mean across all 12 = 21.0 days (3.0 weeks) */
  waitDays: number[];
  /** 12 monthly extension requests */
  extensions: number[];
  /** 12 monthly advisory drop-ins */
  dropIns: number[];
  /** 12 monthly capacity utilization % */
  capacity: number[];
}

const RAW_SERIES: RawDepartmentSeries[] = [
  {
    departmentId: "dept-eng",
    // H1 = 110, H2 = 184 (+67.3%)
    referrals: [17, 18, 19, 18, 19, 19, 24, 26, 29, 33, 35, 37],
    waitDays: [15, 16, 17, 18, 18, 19, 21, 22, 24, 26, 27, 28],
    extensions: [22, 24, 28, 25, 29, 27, 32, 35, 42, 49, 54, 58],
    dropIns: [19, 21, 23, 22, 24, 23, 28, 31, 37, 42, 45, 48],
    capacity: [72, 74, 76, 75, 77, 78, 82, 85, 88, 91, 93, 95],
  },
  {
    departmentId: "dept-med",
    // H1 = 100, H2 = 160 (+60.0%)
    referrals: [16, 16, 17, 17, 17, 17, 21, 23, 26, 28, 30, 32],
    waitDays: [16, 16, 17, 17, 18, 18, 20, 21, 23, 24, 25, 26],
    extensions: [14, 15, 16, 17, 16, 17, 21, 23, 27, 31, 34, 36],
    dropIns: [16, 17, 18, 19, 18, 20, 24, 26, 30, 33, 36, 39],
    capacity: [74, 75, 77, 78, 79, 80, 83, 85, 87, 89, 91, 92],
  },
  {
    departmentId: "dept-psy",
    // H1 = 90, H2 = 140 (+55.6%)
    referrals: [14, 15, 15, 15, 15, 16, 19, 20, 22, 25, 26, 28],
    waitDays: [14, 15, 15, 16, 16, 17, 19, 20, 21, 23, 24, 25],
    extensions: [15, 16, 17, 17, 18, 19, 22, 24, 27, 30, 33, 35],
    dropIns: [20, 21, 22, 23, 23, 24, 27, 29, 33, 36, 38, 41],
    capacity: [71, 72, 74, 75, 76, 77, 80, 82, 85, 87, 89, 90],
  },
  {
    departmentId: "dept-law",
    // H1 = 85, H2 = 122 (+43.5%)
    referrals: [13, 14, 14, 15, 14, 15, 17, 18, 20, 21, 22, 24],
    waitDays: [14, 14, 15, 15, 16, 16, 18, 19, 20, 21, 22, 23],
    extensions: [11, 12, 13, 13, 14, 14, 16, 18, 20, 22, 24, 26],
    dropIns: [12, 13, 13, 14, 14, 15, 17, 18, 21, 23, 24, 26],
    capacity: [68, 69, 71, 72, 73, 74, 77, 79, 81, 83, 85, 86],
  },
  {
    departmentId: "dept-bus",
    // H1 = 105, H2 = 150 (+42.9%)
    referrals: [17, 17, 18, 17, 18, 18, 21, 22, 24, 26, 28, 29],
    waitDays: [14, 14, 15, 15, 16, 16, 17, 18, 19, 20, 21, 22],
    extensions: [21, 22, 23, 22, 24, 24, 27, 29, 32, 35, 38, 40],
    dropIns: [22, 23, 24, 24, 25, 25, 28, 30, 33, 36, 38, 40],
    capacity: [69, 70, 72, 72, 73, 75, 77, 79, 80, 82, 83, 84],
  },
  {
    departmentId: "dept-art",
    // H1 = 75, H2 = 104 (+38.7%)
    referrals: [12, 12, 13, 12, 13, 13, 15, 16, 17, 18, 19, 19],
    waitDays: [13, 14, 14, 15, 15, 15, 16, 17, 18, 19, 20, 21],
    extensions: [10, 11, 12, 12, 13, 13, 15, 16, 18, 20, 22, 23],
    dropIns: [11, 11, 12, 12, 13, 13, 14, 15, 17, 18, 19, 20],
    capacity: [66, 67, 68, 69, 70, 71, 73, 75, 77, 79, 81, 82],
  },
  {
    departmentId: "dept-sci",
    // H1 = 95, H2 = 128 (+34.7%)
    referrals: [15, 16, 16, 16, 16, 16, 18, 19, 21, 22, 24, 24],
    waitDays: [13, 13, 14, 14, 15, 15, 16, 17, 18, 19, 19, 20],
    extensions: [13, 14, 14, 15, 15, 15, 17, 18, 20, 22, 23, 24],
    dropIns: [14, 15, 15, 16, 16, 16, 18, 19, 21, 22, 23, 24],
    capacity: [65, 66, 67, 68, 69, 70, 72, 74, 76, 78, 79, 80],
  },
  {
    departmentId: "dept-hum",
    // H1 = 80, H2 = 101 (+26.3%)
    referrals: [13, 13, 13, 14, 13, 14, 15, 16, 17, 17, 18, 18],
    waitDays: [12, 13, 13, 13, 14, 14, 15, 15, 16, 17, 17, 18],
    extensions: [12, 12, 13, 13, 13, 14, 15, 15, 16, 17, 18, 18],
    dropIns: [14, 14, 15, 15, 15, 16, 17, 17, 18, 19, 19, 20],
    capacity: [62, 63, 64, 65, 65, 66, 68, 69, 71, 72, 73, 74],
  },
  {
    departmentId: "dept-vet",
    // H1 = 70, H2 = 87 (+24.3%)
    referrals: [11, 11, 12, 12, 12, 12, 13, 14, 14, 15, 15, 16],
    waitDays: [12, 12, 13, 13, 13, 14, 14, 15, 16, 16, 17, 18],
    extensions: [8, 8, 9, 9, 9, 10, 10, 11, 12, 12, 13, 13],
    dropIns: [10, 10, 11, 11, 11, 12, 12, 13, 14, 14, 15, 15],
    capacity: [60, 61, 62, 62, 63, 64, 65, 67, 68, 70, 71, 72],
  },
  {
    departmentId: "dept-env",
    // H1 = 65, H2 = 79 (+21.5%)
    referrals: [10, 11, 11, 11, 11, 11, 12, 12, 13, 14, 14, 14],
    waitDays: [12, 12, 12, 13, 13, 13, 14, 14, 15, 16, 16, 17],
    extensions: [7, 8, 8, 8, 8, 9, 9, 10, 10, 11, 11, 12],
    dropIns: [9, 9, 10, 10, 10, 10, 11, 11, 12, 12, 13, 13],
    capacity: [58, 59, 60, 60, 61, 62, 63, 64, 66, 67, 68, 69],
  },
  {
    departmentId: "dept-edu",
    // H1 = 65, H2 = 77 (+18.5%)
    referrals: [10, 11, 11, 11, 11, 11, 12, 12, 13, 13, 13, 14],
    waitDays: [11, 12, 12, 12, 13, 13, 14, 14, 15, 16, 16, 17],
    extensions: [9, 9, 10, 10, 10, 10, 11, 11, 12, 12, 13, 13],
    dropIns: [11, 11, 12, 12, 12, 12, 13, 13, 14, 14, 15, 15],
    capacity: [57, 58, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67],
  },
  {
    departmentId: "dept-mus",
    // H1 = 60, H2 = 68 (+13.3%)
    referrals: [10, 10, 10, 10, 10, 10, 10, 11, 11, 12, 12, 12],
    waitDays: [11, 11, 12, 12, 12, 13, 13, 14, 15, 15, 16, 17],
    extensions: [6, 6, 7, 7, 7, 7, 8, 8, 8, 9, 9, 9],
    dropIns: [9, 9, 10, 10, 10, 10, 10, 11, 11, 12, 12, 12],
    capacity: [55, 56, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65],
  },
];

export const MONTHLY_OBSERVATIONS: MonthlyObservation[] = RAW_SERIES.flatMap((series) =>
  REPORTING_PERIODS.map((rp, idx) => ({
    departmentId: series.departmentId,
    period: rp.period,
    periodLabel: rp.periodLabel,
    referralCount: series.referrals[idx],
    avgWaitDays: series.waitDays[idx],
    extensionRequests: series.extensions[idx],
    advisoryDropIns: series.dropIns[idx],
    capacityUtilizationPct: series.capacity[idx],
  })),
);

export const INITIAL_INSIGHTS: InstitutionalInsight[] = [
  {
    id: "ins-1",
    departmentId: "dept-eng",
    title: "Sustained referral rise and 4-week wait in Engineering & Computing",
    signalType: "Support capacity concern",
    severity: "priority_review",
    summary:
      "Illustrative H2 referral volume is +67.3% above H1 baseline, alongside a 28-day average wait for first appointments and 95% estimated triage capacity.",
    suggestedHumanReview:
      "Review Autumn project-lab deadline clustering with Prof. Maya Lin and explore temporary embedded triage hours.",
    detectedPeriod: "Dec 2026",
  },
  {
    id: "ins-2",
    departmentId: "dept-med",
    title: "Placement-period appointment backlog in Medicine & Health Sciences",
    signalType: "Increased referral activity",
    severity: "priority_review",
    summary:
      "Referral activity rose +60.0% over H1 while first-appointment waiting reached 26 days across clinical rotation cohorts.",
    suggestedHumanReview:
      "Coordinate flexible remote triage slots with the Clinical Placement Liaison Team and Dean Prof. David Okafor.",
    detectedPeriod: "Dec 2026",
  },
  {
    id: "ins-3",
    departmentId: "dept-psy",
    title: "Postgraduate advisory surge in Psychology & Behavioural Sciences",
    signalType: "Emerging pattern",
    severity: "priority_review",
    summary:
      "Referrals climbed +55.6% with 25-day average waits and 41 monthly drop-in requests in Dec 2026.",
    suggestedHumanReview:
      "Assess whether dissertation milestone check-ins require supplemental peer-navigation or group workshops.",
    detectedPeriod: "Dec 2026",
  },
  {
    id: "ins-4",
    departmentId: null,
    title: "Institution-wide first-appointment wait reaches 3.0 weeks (21.0 days)",
    signalType: "Coordinated review",
    severity: "elevated_watch",
    summary:
      "Across all 12 departments, H2 referrals increased +40.0% (1,000 to 1,400) while 7 departments now exceed 19 days average wait.",
    suggestedHumanReview:
      "Prioritize cross-departmental triage load-balancing and monitor active interventions weekly with Deans.",
    detectedPeriod: "Dec 2026",
  },
];

export const INITIAL_INTERVENTIONS: Intervention[] = [
  {
    id: "INT-2026-001",
    departmentId: "dept-med",
    title: "Extended-hours remote triage for clinical rotation students",
    concernSummary:
      "Off-campus clinical schedules overlap with standard central counselling hours, driving wait times to 26 days.",
    intendedAction:
      "Pilot evening telehealth intake slots (17:00–20:00) twice weekly dedicated to Medicine & Health Sciences placement cohorts.",
    ownerName: "Prof. David Okafor",
    ownerRole: "Dean, Medicine & Health Sciences",
    priority: "High",
    status: "In Progress",
    targetDate: "2026-12-20",
    createdAt: "2026-11-18",
    updatedAt: "2026-12-08",
    createdByRole: "registrar",
    estimatedMonthlySlots: 16,
    workflowRef: "SN-WB-2026-001",
    progressNotes: [
      {
        id: "note-101",
        authorName: "Dr. Eleanor Vance",
        authorRole: "University Registrar",
        createdAt: "2026-11-18",
        content:
          "Initiated coordinated intervention following Q4 placement wait-time escalation.",
        statusSnapshot: "Pending",
      },
      {
        id: "note-102",
        authorName: "Prof. David Okafor",
        authorRole: "Dean, Medicine & Health Sciences",
        createdAt: "2026-12-08",
        content:
          "Confirmed two clinical liaison advisors for Tuesday/Thursday evening remote triage; booking link shared with Year 3–5 placement coordinators.",
        statusSnapshot: "In Progress",
      },
    ],
    history: [
      {
        id: "hist-101",
        timestamp: "2026-11-18",
        actor: "Dr. Eleanor Vance (Registrar)",
        action: "Created Intervention",
        details: "Assigned to Prof. David Okafor with High priority.",
      },
      {
        id: "hist-102",
        timestamp: "2026-12-08",
        actor: "Prof. David Okafor (Dean)",
        action: "Status Updated",
        details: "Moved status from Pending to In Progress with evening slot schedule.",
      },
    ],
  },
  {
    id: "INT-2026-002",
    departmentId: "dept-law",
    title: "Pre-assessment pastoral check-in & extension triage alignment",
    concernSummary:
      "Law & Public Policy shows +43.5% referral growth and 23-day wait times ahead of winter assessment submissions.",
    intendedAction:
      "Deploy joint Academic Registry and Law pastoral briefing sessions to streamline mitigating-circumstances guidance and early signposting.",
    ownerName: "Prof. Claire Beaumont",
    ownerRole: "Dean, Law & Public Policy",
    priority: "Medium",
    status: "Pending",
    targetDate: "2026-12-05", // Intentionally overdue relative to 2026-12-12 reference date to demonstrate Overdue tracking!
    createdAt: "2026-11-20",
    updatedAt: "2026-11-20",
    createdByRole: "registrar",
    estimatedMonthlySlots: 10,
    workflowRef: "SN-WB-2026-002",
    progressNotes: [
      {
        id: "note-201",
        authorName: "Dr. Eleanor Vance",
        authorRole: "University Registrar",
        createdAt: "2026-11-20",
        content:
          "Awaiting confirmation of pastoral tutor rota from Law faculty office.",
        statusSnapshot: "Pending",
      },
    ],
    history: [
      {
        id: "hist-201",
        timestamp: "2026-11-20",
        actor: "Dr. Eleanor Vance (Registrar)",
        action: "Created Intervention",
        details: "Target date set to 2026-12-05; awaiting departmental kickoff.",
      },
    ],
  },
  {
    id: "INT-2026-003",
    departmentId: "dept-bus",
    title: "International student peer-navigation & orientation follow-up",
    concernSummary:
      "Elevated referral volume (150 in H2) and 40 monthly drop-ins reflect navigation demand across first-year Business cohorts.",
    intendedAction:
      "Integrate central wellbeing triage workshops into Business & Economics tutorial weeks 8–10 with Central Wellbeing Team.",
    ownerName: "Central Student Wellbeing & Triage Team",
    ownerRole: "Support Team Lead",
    priority: "Medium",
    status: "Under Review",
    targetDate: "2026-12-22",
    createdAt: "2026-11-10",
    updatedAt: "2026-12-10",
    createdByRole: "registrar",
    estimatedMonthlySlots: 12,
    workflowRef: "SN-WB-2026-003",
    progressNotes: [
      {
        id: "note-301",
        authorName: "Central Student Wellbeing & Triage Team",
        authorRole: "Support Team Lead",
        createdAt: "2026-12-10",
        content:
          "Delivered 4 cohort signposting workshops (310 attendees). Submitting interim attendance & triage routing review to Registrar.",
        statusSnapshot: "Under Review",
      },
    ],
    history: [
      {
        id: "hist-301",
        timestamp: "2026-11-10",
        actor: "Dr. Eleanor Vance (Registrar)",
        action: "Created Intervention",
        details: "Assigned to Central Student Wellbeing & Triage Team.",
      },
      {
        id: "hist-302",
        timestamp: "2026-12-10",
        actor: "Central Student Wellbeing & Triage Team",
        action: "Submitted for Review",
        details: "Updated status to Under Review following workshop delivery.",
      },
    ],
  },
  {
    id: "INT-2026-004",
    departmentId: "dept-hum",
    title: "Personal tutor early-signposting protocol refresh",
    concernSummary:
      "Proactive review requested to keep Humanities & Social Sciences waiting times under 18 days during essay submission weeks.",
    intendedAction:
      "Standardize two-page tutor signposting checklist and direct triage escalation workflow across all Humanities undergraduate tracks.",
    ownerName: "Prof. Sarah Jenkins",
    ownerRole: "Dean, Humanities & Social Sciences",
    priority: "Standard",
    status: "Completed",
    targetDate: "2026-12-01",
    createdAt: "2026-10-28",
    updatedAt: "2026-11-29",
    createdByRole: "registrar",
    estimatedMonthlySlots: 8,
    workflowRef: "SN-WB-2026-004",
    progressNotes: [
      {
        id: "note-401",
        authorName: "Prof. Sarah Jenkins",
        authorRole: "Dean, Humanities & Social Sciences",
        createdAt: "2026-11-29",
        content:
          "Protocol rolled out to 42 personal tutors; wait time stabilized at 18 days across Nov–Dec.",
        statusSnapshot: "Completed",
      },
    ],
    history: [
      {
        id: "hist-401",
        timestamp: "2026-10-28",
        actor: "Dr. Eleanor Vance (Registrar)",
        action: "Created Intervention",
        details: "Assigned to Prof. Sarah Jenkins.",
      },
      {
        id: "hist-402",
        timestamp: "2026-11-29",
        actor: "Prof. Sarah Jenkins (Dean)",
        action: "Marked Completed",
        details: "Completed ahead of 2026-12-01 target date.",
      },
    ],
  },
];
