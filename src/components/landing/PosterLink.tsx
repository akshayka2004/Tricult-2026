"use client";

import { useSelection } from "@/components/events/EventFilterContext";
import { CultureArt } from "@/components/shared/CultureArt";
import type { CultureId } from "@/data/cultures";

/** A hero poster that opens its culture in the explorer. */
export function PosterLink({ id, name }: { id: CultureId; name: string }) {
  const { setCulture } = useSelection();
  return (
    <a
      href="#cultures"
      onClick={() => setCulture(id)}
      aria-label={`Explore ${name}`}
      className="block h-full w-full"
    >
      <CultureArt id={id} label="" />
    </a>
  );
}
