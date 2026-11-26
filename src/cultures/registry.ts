import type { CultureId } from "@/data/cultures";
import { gamers } from "./scenes/gamers";
import { hippies } from "./scenes/hippies";
import { kerala } from "./scenes/kerala";
import { musicians } from "./scenes/musicians";
import { performers } from "./scenes/performers";
import { professionals } from "./scenes/professionals";
import type { Scene } from "./types";

export const SCENES: Record<CultureId, Scene> = {
  professionals,
  hippies,
  musicians,
  gamers,
  performers,
  kerala,
};
