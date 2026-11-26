"use client";

/** Sticky navigation: one line on wide screens, a full-screen menu on narrow ones. */
import { useEffect, useRef, useState } from "react";
import { ReplayButton } from "@/components/shared/ReplayButton";
import { SoundToggle } from "@/components/shared/SoundToggle";
import { Wordmark } from "@/components/shared/Wordmark";
import { BRAND } from "@/data/brand";
import { NAV_LINKS, REGISTER_LINK } from "@/data/navigation";

/** The section currently in the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const id of ["top", ...NAV_LINKS.map((link) => link.id), REGISTER_LINK.id]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);
  return active;
}

export function SiteHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const active = useActiveSection();
  const close = () => menu.current?.close();

  return (
    <header
      data-hero="rest"
      className="sticky top-0 z-40 flex h-16 items-center justify-between gap-2 border-b-4 border-ink bg-cream px-4 sm:gap-4 sm:px-8"
    >
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <a href="#top" aria-label={`${BRAND.name}, back to the top`}>
        <Wordmark className="text-3xl" />
      </a>

      <nav aria-label="Sections" className="hidden items-center gap-7 lg:flex">
        {NAV_LINKS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "true" : undefined}
            className="nav-link"
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-2 sm:gap-3">
        <SoundToggle className="header-btn" />
        <a
          className="btn btn-primary header-btn max-[23.75rem]:hidden!"
          href={`#${REGISTER_LINK.id}`}
        >
          {REGISTER_LINK.label}
        </a>
        <button
          type="button"
          className="btn header-btn lg:hidden!"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          Menu
        </button>
      </div>

      <dialog ref={menu} aria-label="Menu" className="menu">
        <div className="flex h-full flex-col gap-2 overflow-y-auto p-4">
          <div className="flex justify-end">
            <button type="button" className="btn" onClick={close} autoFocus>
              Close
            </button>
          </div>
          <nav aria-label="Menu sections" className="flex flex-col">
            {[...NAV_LINKS, REGISTER_LINK].map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={close}
                className="font-display text-[min(13vw,9svh)] leading-[1.15] uppercase"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-auto pt-4" onClick={close}>
            <ReplayButton />
          </div>
        </div>
      </dialog>
    </header>
  );
}
