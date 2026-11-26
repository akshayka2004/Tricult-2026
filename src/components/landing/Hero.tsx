/**
 * Opening screen of the website and the destination of the introduction's final reveal.
 * `data-hero` and `data-culture-slot` mark what the reveal animates onto the page.
 */
import { Wordmark } from "@/components/shared/Wordmark";
import { BRAND, EVENT_INFO } from "@/data/brand";
import { CULTURES } from "@/data/cultures";
import { REGISTER_LINK } from "@/data/navigation";
import { PosterLink } from "./PosterLink";

function Posters({ from, to }: { from: number; to: number }) {
  return (
    <ul className="grid shrink-0 grid-cols-3 gap-3 lg:gap-5 wide:flex wide:flex-col wide:gap-3">
      {CULTURES.slice(from, to).map(({ id, name }) => (
        <li
          key={id}
          data-culture-slot={id}
          className="h-[18svh] border-4 border-ink bg-ink shadow-[8px_8px_0_var(--color-ink)] wide:h-[22svh] wide:w-[17.6svh] compact:h-[14svh]"
        >
          <PosterLink id={id} name={name} />
        </li>
      ))}
    </ul>
  );
}

export function Hero() {
  return (
    <section
      id="top"
      aria-label={BRAND.name}
      className="flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-4 px-4 py-4 wide:flex-row wide:items-center wide:justify-between wide:gap-8 wide:px-8"
    >
      <Posters from={0} to={3} />

      <div className="flex min-w-0 flex-col items-center text-center">
        <p
          data-hero="rest"
          className="font-groovy text-xl text-balance text-purple sm:text-3xl short:text-lg compact:text-base"
        >
          {BRAND.tagline}
        </p>
        <h1 data-hero="wordmark">
          <Wordmark className="block text-[min(28vw,16svh)] leading-[1.05] wide:text-[min(20vw,34svh)] short:text-[24svh]!" />
        </h1>
        <dl
          data-hero="rest"
          className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm font-semibold sm:text-lg short:text-sm"
        >
          <div className="flex gap-2">
            <dt className="font-extrabold text-pink-deep">When</dt>
            <dd>{EVENT_INFO.date}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-extrabold text-pink-deep">Where</dt>
            <dd>{EVENT_INFO.venue}</dd>
          </div>
        </dl>
        <div
          data-hero="rest"
          className="mt-4 flex flex-wrap justify-center gap-4 short:mt-2 compact:mt-3 compact:gap-3"
        >
          <a className="btn btn-primary" href={`#${REGISTER_LINK.id}`}>
            {REGISTER_LINK.label}
          </a>
          <a className="btn" href="#events">
            Explore events
          </a>
        </div>
      </div>

      <Posters from={3} to={6} />
    </section>
  );
}
