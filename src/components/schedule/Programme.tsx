import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { cultureById } from "@/data/cultures";
import { EVENTS, PROGRAMME_DAYS } from "@/data/events";
import { buildProgramme, formatDate, formatTimeRange, TBA } from "@/lib/programme";

export function Programme() {
  const days = buildProgramme(EVENTS, PROGRAMME_DAYS);
  const provisional = EVENTS.some((event) => event.isSample);

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-title"
      className="section bg-cobalt text-cream"
    >
      <div className="shell">
        <SectionHeading
          id="schedule-title"
          title="The programme"
          intro={
            provisional
              ? "A sample layout. Real days and times will be published with the line-up."
              : undefined
          }
        />

        <div className="mt-10 grid gap-12 md:grid-cols-2">
          {days.map((day) => (
            <Reveal key={day.id}>
              <h3 className="font-display text-4xl text-acid uppercase">{day.label}</h3>
              <p className="font-semibold">{day.date ? formatDate(day.date) : `Date: ${TBA}`}</p>
              {/* The rail is drawn as a zipper: the programme runs along its teeth. */}
              <ol className="zip-rail mt-6 flex flex-col gap-4 pl-10">
                {day.events.map((event) => {
                  const culture = cultureById(event.category);
                  return (
                    <li key={event.id} className="relative bg-cream p-4 text-ink">
                      <span
                        aria-hidden="true"
                        className="absolute top-5 -left-[2.15rem] size-5 rotate-45 border-4 border-ink bg-acid"
                      />
                      <p className="font-semibold">
                        {event.startTime
                          ? formatTimeRange(event.startTime, event.endTime)
                          : `Time: ${TBA}`}
                      </p>
                      <p className="font-display text-3xl uppercase">{event.name}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-3 font-medium">
                        <span className={`px-2 py-0.5 text-sm font-extrabold ${culture.accent}`}>
                          {culture.name}
                        </span>
                        <span>{event.venue ?? `Venue: ${TBA}`}</span>
                      </p>
                    </li>
                  );
                })}
              </ol>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
