import localFont from "next/font/local";

/** Locally hosted OFL fonts from the @fontsource packages. */
export const anton = localFont({
  src: "../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

export const bricolage = localFont({
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
});

export const shrikhand = localFont({
  src: "../../node_modules/@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-shrikhand",
  display: "swap",
});

/** CSS family lists, needed when drawing text onto canvas textures. */
export const CANVAS_FONTS = {
  display: anton.style.fontFamily,
  body: bricolage.style.fontFamily,
  groovy: shrikhand.style.fontFamily,
};
