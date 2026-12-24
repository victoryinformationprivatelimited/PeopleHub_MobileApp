/** One event of the employee's journey as the backend sends it (EssEmployeeLifecycleController.GetMyJourney). */
export interface JourneyEventReturn {
  /** 0 for a work anniversary (worked out, not stored). */
  eventId: number;
  key: string;
  eventType: string;
  /** yyyy-MM-dd */
  effectiveDate: string;
  title: string;
  fromValue: string | null;
  toValue: string | null;
  details: { label: string; value: string }[];
  sourceLabel: string;
  isComputed: boolean;
  isManual: boolean;
  /** For an event HR added: its category (Project win, Leadership...). */
  category: string | null;
  /** For an event HR added: its description. */
  note: string | null;
}

/** The employee's journey as the backend sends it. HR-only events are never part of it. */
export interface MyJourneyReturn {
  employee: { employeeId: number; employeeNumber: string; name: string; roleName: string; entityName: string; image: string | null };
  /** yyyy-MM-dd, or null when not recorded. */
  hireDate: string | null;
  exitDate: string | null;
  employmentType: string;
  isOnProbation: boolean;
  events: JourneyEventReturn[];
}

/** One stop on the journey screen. */
export interface JourneyMilestone {
  milestoneId: string;
  eventType: string;
  category: string;
  title: string;
  description: string;
  /** "Jul 2022" */
  date: string;
}

/** The journey screen's data: the stops (oldest first) and the header facts. */
export interface MyJourney {
  milestones: JourneyMilestone[];
  hireDate: string | null;
  exitDate: string | null;
  isOnProbation: boolean;
}
