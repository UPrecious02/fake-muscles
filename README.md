# Fake Muscles Fitness Gym (tiles, plate red)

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

- `whatsapp`: number in international format, digits only. Until it is set, the pass booking button scrolls to the Visit section.
- `hours`: opening hours.
- `coaching`: the three services and their prices. These are demo prices, not his real rates.
- `passes`: pass names, prices and lines.
- `reels`: TikTok video ids, captions and view counts. Covers are `public/images/reel-1.jpg` to `reel-5.jpg`, in the same order.

Photos in `public/images` are his own, taken from his Instagram:

- `lift-1.jpg`, `lift-2.jpg`, `lift-3.jpg`: the three frames the hero cycles through. They carry a Michael Joseph Photography watermark, so get the photographer's OK before going live. The footer credit is `photoCredit` in `src/data/site.ts`.
- `coach.jpg`: the trophy shot in the coach section.
- `visit.jpg`: the jersey shot behind the address.

Set the live address in `astro.config.mjs` once the domain is known.

## Structure

- `src/pages/index.astro`: the page.
- `src/styles/global.css`: animations, states and the phone layout.
- `src/scripts/main.js`: navigation, pass switch, the barbell (plates, hold to lift, referee lights, lb/kg), coaching rows, the video sheet.
