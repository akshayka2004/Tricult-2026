/**
 * What is heard and when. Times come from the animation config, so retiming a scene moves
 * its sound with it.
 */
import { BEATS, CULTURE_AT, CULTURE_TIMING, REVEAL_AT } from "@/animations/animationConfig";
import { CULTURES, type CultureId } from "@/data/cultures";

export type SoundName = "ambience" | "zipper" | "whoosh" | "finale" | CultureId;

export interface Cue {
  /** Seconds on the intro timeline. */
  at: number;
  sound: SoundName;
  duration: number;
}

export const SCORE: Cue[] = [
  { at: 0, sound: "ambience", duration: BEATS.dive.at },
  { at: BEATS.zip.at, sound: "zipper", duration: BEATS.zip.duration },
  { at: BEATS.dive.at, sound: "whoosh", duration: CULTURE_AT(0) - BEATS.dive.at },
  ...CULTURES.map(({ id }, index) => ({
    at: CULTURE_AT(index) - CULTURE_TIMING.transition / 2,
    sound: id,
    duration: CULTURE_TIMING.slot,
  })),
  // Lands with the wordmark.
  { at: REVEAL_AT + CULTURE_TIMING.reveal * 0.35, sound: "finale", duration: 1.6 },
];

/** A jump larger than this is a seek, not playback. */
const MAX_STEP = 0.5;

/** Plays each cue as the timeline passes it. Seeking and pausing stay silent. */
export function createConductor(play: (cue: Cue) => void, score: Cue[] = SCORE) {
  let last = -0.001;
  return (time: number, playing: boolean) => {
    if (playing && time > last && time - last < MAX_STEP) {
      for (const cue of score) if (cue.at > last && cue.at <= time) play(cue);
    }
    last = time;
  };
}
