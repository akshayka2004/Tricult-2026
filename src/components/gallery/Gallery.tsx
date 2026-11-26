"use client";

import Image from "next/image";
import { type KeyboardEvent, useRef, useState } from "react";
import { CultureArt } from "@/components/shared/CultureArt";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GALLERY, type GalleryItem, type GalleryShape } from "@/data/gallery";

const SPAN: Record<GalleryShape, string> = {
  large: "col-span-2 row-span-2",
  tall: "row-span-2",
  wide: "col-span-2",
  square: "",
};

function Picture({ item, large = false }: { item: GalleryItem; large?: boolean }) {
  const label = item.type === "photo" ? item.alt : `Festival artwork: ${item.caption}`;
  if (item.type === "photo") {
    return (
      <Image
        src={item.src}
        alt={label}
        width={item.width}
        height={item.height}
        sizes={large ? "92vw" : "(min-width: 768px) 50vw, 100vw"}
        className={`h-full w-full ${large ? "object-contain" : "object-cover"}`}
      />
    );
  }
  return <CultureArt id={item.culture} time={item.time} label={label} animate={large} />;
}

export function Gallery({ items = GALLERY }: { items?: GalleryItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : items[index];
  const onlyArtwork = items.every((item) => item.type === "artwork");

  const open = (next: number) => {
    setIndex(next);
    dialog.current?.showModal();
  };
  const step = (by: number) =>
    setIndex((value) => (value === null ? value : (value + by + items.length) % items.length));
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="section bg-acid">
      <div className="shell">
        <SectionHeading
          id="gallery-title"
          title="Gallery"
          intro={
            onlyArtwork
              ? "Scenes from the festival artwork for now. Event photographs will join them."
              : undefined
          }
        />

        <ul className="mt-10 grid grid-flow-dense auto-rows-[10rem] grid-cols-2 gap-4 sm:auto-rows-[13rem] md:grid-cols-4">
          {items.map((item, i) => (
            <li key={item.id} className={SPAN[item.shape]}>
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`Enlarge: ${item.caption}`}
                className="gallery-tile"
              >
                <Picture item={item} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        aria-label="Gallery viewer"
        className="lightbox"
        onKeyDown={onKey}
        onClose={() => setIndex(null)}
        // A click on the backdrop lands on the dialog element itself.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        {current && (
          <figure className="flex flex-col gap-3 p-3 sm:p-4">
            <div key={current.id} className="lightbox-picture">
              <Picture item={current} large />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-3">
              <span aria-live="polite" className="font-display text-2xl uppercase">
                {current.caption}
              </span>
              <span className="flex gap-3">
                <button type="button" className="btn" onClick={() => step(-1)}>
                  Previous
                </button>
                <button type="button" className="btn" onClick={() => step(1)}>
                  Next
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => dialog.current?.close()}
                >
                  Close
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  );
}
