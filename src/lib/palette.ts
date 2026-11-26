/** Single source for brand colours used by canvas textures and shaders. Mirrors globals.css. */
export const PALETTE = {
  orange: "#ff5a14",
  purple: "#5b1fbf",
  pink: "#ff2e86",
  acid: "#e6ff3a",
  cobalt: "#1d43d8",
  ink: "#140c18",
  cream: "#f4ead6",
  lime: "#86db2c",
} as const;

export type PaletteName = keyof typeof PALETTE;
