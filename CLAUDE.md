# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CityInfo (cityinfo.fr) — a Next.js site exploring/comparing 32,000+ French cities from INSEE data (demographics, employment, education, housing, weather, crime stats) plus a computed `CityScore`. UI is 100% French. Uses the **Pages Router** (`pages/`), not App Router.

## Commands

```bash
npm run dev      # start dev server (http://localhost:3000)
npm run build    # production build
npm run start    # run production build
npm run lint     # next lint (NOTE: lint is skipped during `npm run build` — see next.config.js eslint.ignoreDuringBuilds)
```

There is no test suite in this repo.

Required env vars (see `.env.local`, not committed): `MONGODB_URI` (required — `lib/server/mongodb.js` throws at import time if missing), optional `MONGODB_DB`/`MONGODB_COLLECTION`/`MONGODB_TEMPERATURES_COLLECTION` overrides, `PEXELS_API_KEY` (server, city images), `NEXT_PUBLIC_TRUEWAY_API_KEY` / `NEXT_PUBLIC_RAPIDAPI_KEY` (client, driving-distance API).

## Architecture

### Data flow: MongoDB → repository → dual-mode data layer → pages

- `lib/server/mongodb.js` — MongoDB client singleton (cached on `global` in dev to survive HMR).
- `lib/server/citiesRepository.js` — all city queries live here. It **auto-discovers** the Mongo collection name at runtime (looks for a collection whose sample doc has `Libellé_x`/`name`, preferring names matching `/ville|cities|city|commune/i`), and caches the resolved name in a module-level variable. Same auto-discovery pattern for the temperatures collection and its join fields. Do not hardcode collection names — respect this resolution logic (or the `MONGODB_*` env overrides) if you add new queries.
- `pages/api/cities/*.js` — thin route handlers that just call the repository functions and return JSON.
- `lib/cities.js` and `lib/utils/FetchCityData.js` are **isomorphic**: they branch on `typeof window === 'undefined'` to call the repository directly on the server (SSR/SSG, no network hop) or call `lib/utils/api.js` (`cityAPI`, fetch against `/api/cities/*`) on the client. When touching city-fetching logic, keep both branches returning the same shape.
- `fetchCityData()` in `lib/utils/FetchCityData.js` is the single place that maps raw French-language Mongo field names (e.g. `"Taux de chômage annuel moyen 2022"`) onto the stable English-ish keys (`tauxChomage`, etc.) consumed by the UI. Any new field surfaced in the UI should be added here, not read off the raw Mongo doc elsewhere.
- `lib/cities.js` also does in-memory caching of the full city list (5 min TTL, module-level) — used for slug/canonical-name lookups (e.g. in `getStaticPaths`/`getStaticProps` for `pages/city/[cityName].js`).

### Page rendering: React shell + imperative DOM views (legacy pattern)

This codebase was ported from a vanilla-JS SPA into Next.js pages, and that shows in `lib/views/*`, `lib/components/*`, and `lib/utils/navigation.js`: they manipulate the DOM directly (`document.getElementById`, `.innerHTML`, manual event listeners) rather than using React state/JSX. Actual Next.js pages (`pages/index.js`, `pages/city/[cityName].js`) render a mostly-static JSX shell (including empty containers like `<div className="city-cards">`) and then, in a `useEffect` gated on `isClient`, call into `navigation.js`/`lib/views/*` to imperatively populate those containers and wire up listeners. When modifying city-list/search/comparison/random-city UI, follow the existing imperative style in `lib/views/` and `lib/components/` rather than converting to React state — a partial conversion will conflict with the rest of the flow (event delegation on `document.body`, tab/popup handling, etc., all assume plain DOM).

- `pages/index.js` — home page: search, popular cities.
- `pages/city/[cityName].js` — SSG (`getStaticProps` + `fallback: 'blocking'`, `revalidate: 60`) city detail page; also handles the `/city/VilleA-vs-VilleB` comparison URL pattern via `navigateBasedOnURL` in `lib/utils/navigation.js`.
- `components/Layout.js` — shared chrome (nav, burger menu mount points).
- `components/SeoHead.js` — meta tags / structured data (JSON-LD) per page.

### SEO/feed routes

`pages/api/sitemap.js`, `pages/api/robots.js`, and `pages/api/feed.js` generate XML/text on the fly from `getAllCities()`. `next.config.js` rewrites `/sitemap.xml` → `/api/sitemap` and `/robots.txt` → `/api/robots`, and sets `Content-Type: application/xml` on `/api/sitemap`.

### Known repo quirks

- **Two Next.js config files exist**: `next.config.js` (the real config — headers, rewrites, image domains, `output: 'standalone'`) and `next.config.ts` (an empty scaffold stub). The `.js` one is what's actually in effect; don't edit `.ts` expecting it to take effect, and don't assume they're in sync.
- **`src/app/` is dead scaffold code** left over from `create-next-app`'s default App Router template (`layout.tsx`, `favicon.ico`, css). The app actually runs on `pages/` (Pages Router). Don't add real routes under `src/app/`.
- `lib/utils/fetchBusinesses.js` / `businessAPI.getBusinesses` — the old MongoDB Realm/App Services business-lookup endpoint is deprecated; it's stubbed to always return `[]`. `README.md` still describes the old pre-Next.js architecture (Vite SPA + MongoDB Data API/Realm + separate Python scoring pipeline) — treat it as historical background, not a description of this repo's current code.
- Google Analytics, Leaflet, and Chart.js are loaded via `next/script` tags injected client-side (not npm-imported in components) in `pages/index.js` and `pages/city/[cityName].js`.
