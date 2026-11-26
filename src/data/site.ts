/**
 * Venue, organiser and contact facts. Every `null` is shown as a labelled placeholder: nothing
 * official has been supplied yet, so nothing is invented.
 */
export interface Venue {
  name: string | null;
  address: string | null;
  /** Link that opens the place in a maps app. */
  mapUrl: string | null;
  /** Embeddable map address (the src of the provider's iframe). */
  mapEmbedUrl: string | null;
  directions: { mode: string; detail: string | null }[];
  notes: { topic: string; detail: string | null }[];
}

export const VENUE: Venue = {
  name: null,
  address: null,
  mapUrl: null,
  mapEmbedUrl: null,
  directions: [
    { mode: "By bus", detail: null },
    { mode: "By train", detail: null },
    { mode: "By road and parking", detail: null },
  ],
  notes: [
    { topic: "Entry", detail: null },
    { topic: "Accessibility", detail: null },
    { topic: "Food and water", detail: null },
  ],
};

export interface Contact {
  label: string;
  value: string | null;
  href: string | null;
}

export const CONTACTS: Contact[] = [
  { label: "Email", value: null, href: null },
  { label: "Phone", value: null, href: null },
];

export const SOCIALS: Contact[] = [
  { label: "Instagram", value: null, href: null },
  { label: "YouTube", value: null, href: null },
];

/** Add `{ name, href, logo }` entries as sponsors are confirmed. */
export const SPONSORS: { name: string; href: string; logo: string }[] = [];

export const SPONSOR_PLACEHOLDERS = 3;
