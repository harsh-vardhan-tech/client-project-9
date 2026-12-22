# Prompt Traceability Log (`ENG-84523`)

**Project:** Infinite Scroll Artwork Catalog for Art Museum  
**Owner:** Harsh Vardhan (`PDIT-INT-1260`)  
**Workflow:** AI-Assisted TDD (Vibe Coding)

---

## Step 1: Test-Driven Development (Tests First)

### Prompt 1 — Define Vitest + RTL Test Suite
> "Review Ticket ENG-84523 (Infinite Scroll Artwork Catalog for Art Museum). Before writing the React implementation, write a Vitest + React Testing Library test suite in `src/App.test.jsx` covering:
> 1. Happy path: initial catalog batch rendering, infinite scroll loading of the next page via `Load More Artworks` / IntersectionObserver, structured artwork intake submission, and status updates.
> 2. Unhappy path: displaying `'No data found'` when search/filter returns zero results, rendering a `role='status'` loading indicator during Slow 3G pagination/saves, graceful recovery when offline, and blocking invalid form submissions while highlighting offending fields in red (`aria-invalid='true'`, `.input-invalid`, `role='alert'`).
> 3. Security & Telemetry: sanitizing XSS payloads (`<script>`, `onerror=`, `javascript:`) before storing in state, and logging `[Analytics] User interacted with Infinite Scroll Artwork Catalog` on primary actions."

---

## Step 2: React Performance Architecture & Monochromatic UI

### Prompt 2 — Implement Memoized React Components & Infinite Scroll
> "Implement `src/utils/catalog.js`, `src/components/ArtworkCard.jsx`, `src/components/ArtworkForm.jsx`, and `src/App.jsx` so all tests pass. Wrap filtering, status counts, and visible pagination slices in `useMemo`, stabilize callbacks with `useCallback`, and memoize card rows with `React.memo`. Persist updates to `localStorage` so spotty museum Wi-Fi never loses floor staff edits."

### Prompt 3 — Monochromatic Corporate Design & 100% Accessibility
> "Build `index.html` and `src/styles.css` adhering strictly to a clean monochromatic grayscale palette with `16px` and `32px` spacing steps, reserving red exclusively for invalid form field highlights. Ensure 100% Lighthouse accessibility with semantic landmarks, sequential headings, skip-to-content link, explicit `<label for>`, `aria-live` status regions, and keyboard-accessible pagination."

---

## Step 3: Iterative Verification & Linting

### Prompt 4 — ESLint Zero-Warning Audit
> "Configure `.eslintrc.json` with `eslint:recommended`, `plugin:react/recommended`, and `plugin:react-hooks/recommended` (`--max-warnings 0`). Audit all hooks dependencies, remove unused imports/variables, and confirm clean Vercel Vite production build."
