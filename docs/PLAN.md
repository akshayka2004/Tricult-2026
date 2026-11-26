# TRICULT: implementation plan

Concept: **One bag. Many cultures. One celebration.**

## Status

| Phase | Scope                                                   | State                      |
| ----- | ------------------------------------------------------- | -------------------------- |
| 1     | Foundation: Next.js, design tokens, fonts, architecture | Built                      |
| 2     | Bag: model, print, zipper, opening, camera dive         | Built, approved            |
| 3     | Six cultural scenes, transitions, final reveal          | Built, approved            |
| 4     | Landing page sections and data layer                    | Built, approved            |
| 5     | Sound, accessibility, performance, deploy preparation   | Built, **awaiting review** |

## Visual identity

### Palette

| Token  | Hex       | Assigned to                               |
| ------ | --------- | ----------------------------------------- |
| orange | `#FF5A14` | Bag canvas, primary actions               |
| purple | `#5B1FBF` | End caps, trim, tunnel, night backgrounds |
| pink   | `#FF2E86` | Print offset, zipper pull, accents        |
| acid   | `#E6FF3A` | Lining, burst, highlights                 |
| cobalt | `#1D43D8` | Webbing handles                           |
| ink    | `#140C18` | Type, piping, zipper tape                 |
| cream  | `#F4EAD6` | Page background, print panel              |
| lime   | `#86DB2C` | Rare accent                               |

Each culture scene keeps its own palette inside the brand: professionals (cobalt, cream,
orange), free spirits (orange, pink, purple, acid), musicians (cream paper, pink and blue inks),
gamers (night purple, lime, pink), performers (acid, pink, deep plum), Kerala (mural red, ochre,
green, white, black).

### Type (locally hosted, SIL OFL)

- **Anton**: condensed display, wordmark, headings.
- **Bricolage Grotesque**: supporting text.
- **Shrikhand**: expressive accent for cultural scenes.

## Bag asset decision

Blender is not installed and no GLB was supplied, so the bag is **procedural Three.js**. It is built
as independent parts: front half, back half, two end caps, piping, lining, zipper tape, zipper
teeth, slider, pull tab, handles, tag. `createBag()` returns a `BagRig` (`group`, `update`,
`dispose`), so a GLB model can replace it without touching the timeline.

The wordmark is painted into the front half's fabric texture. It shares the fabric's UVs, so it
bends with the surface and moves with the front panel when the bag opens.

## Timeline

One GSAP master timeline tweens a plain state object. The 3D scene and the 2D culture canvas read
it every frame, so there are no React re-renders during playback and any moment can be scrubbed
(`/?studio`). Timings are in `src/animations/animationConfig.ts`.

| Beat                                              | Seconds      |
| ------------------------------------------------- | ------------ |
| Bag enters                                        | 0.00 to 0.90 |
| Brand hold                                        | 0.90 to 1.40 |
| Zipper                                            | 1.40 to 2.55 |
| Mouth spreads                                     | 2.40 to 3.05 |
| Camera dive                                       | 3.00 to 3.64 |
| Tunnel                                            | 3.65 to 4.15 |
| Six cultures, 0.75 s each with 0.32 s transitions | 3.84 to 8.50 |
| Final reveal into the website                     | 8.50 to 9.90 |

The total is 9.9 s, above the 7 to 9 s target: six distinct worlds need the time to register.
Shortening `CULTURE_TIMING.slot` to 0.6 brings it to 9.0 s.

## Culture scenes

The art is drawn in code on a 2D canvas rather than SVG or raster files, so that pixelation,
masks and shatter transitions can work on the finished pictures and every frame is a pure function
of time. The same scenes paint the posters on the website. No stock or generated images are used.

| Scene         | Technique                                             | Transition in               |
| ------------- | ----------------------------------------------------- | --------------------------- |
| Professionals | Flat editorial figures, geometry assembling           | Iris out of the tunnel      |
| Free spirits  | Psychedelic poster, warped lettering                  | Geometry softens into blobs |
| Musicians     | Two-plate screen print with halftone                  | Ribbon becomes a sound wave |
| Gamers        | Low-resolution pixel art with glitches                | Pixels grow and flip        |
| Performers    | Paper-cut collage, brush strokes                      | Picture shatters            |
| Kerala        | Theyyam headdress study in mural colours, nilavilakku | Painted strokes             |

To add a culture: add an entry in `src/data/cultures.ts`, a scene in `src/cultures/scenes`, and
register it in `src/cultures/registry.ts`. Timing extends automatically; the website poster
columns in `Hero.tsx` assume six.

## Landing page

Header, hero, ticker, about, culture explorer, events, programme, gallery, venue, registration and
footer. The culture explorer, posters and gallery paint the same scenes as the introduction.

| Content                            | File                     |
| ---------------------------------- | ------------------------ |
| Events and programme days          | `src/data/events.ts`     |
| Cultures and their descriptions    | `src/data/cultures.ts`   |
| Gallery items and photographs      | `src/data/gallery.ts`    |
| Venue, contacts, socials, sponsors | `src/data/site.ts`       |
| Name, tagline, date, organiser     | `src/data/brand.ts`      |
| Navigation                         | `src/data/navigation.ts` |

The six events and the two programme days are **samples**, marked as such on the page. Set
`isSample: false` on confirmed events; the notices disappear when none are left.

Registration is closed until `NEXT_PUBLIC_REGISTRATION_URL` (external form) or
`NEXT_PUBLIC_REGISTRATION_ENDPOINT` (JSON API) is set at build time. Validation and delivery are in
`src/lib/registration.ts`, separate from the form. No backend exists yet. An API must validate
every request itself and limit abuse; browser checks are only a convenience. `/design` previews the
connected form states.

There is no dark mode: the page uses fixed poster colour blocks.

## Sound

Original effects synthesised in `src/audio/synth.ts` with the Web Audio API, so there are no audio
files or licences. `src/audio/score.ts` takes its times from the animation config. Sound is off
until the visitor switches it on, the choice lasts for the browsing session, and no audio context
exists before a click or key press.

## Accessibility

Skip link, skip and replay controls, keyboard support throughout, a still poster for reduced motion
or missing WebGL, a pause control for the moving ticker and artwork, and focus handed to the content
when the intro closes. axe-core reports no violations in the tested states. Automated checks do not
replace a pass with a screen reader, which has not been done.

## Performance (emulated: processor 4x slower, 1.6 Mbit)

| Measure                         | Result                                                 | Budget in tests                  |
| ------------------------------- | ------------------------------------------------------ | -------------------------------- |
| First visit, intro starts after | 7 to 8 s at best; about 20 s on the test PC on battery | 12 s timeout once the page is up |
| First visit scripts             | 467 KB                                                 | 600 KB                           |
| Return visit largest paint      | about 1 s                                              | 2.5 s                            |
| Return visit layout shift       | 0.000                                                  | 0.1                              |
| Return visit scripts            | 216 KB                                                 | 320 KB                           |

On the development PC (Intel Iris Xe) the intro plays at 56 to 58 frames a second at best and 38
to 47 when the laptop was on battery with another browser busy. When a device is too slow to start
within the timeout, the website is shown without the intro; change `INTRO.readyTimeoutMs` to wait
longer. Run `pnpm test:perf` on an idle, plugged-in machine before relying on these numbers.

## Deployment checklist (Vercel)

1. Commit, push to a Git host and import the project in Vercel with default settings.
2. Optional variables: `NEXT_PUBLIC_SITE_URL` (custom domain, used for share links) and the
   registration variables in `.env.example`.
3. Replace sample events and placeholders. While any remain the site asks search engines not to
   index it (`src/data/seo.ts`).
4. Check the intro and sound on a real Android phone, an iPhone, Safari and Firefox.

## Open items

1. Someone who knows Theyyam should check the Kerala scene. It is a living ritual art and the
   drawing is a simplified study, not a depiction of a particular deity.
2. Event line-up, date, venue, organiser, contacts, socials and sponsors are placeholders.
3. Registration target: external form or API? A privacy notice is needed before collecting data.
4. Commissioned illustration would raise the figure work further; a scene module can paint
   supplied artwork without changing the timeline.
