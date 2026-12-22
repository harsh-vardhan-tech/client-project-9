# Infinite Scroll Artwork Catalog (`ENG-84523`)

Digital floor-operations catalog built for Art Museum curatorial and floor staff, replacing manual paper logs and spreadsheets.

## Key Engineering Highlights
- **React Performance:** Filtering, summary metrics, and paginated infinite-scroll slices are wrapped in `useMemo`; callbacks are stabilized with `useCallback`; cards are memoized with `React.memo`.
- **Infinite Scroll + Keyboard Fallback:** Uses `IntersectionObserver` for automatic batch loading on scroll plus an accessible **Load More Artworks** button.
- **Unhappy Path Resilience:** Handles empty search/filter states (`"No data found"`), simulated Slow 3G loading indicators, offline persistence (`localStorage` + retry banner), and strict form validation.
- **Security & Telemetry:** Sanitizes all text inputs against XSS before storing in state and logs `[Analytics] User interacted with Infinite Scroll Artwork Catalog` on primary actions.
- **Monochromatic Corporate Design:** Grayscale design system using `16px` / `32px` spacing steps (red reserved for invalid field highlights).

## Scripts
```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

## Deployment
Ready for zero-config static React/Vite hosting on Vercel (`npm run build` -> `dist`).
