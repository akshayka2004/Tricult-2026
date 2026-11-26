/**
 * Event content. Components read only these types, so the real line-up replaces the samples
 * by editing this file. A `null` field is shown as "To be announced".
 */
import type { CultureId } from "./cultures";

export interface FestEvent {
  id: string;
  name: string;
  description: string;
  category: CultureId;
  /** Id of an entry in PROGRAMME_DAYS. */
  day: string | null;
  /** 24-hour "HH:MM". */
  startTime: string | null;
  endTime: string | null;
  venue: string | null;
  participation: {
    format: "Solo" | "Team" | "Solo or team" | null;
    teamSize: string | null;
    fee: string | null;
    eligibility: string | null;
  };
  /** Full https URL of the sign-up page for this event. */
  registrationUrl: string | null;
  /** Shows a "Sample" mark. Set to false for confirmed events. */
  isSample: boolean;
}

export interface ProgrammeDay {
  id: string;
  label: string;
  /** "YYYY-MM-DD" once confirmed. */
  date: string | null;
}

export const PROGRAMME_DAYS: ProgrammeDay[] = [
  { id: "day-1", label: "Day one", date: null },
  { id: "day-2", label: "Day two", date: null },
];

const sample = (
  id: string,
  category: CultureId,
  day: string,
  name: string,
  description: string,
): FestEvent => ({
  id,
  name,
  description,
  category,
  day,
  startTime: null,
  endTime: null,
  venue: null,
  participation: { format: null, teamSize: null, fee: null, eligibility: null },
  registrationUrl: null,
  isSample: true,
});

export const EVENTS: FestEvent[] = [
  sample(
    "design-sprint",
    "professionals",
    "day-1",
    "Design sprint",
    "Sample entry. A timed brief where teams design and present one idea.",
  ),
  sample(
    "open-canvas",
    "hippies",
    "day-1",
    "Open canvas",
    "Sample entry. A shared wall that anyone can paint on through the day.",
  ),
  sample(
    "band-night",
    "musicians",
    "day-1",
    "Band night",
    "Sample entry. Live sets from bands, with a short soundcheck for each.",
  ),
  sample(
    "arcade-cup",
    "gamers",
    "day-2",
    "Arcade cup",
    "Sample entry. A knockout tournament on retro and console games.",
  ),
  sample(
    "dance-floor",
    "performers",
    "day-2",
    "Dance floor",
    "Sample entry. Solo and group performances in any style.",
  ),
  sample(
    "heritage-showcase",
    "kerala",
    "day-2",
    "Heritage showcase",
    "Sample entry. Demonstrations led by practitioners of local art forms.",
  ),
];
