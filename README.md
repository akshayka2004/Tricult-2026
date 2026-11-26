# TRICULT

One bag. Many cultures. One celebration.

A cultural festival website that opens with a cinematic 3D introduction.
Status and plan: [docs/PLAN.md](docs/PLAN.md). All five phases are built. The site is not deployed yet.

## Run

```
pnpm install
pnpm dev
```

| URL        | Shows                                              |
| ---------- | -------------------------------------------------- |
| `/`        | Intro (once per browser session), then the website |
| `/?studio` | Intro with a timeline scrubber for review          |
| `/?t=2.5`  | Intro frozen at 2.5 seconds                        |
| `/design`  | Palette, type and buttons                          |

## Check

```
pnpm lint
pnpm typecheck
pnpm test:e2e
pnpm test:perf
node scripts/contact-sheet.mjs
```

`test:e2e` builds the site, runs behaviour, sound, accessibility and loading tests on desktop and an
emulated phone, and writes stills to `artifacts/`. `test:perf` checks loading speed on a throttled
profile; close other heavy programs first. The last command joins the intro stills into review
images. After changing the brand or hero, regenerate the share image and touch icon:

```
$env:SHARE_IMAGES=1; pnpm exec playwright test tests/share-images.spec.ts --project=desktop
```

## Layout

| Path                   | Contents                                                               |
| ---------------------- | ---------------------------------------------------------------------- |
| `src/animations`       | Timings, the intro state object and the GSAP master timeline           |
| `src/three`            | Bag, zipper, handles, textures, interior, tunnel, camera (no React)    |
| `src/cultures`         | Culture scenes, transitions and the final reveal (2D canvas, no React) |
| `src/audio`            | Synthesised sound effects, their timing and the on/off preference      |
| `src/components/intro` | Controller, WebGL stage, fallbacks, studio controls                    |
| `src/components`       | Intro controller and website sections                                  |
| `src/data`             | Brand and event content. Bracketed values are placeholders             |

## Changing things

- Timing and camera poses: `src/animations/animationConfig.ts`
- Cultures shown: `src/data/cultures.ts` and `src/cultures/registry.ts`
- Words printed on the bag: `src/data/brand.ts`
- Colours: `src/lib/palette.ts` and `src/app/globals.css`
- Replacing the procedural bag with a GLB: return a `BagRig` (see `src/three/bag/createBag.ts`)

## Content

Edit the files in `src/data`. A `null` value appears on the page as "To be announced". Event
photographs go in `public/gallery` with an entry in `src/data/gallery.ts`.

## Registration

Closed by default. Set one variable at build time (see `.env.example`):

| Variable                            | Effect                                       |
| ----------------------------------- | -------------------------------------------- |
| `NEXT_PUBLIC_REGISTRATION_URL`      | Button linking to an external https form     |
| `NEXT_PUBLIC_REGISTRATION_ENDPOINT` | The built-in form posts JSON to this address |

## Deploy

Standard Next.js project; import it into Vercel with default settings. No environment variables are
required. Set `NEXT_PUBLIC_SITE_URL` for a custom domain. See the checklist in
[docs/PLAN.md](docs/PLAN.md).

Fonts: Anton, Bricolage Grotesque and Shrikhand, SIL Open Font License, served locally.
