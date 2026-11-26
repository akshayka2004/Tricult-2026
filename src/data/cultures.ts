/**
 * The cultures shown in the intro and on the website, in playing order. Artwork for each id
 * lives in src/cultures/scenes. To add one: add an entry here and a scene to the registry.
 */
export const CULTURES = [
  {
    id: "professionals",
    name: "Professionals",
    word: "MAKERS",
    blurb: "Designers, developers and everyone who builds things for a living, or wants to.",
    accent: "bg-cobalt text-cream",
  },
  {
    id: "hippies",
    name: "Free spirits",
    word: "FREE SPIRITS",
    blurb: "Colour outside the lines. For people who would rather wander than queue.",
    accent: "bg-orange text-ink",
  },
  {
    id: "musicians",
    name: "Musicians",
    word: "MUSIC",
    blurb: "Bands, soloists, drummers and the friend who always carries the amp.",
    accent: "bg-pink text-ink",
  },
  {
    id: "gamers",
    name: "Gamers",
    word: "GAMERS",
    blurb: "Arcade reflexes, couch rivalries and one more round before closing.",
    accent: "bg-lime text-ink",
  },
  {
    id: "performers",
    name: "Dancers and performers",
    word: "PERFORM",
    blurb: "Anyone who turns a patch of floor into a stage.",
    accent: "bg-acid text-ink",
  },
  {
    id: "kerala",
    name: "Kerala traditions",
    word: "ROOTS",
    blurb: "Living art forms and the colours, lamps and rhythms that come with them.",
    accent: "bg-brick text-cream",
  },
] as const;

export type Culture = (typeof CULTURES)[number];
export type CultureId = Culture["id"];

export const cultureById = (id: CultureId) => CULTURES.find((culture) => culture.id === id)!;
