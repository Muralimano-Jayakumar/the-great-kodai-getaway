# The Great Kodai Getaway

## Release quality gates

`npm run audit:images`, `npm run audit:links`, `npm run lint`, `npm run typecheck`, `npm run security`, static privacy checks, Playwright responsive smoke tests, and Lighthouse CI run in GitHub Actions. The image audit fails when a destination lacks a local asset or meaningful alt text. Personal PDFs are processed in browser memory only and are never sent to a server; the service worker caches the public guide and approved local assets for offline use.

An offline-first, mobile-first travel companion for a six-person Chennai to Kodaikanal road trip, 25-28 December 2026.

## Features

- Original CSS/SVG-style isometric animated hero with light and dark scenes
- Resort-centred four-day itinerary with three Sunday plans
- Crew configuration in `data.js`
- Interactive Leaflet/OpenStreetMap map and Google/Apple navigation links
- Local-first budget, checklist, driver status and trip bingo
- Downloadable offline PDF plus client-side private PDF merging
- PWA manifest and service worker
- No backend, API keys, private documents or personal tracking

## Update content

Edit `data.js`; it is the single source for crew, itinerary, places, accommodation and research sources. Re-run `scripts/generate_pdf.py` after itinerary changes.

## Add crew photographs

Place consented, EXIF-stripped WebP files in `assets/crew/` using these names: `ratheesh.webp`, `muma.webp`, `yogi.webp`, `soujani-rajan.webp`, `summer.webp`, `mythi.webp`. Crew records already render these paths through `<img>` elements; update the central `crew` data only when a filename changes, and retain useful alt text and consent records.

## Add Ratsun music

After confirming ownership, add official Spotify, Apple Music and YouTube URLs to the data object and render those links in the music section. Use official embeds or authorised audio only; never commit downloaded commercial tracks.

## Local preview

```sh
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Privacy

The repository is public. Do not commit e-passes, booking confirmations, identity documents, vehicle registrations, private numbers, personal photos without consent, payment details or live location data. `noindex` discourages indexing but is not access control.
# Kodai Kutti chatbot

The site now includes an embedded English/Vietnamese Kodai Kutti assistant. It works without a backend using a small local fallback grounded in the trip data. To enable the AI backend, deploy this repository to Vercel, configure the AI Gateway credentials there, set `ALLOWED_ORIGIN` to `https://muralimano-jayakumar.github.io`, and put the deployed function URL (for example `https://your-project.vercel.app/api/chat`) in `kodai-chat-config.js`. Never put provider keys in this repository or in GitHub Pages assets.

The backend is intentionally conservative about current weather, law, restrictions, and safety questions. It must be connected to an official-source retrieval layer before presenting live claims as verified.
