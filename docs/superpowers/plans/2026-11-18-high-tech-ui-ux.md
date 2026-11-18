# NASA Mission Control & High-End Geoscience UI/UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the BumiLapis 3D user interface into an elite NASA Mission Control + Apple Minimalist scientific workstation with dark glassmorphism, telemetry HUDs, precision typography, and sleek aerospace micro-interactions.

**Architecture:** Modernize the styling foundation in `index.css` to deep obsidian space tokens, refactor the application header (`Layout.tsx`) into a telemetry status bar, replace the exploration toolbar (`ActionBar.tsx`) with a floating aerospace dock using precision SVG icons, upgrade the layer list (`LayerList.tsx`) into a Geological Depth Index, enhance the info panel (`InfoPanel.tsx`) with physical telemetry cards, and introduce in-scene HUD overlays in `ExplorePage.tsx`.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Tailwind CSS v4, Lucide/custom SVG vector icons, Zustand, Three.js / R3F.

**Spec:** `docs/superpowers/specs/2026-11-18-high-tech-ui-ux-design.md`

## Global Constraints
- Do not modify underlying 3D mathematical simulation logic, physics, or shaders in `src/scene/earth/` or `src/lib/`.
- All user-facing strings must reside in `src/content/ui.ts` in proper Indonesian; technical telemetry acronyms (`SYS: ONLINE`, `WEBGL2`, `TRUE SCALE`) are accepted.
- Retain full keyboard accessibility and screen reader labels.
- `npm run typecheck` and `npm run test` must pass.

## Review Focus
1. **Contrast & Legibility:** Ensure text on dark frosted glass meets AA contrast standards.
2. **Performance:** Telemetry overlays must not trigger 60 FPS React re-render thrashing.
3. **Responsive Layout:** Floating dock and sidebars must collapse gracefully on mobile viewports.
4. **Theme Preservation:** Light mode support remains functional via `.light` overrides if explicitly chosen.
5. **Zero Breaking Changes:** Existing routes and test assertions must continue to pass.

---

### Task 1: Design Tokens & CSS Modernization (`src/styles/index.css`)

**Files:**
- Modify: `src/styles/index.css`

**Interfaces:**
- Produces: CSS variables and utility classes: `--bg`, `--panel`, `--panel-2`, `--line`, `--ink`, `--accent`, `.glass-dock`, `.telemetry-badge`, `.data-metric`.

- [ ] **Step 1: Update design tokens for default dark obsidian theme**
  Set root variables to deep space obsidian:
  - `--bg: #060913`
  - `--panel: #0b1120`
  - `--panel-2: #111a30`
  - `--line: rgba(255, 255, 255, 0.08)`
  - `--ink: #f1f5f9`
  - `--muted: #8492a6`
  - `--accent: #f59e0b`
  - `--accent-cyan: #06b6d4`
  - `--glass: rgba(11, 17, 32, 0.78)`

- [ ] **Step 2: Add glassmorphism & HUD utility classes in `@layer components`**
  Add `.glass-dock`, `.telemetry-badge`, `.hud-card`, `.data-metric` with subtle border glows and backdrop filters.

- [ ] **Step 3: Verify CSS compilation**
  Run: `npm run typecheck`
  Expected: PASS

---

### Task 2: Scientific Terminology & UI Copy Updates (`src/content/ui.ts`)

**Files:**
- Modify: `src/content/ui.ts`
- Test: `src/content/content.test.ts`

**Interfaces:**
- Produces: Updated `ui` strings for telemetry status, diagnostics, scale modes, and scientific actions.

- [ ] **Step 1: Update labels in `src/content/ui.ts`**
  - Re-label "Kuis" to "Uji Diagnostik" / "Diagnostik".
  - Enhance action labels with technical precision: "Skala Sebenarnya (1:1)", "Skala Ditinggikan", "Potongan Baji", "Irisan Tengah", "Pemisahan Cangkang".
  - Add telemetry headers: `systemStatus: 'SISTEM NORMAL', webgl: 'WEBGL2 AKSIAL'`.

- [ ] **Step 2: Run content tests**
  Run: `npx vitest run src/content/content.test.ts`
  Expected: PASS

---

### Task 3: Mission Control Header (`src/ui/Layout.tsx`)

**Files:**
- Modify: `src/ui/Layout.tsx`

**Interfaces:**
- Consumes: `routes`, `ui`, `useTheme`, `SearchDialog`.
- Produces: High-tech glassmorphism top navigation bar with telemetry badge `[SYS: ONLINE • WEBGL2]`, active pill indicators, and modern `⌘K` search button.

- [ ] **Step 1: Refactor header in `src/ui/Layout.tsx`**
  - Implement frosted glass top bar (`backdrop-blur-xl bg-panel/80 border-b border-white/10`).
  - Insert live telemetry status indicator: glowing emerald dot with `SYS: ONLINE • WEBGL2`.
  - Style navigation links as aerospace tabs with active amber glow markers.
  - Polish the `⌘K` search badge and theme toggle button.

- [ ] **Step 2: Verify typecheck**
  Run: `npm run typecheck`
  Expected: PASS

---

### Task 4: In-Scene Telemetry HUD Overlay (`src/pages/explore/ExplorePage.tsx`)

**Files:**
- Create: `src/pages/explore/HudTelemetry.tsx`
- Modify: `src/pages/explore/ExplorePage.tsx`

**Interfaces:**
- Consumes: `useEarth` store (`selectedId`, `scaleMode`, `view`, `cutDeg`).
- Produces: Non-intrusive floating HUD widget in the upper-left of the 3D scene displaying real-time inspection parameters (Active Target, Depth Range, Geometry Mode, Scale Status).

- [ ] **Step 1: Create `HudTelemetry.tsx`**
  Build a compact, semi-transparent HUD card with monospace data readouts:
  - Target Layer Name & Realm.
  - Depth bounds (`0 km -> 6,371 km`).
  - View Geometry status (`WEDGE 90°` / `HEMISPHERE` / `EXPLODED`).

- [ ] **Step 2: Mount `HudTelemetry` in `ExplorePage.tsx`**
  Position it inside the exploration viewport with pointer-events-none so it doesn't block 3D orbit controls.

- [ ] **Step 3: Verify typecheck**
  Run: `npm run typecheck`
  Expected: PASS

---

### Task 5: Floating Aerospace Dock (`src/pages/explore/ActionBar.tsx`)

**Files:**
- Modify: `src/pages/explore/ActionBar.tsx`

**Interfaces:**
- Consumes: `useEarth` actions (`setView`, `setCutDeg`, `setScaleMode`, `setGrouping`, `resetView`).
- Produces: Floating curved glass dock with precision vector SVG icons replacing emoji/text symbols for cut modes, futuristic angle presets slider, and tactical scale toggle.

- [ ] **Step 1: Implement SVG icons for cut modes**
  Create crisp vector SVGs for Wedge Cut, Half Sphere, Explode/Peel, 1:1 Scale, and Reset.

- [ ] **Step 2: Re-architect floating dock layout**
  Wrap controls in a sleek floating glass capsule (`glass-dock`) at bottom center.
  Style cut angle slider with glowing progress track and quick-preset pills (`45°`, `90°`, `135°`, `180°`).

- [ ] **Step 3: Verify typecheck**
  Run: `npm run typecheck`
  Expected: PASS

---

### Task 6: Geological Depth Index Navigator (`src/pages/explore/LayerList.tsx`)

**Files:**
- Modify: `src/pages/explore/LayerList.tsx`

**Interfaces:**
- Consumes: `layerList`, `useEarth`.
- Produces: High-precision stratum list with depth tags (`km`), realm dividers, color chips, and active selection glows.

- [ ] **Step 1: Enhance `LayerList.tsx` items**
  - Add monospace depth badges (`0–35 km`, `2890–5150 km`) to each item.
  - Style list items with subtle hover transitions and active indicator lines.
  - Update realm headers with technical typography.

- [ ] **Step 2: Verify typecheck**
  Run: `npm run typecheck`
  Expected: PASS

---

### Task 7: Science Dossier Telemetry Cards (`src/pages/explore/InfoPanel.tsx`)

**Files:**
- Modify: `src/pages/explore/InfoPanel.tsx`
- Test: `src/pages/explore/InfoPanel.test.tsx`

**Interfaces:**
- Consumes: `layer` data, `ui`.
- Produces: Technical dossier panel with physical telemetry metrics (Depth, Temp, Pressure, Density) in a grid of telemetry cards.

- [ ] **Step 1: Add Telemetry Metrics Grid to `InfoPanel.tsx`**
  Create a 2x2 or 4x1 metric grid displaying:
  - Kedalaman (`${depthTopKm} – ${depthBottomKm} km`)
  - Suhu (`${tempC} °C`)
  - Tekanan (`${pressureGPa} GPa`)
  - Densitas (`${density} g/cm³`)
  All rendered with `font-mono tracking-wider` and technical labels.

- [ ] **Step 2: Run InfoPanel tests**
  Run: `npx vitest run src/pages/explore/InfoPanel.test.tsx`
  Expected: PASS

---

### Task 8: Full Verification & Visual Check

**Files:**
- Verification only

- [ ] **Step 1: Run complete typecheck**
  Run: `npm run typecheck`
  Expected: 0 errors

- [ ] **Step 2: Run unit and component test suite**
  Run: `npm run test`
  Expected: PASS

- [ ] **Step 3: Run production build**
  Run: `npm run build`
  Expected: Clean build in `dist/`
