import { EVENT_INFO } from "./brand";
import { EVENTS } from "./events";
import { VENUE } from "./site";

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address, used to build share-image links. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");

/** True while any official fact is still missing or any event is only a sample. */
export const HAS_PLACEHOLDERS =
  EVENTS.some((event) => event.isSample) ||
  !VENUE.name ||
  Object.values(EVENT_INFO).some((value) => value.startsWith("["));
