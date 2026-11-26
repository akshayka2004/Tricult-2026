"use client";

import { SectionHeading } from "@/components/shared/SectionHeading";
import { CULTURES, cultureById } from "@/data/cultures";
import { EVENTS, type FestEvent, PROGRAMME_DAYS } from "@/data/events";
import { formatDate, formatTimeRange, TBA } from "@/lib/programme";
import { useSelection } from "./EventFilterContext";

function when(event: FestEvent) {
  const day = PROGRAMME_DAYS.find((candidate) => candidate.id === event.day);
  return {
    date: day?.date ? formatDate(day.date) : TBA,
    time: formatTimeRange(event.startTime, event.endTime),
  };
}

function EventRow({ event }: { event: FestEvent }) {
  const culture = cultureById(event.category);
  const { date, time } = when(event);
  const { format, teamSize, fee, eligibility } = event.participation;
  const facts = [
    ["Date", date],
    ["Time", time],
    ["Venue", event.venue ?? TBA],
  ];
  const participation = [
    ["Format", format ?? TBA],
    ["Team size", teamSize ?? TBA],
    ["Entry fee", fee ?? TBA],
    ["Who can join", eligibility ?? TBA],
  ];

  return (
    <li className="border-4 border-ink bg-cream shadow-[8px_8px_0_var(--color-ink)]">
      <article aria-labelledby={`event-${event.id}`} className="flex flex-col md:flex-row">
        <p
          className={`flex items-center justify-between gap-3 px-4 py-3 font-display text-2xl uppercase md:w-52 md:flex-col md:items-start md:justify-center ${culture.accent}`}
        >
          {culture.word}
          {event.isSample && (
            <span className="border-2 border-current px-2 text-sm tracking-wide">Sample</span>
          )}
        </p>

        <div className="min-w-0 flex-1 p-4 sm:p-6">
          <h3 id={`event-${event.id}`} className="font-display text-4xl uppercase sm:text-5xl">
            {event.name}
          </h3>
          <p className="sr-only">Category: {culture.name}</p>
          <p className="mt-2 max-w-[60ch] text-lg">{event.description}</p>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="text-sm font-extrabold text-pink-deep">{term}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <details className="group mt-4">
            <summary className="btn list-none group-open:bg-acid">How to take part</summary>
            <div className="mt-4 border-t-4 border-ink pt-4">
              <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {participation.map(([term, value]) => (
                  <div key={term}>
                    <dt className="text-sm font-extrabold text-pink-deep">{term}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              {event.registrationUrl ? (
                <a
                  className="btn btn-primary mt-5"
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Sign up for {event.name}
                </a>
              ) : (
                <p className="mt-5 font-semibold">The sign-up link has not been published yet.</p>
              )}
            </div>
          </details>
        </div>
      </article>
    </li>
  );
}

export function EventList() {
  const { filter, setFilter } = useSelection();
  const shown = EVENTS.filter((event) => filter === "all" || event.category === filter);
  const options = [
    { id: "all" as const, name: "All events" },
    ...CULTURES.map(({ id, name }) => ({ id, name })),
  ];
  const hasSamples = EVENTS.some((event) => event.isSample);

  return (
    <section id="events" aria-labelledby="events-title" className="section">
      <div className="shell">
        <SectionHeading
          id="events-title"
          title="Events and contests"
          intro={
            hasSamples
              ? "The official line-up has not been announced. Entries marked Sample show how each event will appear."
              : undefined
          }
        />

        <div
          role="group"
          aria-label="Filter events by culture"
          className="mt-8 flex flex-wrap gap-3"
        >
          {options.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className="chip"
            >
              {name}
            </button>
          ))}
        </div>

        <p role="status" className="sr-only">
          {shown.length} {shown.length === 1 ? "event" : "events"} shown
        </p>

        {shown.length > 0 ? (
          <ul className="mt-8 flex flex-col gap-8">
            {shown.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </ul>
        ) : (
          <div className="mt-8 border-4 border-dashed border-ink p-8">
            <p className="text-xl font-semibold">No events in this culture yet.</p>
            <button type="button" className="btn mt-4" onClick={() => setFilter("all")}>
              Show all events
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
