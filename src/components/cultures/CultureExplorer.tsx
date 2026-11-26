"use client";

/** Pick a culture and its world from the introduction plays again, large. */
import { type KeyboardEvent, useRef } from "react";
import { useSelection } from "@/components/events/EventFilterContext";
import { CultureArt } from "@/components/shared/CultureArt";
import { MotionToggle } from "@/components/shared/MotionToggle";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CULTURES, cultureById } from "@/data/cultures";
import { EVENTS } from "@/data/events";

export function CultureExplorer() {
  const { culture, setCulture, setFilter } = useSelection();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = cultureById(culture);
  const count = EVENTS.filter((event) => event.category === culture).length;

  const onKey = (event: KeyboardEvent, index: number) => {
    const last = CULTURES.length - 1;
    const next = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowRight: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setCulture(CULTURES[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section id="cultures" aria-labelledby="cultures-title" className="section bg-ink text-cream">
      <div className="shell">
        <SectionHeading
          id="cultures-title"
          title="Find your people"
          intro="Six worlds so far. Open one, then try the one next to it."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-10">
          <div
            role="tablist"
            aria-label="Cultures"
            className="flex [scrollbar-width:thin] gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {CULTURES.map(({ id, name, accent }, i) => {
              const selected = id === culture;
              return (
                <button
                  key={id}
                  ref={(element) => {
                    tabs.current[i] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={selected}
                  aria-controls="culture-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setCulture(id)}
                  onKeyDown={(event) => onKey(event, i)}
                  className={`shrink-0 cursor-pointer px-4 py-3 text-left font-display text-2xl leading-tight uppercase transition-transform duration-200 lg:text-3xl ${
                    selected ? `${accent} lg:translate-x-3` : "text-cream hover:text-acid"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id="culture-panel" aria-labelledby={`tab-${culture}`}>
            <div className="aspect-[4/5] border-4 border-cream sm:aspect-[4/3]">
              <CultureArt
                key={culture}
                id={culture}
                label={`Animated artwork for ${current.name}`}
                animate
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[46ch] text-lg font-medium">{current.blurb}</p>
              <div className="flex flex-wrap gap-3">
                <a className="btn" href="#events" onClick={() => setFilter(culture)}>
                  See these events
                  <span className="sr-only">
                    , {count} in {current.name}
                  </span>
                </a>
                <MotionToggle />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
