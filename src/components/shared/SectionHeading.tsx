import { Reveal } from "./Reveal";

export function SectionHeading({
  id,
  title,
  intro,
}: {
  /** Id for `aria-labelledby` on the surrounding section. */
  id: string;
  title: string;
  intro?: string;
}) {
  return (
    <Reveal>
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-[52ch] text-lg font-medium sm:text-xl">{intro}</p>}
    </Reveal>
  );
}
