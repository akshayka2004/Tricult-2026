import type { Metadata } from "next";
import { RegistrationForm } from "@/components/registration/RegistrationForm";
import { Wordmark } from "@/components/shared/Wordmark";
import { BRAND } from "@/data/brand";
import { PALETTE } from "@/lib/palette";

export const metadata: Metadata = { title: "Design system", robots: { index: false } };

export default function DesignSystem() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <h1>
        <Wordmark className="block text-7xl sm:text-9xl" />
      </h1>
      <p className="mt-2 text-lg font-semibold">{BRAND.tagline}</p>

      <h2 className="mt-14 font-display text-4xl uppercase">Colour</h2>
      <ul className="mt-4 grid grid-cols-2 border-2 border-ink sm:grid-cols-4">
        {Object.entries(PALETTE).map(([name, hex]) => (
          <li key={name} className="border border-ink">
            <div className="h-28" style={{ background: hex }} />
            <p className="flex justify-between px-3 py-2 text-sm font-semibold">
              <span>{name}</span>
              <span>{hex}</span>
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 font-display text-4xl uppercase">Type</h2>
      <p className="mt-4 font-display text-6xl uppercase">Anton, the loud one</p>
      <p className="mt-3 text-2xl">Bricolage Grotesque carries the details.</p>
      <p className="mt-3 font-groovy text-4xl text-purple">
        Shrikhand bends for the culture scenes
      </p>

      <h2 className="mt-14 font-display text-4xl uppercase">Buttons</h2>
      <div className="mt-4 flex flex-wrap gap-4">
        <button type="button" className="btn btn-primary">
          Primary action
        </button>
        <button type="button" className="btn">
          Secondary action
        </button>
      </div>

      <h2 className="mt-14 font-display text-4xl uppercase">Registration form, connected</h2>
      <p className="mt-3 max-w-[60ch]">
        A preview of the form once a service is configured. Requests go to a test address that does
        not exist, so nothing is stored.
      </p>
      <div className="mt-4 border-4 border-ink p-5">
        <RegistrationForm config={{ mode: "api", endpoint: "/design/registration-test" }} />
      </div>
    </main>
  );
}
