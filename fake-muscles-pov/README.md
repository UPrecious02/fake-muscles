# Fake Muscles Fitness Gym (POV feed)

Homepage demo, built with Astro. Static output, no server needed.

## Run it

```
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production build in dist/
```

Deploys as is on Vercel or Netlify (framework preset: Astro).

## What to edit

Everything the client supplies is in `src/data/site.ts`:

- `whatsapp`: number in international format, digits only. Until it is set, the WhatsApp buttons open a blank WhatsApp link.
- `hours`: opening hours.
- `coaching`: the three services and their prices. These are demo prices, not his real rates.
- `passes`: pass names, prices and lines.
- `reels`: TikTok video ids, captions and view counts. Covers are `public/images/reel-1.jpg` to `reel-5.jpg`, in the same order.

`public/images/open.jpg` and `coach.jpg` are frames from his own videos.

Set the live address in `astro.config.mjs` once the domain is known.

## Structure

- `src/pages/index.astro`: the five scenes and the video sheet.
- `src/styles/global.css`: layout, the phone and desktop versions, animations.
- `src/scripts/main.js`: scene entrances, pass picker, the barbell, the video sheet.
