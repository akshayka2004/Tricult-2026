import { Reveal } from "@/components/shared/Reveal";
import { Converge } from "./Converge";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section bg-purple text-cream">
      <div className="shell grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <h2 id="about-title" className="section-title">
            <span className="block">One bag.</span>
            <span className="block text-acid">Many cultures.</span>
          </h2>
          <p className="mt-6 max-w-[44ch] text-lg font-medium sm:text-xl">
            TRICULT puts designers and dancers, gamers and guitarists, free spirits and old
            traditions in the same place.
          </p>
          <p className="mt-6 font-groovy text-3xl text-acid sm:text-4xl">One celebration.</p>
        </Reveal>
        <Converge />
      </div>
    </section>
  );
}
