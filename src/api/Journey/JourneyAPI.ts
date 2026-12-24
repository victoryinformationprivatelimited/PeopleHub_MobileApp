import { apiClient, type ApiResult } from "../client";
import type { JourneyEventReturn, JourneyMilestone, MyJourney, MyJourneyReturn } from "../../type/journey";

/** The words shown above each stop, by event type (backend EmployeeLifecycleValues). */
const CATEGORY_LABELS: Record<string, string> = {
  Joined: "Joined the Company",
  Promotion: "Promotion",
  Demotion: "Role Change",
  Transfer: "Transfer",
  InternalMovement: "Internal Move",
  RoleChange: "Role Change",
  Award: "Recognition",
  Certification: "Certification",
  Qualification: "Qualification",
  CourseCompleted: "Course Completed",
  CompetencyLevel: "Competency Level",
  Confirmed: "Confirmed",
  ProbationExtended: "Probation Extended",
  Anniversary: "Work Anniversary",
  Exit: "Left the Company",
  Manual: "Milestone",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2022-07-04" as "Jul 2022" (read as written, so no time zone shift). */
export const monthLabel = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return y && m ? `${MONTHS[m - 1]} ${y}` : iso;
};

/** Anniversary keys are "anniversary-<years>": only the 1st and every 5th are shown, so long careers stay readable. */
export const isMilestoneAnniversary = (key: string) => {
  const years = Number(key.split("-").pop());
  return years === 1 || (years > 0 && years % 5 === 0);
};

/** What a stop says under its title: HR's description, else the change (from -> to), else the first detail. */
const describe = (e: JourneyEventReturn) => {
  if (e.note) return e.note;
  if (e.fromValue && e.toValue) return `${e.fromValue} → ${e.toValue}`;
  if (e.toValue) return e.toValue;
  return e.details[0] ? `${e.details[0].label}: ${e.details[0].value}` : "";
};

/** The backend's journey as the screen's stops, oldest first. */
export function toMyJourney(journey: MyJourneyReturn): MyJourney {
  const milestones: JourneyMilestone[] = [...journey.events]
    .sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate))
    .filter((e) => e.eventType !== "Anniversary" || isMilestoneAnniversary(e.key))
    .map((e) => ({
      milestoneId: e.key,
      eventType: e.eventType,
      category: e.category ?? CATEGORY_LABELS[e.eventType] ?? "Milestone",
      title: e.title,
      description: describe(e),
      date: monthLabel(e.effectiveDate),
    }));
  return { milestones, hireDate: journey.hireDate, exitDate: journey.exitDate, isOnProbation: journey.isOnProbation };
}

/** The signed-in employee's journey. The server works out the employee from the token and leaves out HR-only events. */
export async function getMyJourney(): Promise<ApiResult<MyJourney>> {
  const result = await apiClient.get<MyJourneyReturn>("/api/EssEmployeeLifecycle/GetMyJourney");
  if (!result.success || !result.data) return { ...result, data: null };
  return { ...result, data: toMyJourney(result.data) };
}
