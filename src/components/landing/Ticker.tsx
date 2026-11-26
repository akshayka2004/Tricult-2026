import { MotionToggle } from "@/components/shared/MotionToggle";
import { CULTURES } from "@/data/cultures";

/** One moving band naming every culture, joining the hero to the rest of the page. */
export function Ticker() {
  const words = CULTURES.map((culture) => culture.word);
  return (
    <div className="relative overflow-hidden border-y-4 border-ink bg-acid py-2">
      <div
        aria-hidden="true"
        className="ticker flex w-max font-display text-3xl whitespace-nowrap sm:text-5xl"
      >
        {[0, 1].map((copy) => (
          <span key={copy} className="flex">
            {words.map((word) => (
              <span key={word} className="flex items-center">
                <span className="px-5">{word}</span>
                <span className="inline-block size-4 rotate-45 bg-pink sm:size-5" />
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="absolute inset-y-0 right-2 flex items-center">
        <MotionToggle className="header-btn" />
      </div>
    </div>
  );
}
