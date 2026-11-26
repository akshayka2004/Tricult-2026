import { ReplayButton } from "@/components/shared/ReplayButton";
import { Wordmark } from "@/components/shared/Wordmark";
import { BRAND, EVENT_INFO } from "@/data/brand";
import { type Contact, CONTACTS, SOCIALS, SPONSOR_PLACEHOLDERS, SPONSORS } from "@/data/site";
import { TBA } from "@/lib/programme";

function Contacts({ title, items }: { title: string; items: Contact[] }) {
  return (
    <div>
      <h2 className="font-display text-2xl text-acid uppercase">{title}</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map(({ label, value, href }) => (
          <li key={label}>
            <span className="font-extrabold">{label}: </span>
            {value && href ? (
              <a className="underline underline-offset-4" href={href}>
                {value}
              </a>
            ) : (
              TBA
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink px-4 pt-16 pb-8 text-cream sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p>
          <Wordmark className="block text-[min(27vw,22rem)] leading-none" />
        </p>
        <p className="mt-4 font-groovy text-2xl text-acid sm:text-4xl">{BRAND.tagline}</p>

        <div className="mt-12 grid gap-10 sm:grid-cols-3">
          <div>
            <h2 className="font-display text-2xl text-acid uppercase">Organised by</h2>
            <p className="mt-3">{EVENT_INFO.organiser}</p>
          </div>
          <Contacts title="Contact" items={CONTACTS} />
          <Contacts title="Follow" items={SOCIALS} />
        </div>

        <h2 className="mt-12 font-display text-2xl text-acid uppercase">Sponsors</h2>
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SPONSORS.length > 0
            ? SPONSORS.map((sponsor) => (
                <li key={sponsor.name} className="bg-cream p-4">
                  <a href={sponsor.href} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- sponsor logos are SVGs of unknown size */}
                    <img src={sponsor.logo} alt={sponsor.name} className="mx-auto h-16" />
                  </a>
                </li>
              ))
            : Array.from({ length: SPONSOR_PLACEHOLDERS }, (_, i) => (
                <li
                  key={i}
                  className="flex h-24 items-center justify-center border-2 border-dashed border-cream/60"
                >
                  [Sponsor]
                </li>
              ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-cream/40 pt-6">
          <p>
            Copyright {BRAND.name}, {EVENT_INFO.organiser}
          </p>
          <ReplayButton />
        </div>
      </div>
    </footer>
  );
}
