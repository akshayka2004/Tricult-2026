import { CultureExplorer } from "@/components/cultures/CultureExplorer";
import { SelectionProvider } from "@/components/events/EventFilterContext";
import { EventList } from "@/components/events/EventList";
import { Gallery } from "@/components/gallery/Gallery";
import { IntroController } from "@/components/intro/IntroController";
import { About } from "@/components/landing/About";
import { Hero } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Ticker } from "@/components/landing/Ticker";
import { VenueSection } from "@/components/landing/VenueSection";
import { RegistrationSection } from "@/components/registration/RegistrationSection";
import { Programme } from "@/components/schedule/Programme";

export default function Home() {
  return (
    <IntroController>
      <SelectionProvider>
        <div className="overflow-x-clip">
          <SiteHeader />
          <main id="main" tabIndex={-1}>
            <Hero />
            <Ticker />
            <About />
            <CultureExplorer />
            <EventList />
            <Programme />
            <Gallery />
            <VenueSection />
            <RegistrationSection />
          </main>
          <SiteFooter />
        </div>
      </SelectionProvider>
    </IntroController>
  );
}
