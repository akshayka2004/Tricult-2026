import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { REGISTRATION } from "@/data/registration";
import { RegistrationForm } from "./RegistrationForm";

export function RegistrationSection() {
  return (
    <section id="register" aria-labelledby="register-title" className="section bg-pink">
      <div className="shell max-w-4xl!">
        <SectionHeading id="register-title" title="Pack your bag" />
        <Reveal className="mt-8 border-4 border-ink bg-cream p-5 shadow-[12px_12px_0_var(--color-ink)] sm:p-10">
          <RegistrationForm config={REGISTRATION} />
        </Reveal>
      </div>
    </section>
  );
}
