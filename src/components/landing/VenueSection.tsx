import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { VENUE } from "@/data/site";
import { TBA } from "@/lib/programme";

export function VenueSection() {
  return (
    <section id="venue" aria-labelledby="venue-title" className="section bg-orange">
      <div className="shell">
        <SectionHeading id="venue-title" title="Getting there" />

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <Reveal className="min-h-72 border-4 border-ink bg-cream shadow-[8px_8px_0_var(--color-ink)]">
            {VENUE.mapEmbedUrl ? (
              <iframe
                src={VENUE.mapEmbedUrl}
                title={`Map of ${VENUE.name ?? "the venue"}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-96 w-full"
              />
            ) : (
              <div className="map-pending flex h-full min-h-72 items-center justify-center p-6">
                <p className="max-w-[22ch] border-4 border-ink bg-cream p-5 text-center text-xl font-bold">
                  The map will appear once the venue is confirmed.
                </p>
              </div>
            )}
          </Reveal>

          <Reveal>
            <address className="not-italic">
              <p className="font-display text-4xl uppercase">{VENUE.name ?? "[Venue name]"}</p>
              <p className="mt-2 text-xl font-semibold">{VENUE.address ?? "[Full address]"}</p>
            </address>
            {VENUE.mapUrl && (
              <a className="btn mt-4" href={VENUE.mapUrl} target="_blank" rel="noopener noreferrer">
                Open in maps
              </a>
            )}

            <h3 className="mt-8 font-display text-2xl uppercase">Directions</h3>
            <dl className="mt-3 flex flex-col gap-2">
              {VENUE.directions.map(({ mode, detail }) => (
                <div key={mode} className="flex flex-wrap gap-x-3">
                  <dt className="font-extrabold">{mode}</dt>
                  <dd>{detail ?? TBA}</dd>
                </div>
              ))}
            </dl>

            <h3 className="mt-8 font-display text-2xl uppercase">Good to know</h3>
            <dl className="mt-3 flex flex-col gap-2">
              {VENUE.notes.map(({ topic, detail }) => (
                <div key={topic} className="flex flex-wrap gap-x-3">
                  <dt className="font-extrabold">{topic}</dt>
                  <dd>{detail ?? TBA}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
