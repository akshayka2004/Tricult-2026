/** Pure helpers that turn event data into what the pages show. */
import type { FestEvent, ProgrammeDay } from "@/data/events";

export const TBA = "To be announced";

/** "14:30" becomes "2:30 pm". */
export function formatTime(value: string): string {
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "pm" : "am";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function formatTimeRange(start: string | null, end: string | null): string {
  if (!start) return TBA;
  return end ? `${formatTime(start)} to ${formatTime(end)}` : formatTime(start);
}

/** "2027-01-09" becomes "Saturday, 9 January 2027", independent of the visitor's time zone. */
export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export interface ProgrammeGroup {
  id: string;
  label: string;
  date: string | null;
  events: FestEvent[];
}

/**
 * Events grouped by day in programme order, earliest first, untimed last. Events with no
 * known day are collected at the end so nothing is silently dropped.
 */
export function buildProgramme(events: FestEvent[], days: ProgrammeDay[]): ProgrammeGroup[] {
  const byTime = (a: FestEvent, b: FestEvent) =>
    (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99");
  const groups: ProgrammeGroup[] = days.map((day) => ({
    ...day,
    events: events.filter((event) => event.day === day.id).sort(byTime),
  }));
  const known = new Set(days.map((day) => day.id));
  const loose = events.filter((event) => !event.day || !known.has(event.day)).sort(byTime);
  if (loose.length > 0)
    groups.push({ id: "unscheduled", label: "Day to be announced", date: null, events: loose });
  return groups.filter((group) => group.events.length > 0);
}
