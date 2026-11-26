/**
 * Gallery content. Until event photographs exist it shows moments from the festival artwork.
 * To add a photo, put the file in public/gallery and add a "photo" entry.
 */
import type { CultureId } from "./cultures";

/** How much of the mosaic an item covers. Six items in this order tile it without gaps. */
export type GalleryShape = "large" | "tall" | "wide" | "square";

export type GalleryItem = { id: string; shape: GalleryShape; caption: string } & (
  | { type: "artwork"; culture: CultureId; time: number }
  | { type: "photo"; src: string; width: number; height: number; alt: string }
);

export const GALLERY: GalleryItem[] = [
  {
    id: "music",
    type: "artwork",
    culture: "musicians",
    time: 1.3,
    shape: "large",
    caption: "Musicians",
  },
  {
    id: "roots",
    type: "artwork",
    culture: "kerala",
    time: 1.4,
    shape: "tall",
    caption: "Kerala traditions",
  },
  {
    id: "spirits",
    type: "artwork",
    culture: "hippies",
    time: 1.7,
    shape: "tall",
    caption: "Free spirits",
  },
  {
    id: "arcade",
    type: "artwork",
    culture: "gamers",
    time: 1.55,
    shape: "wide",
    caption: "Gamers",
  },
  {
    id: "stage",
    type: "artwork",
    culture: "performers",
    time: 1.1,
    shape: "square",
    caption: "Dancers and performers",
  },
  {
    id: "studio",
    type: "artwork",
    culture: "professionals",
    time: 1.6,
    shape: "square",
    caption: "Professionals",
  },
];
