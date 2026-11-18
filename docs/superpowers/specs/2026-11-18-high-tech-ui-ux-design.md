# Design Document: NASA Mission Control & High-End Geoscience UI/UX Overhaul

- **Date:** 2026-11-18
- **Project:** BumiLapis 3D (`BumiLapis3DProject`)
- **Aesthetic Direction:** NASA Mission Control + Apple Minimalist Telemetry HUD (Dark Frosted Glassmorphism, Monospace Readouts, Precision Geophysics Dashboard)
- **Status:** Approved Direction (Option A) — Ready for Implementation

---

## 1. Intent & The "Why"
BumiLapis is a 3D Earth science simulation and exploration platform. Currently, the UI styling uses warm beige/cookie tones, simple rounded buttons, and basic school-like labels that give an unintended "aplikasi anak/sekolah" (elementary school app) vibe.

The goal is to elevate the UI/UX into an **elite, interactive, scientific workstation** akin to NASA Eyes, ESA Earth Observation consoles, and Apple keynote presentations. The interface will look and feel like an advanced geoscience instrument: sleek, dark, data-dense yet minimalist, with high precision micro-interactions.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals:
1. **Dark Space & Deep Earth Theme:** Default obsidian/slate theme (`#050811`, `#0b101d`) with vibrant precision accents: Amber Core (`#f59e0b`), Sensor Cyan (`#06b6d4`), and System Emerald (`#10b981`).
2. **Telemetry Status Bar (Top Header):**
   - System status indicators: `[SYS: ONLINE • WEBGL2]`, active module breadcrumbs.
   - Refined translucent glassmorphism (`backdrop-blur-xl bg-slate-950/75 border-b border-white/10`).
   - Sleek modular navigation with glowing active pills.
   - Quick-search trigger with modern `⌘K` badge.
3. **In-Scene HUD Telemetry (Explore Viewport):**
   - High-frequency cursor coordinates (Lat/Long/Radius) and camera telemetry rendered via direct DOM refs (`live.ts`) inside the 3D viewport without triggering root React re-renders.
4. **Floating Aerospace Dock (Bottom Control Bar):**
   - Redesigned floating dock with curved glass container and subtle border glow.
   - Precision vector icons (SVG) replacing text glyphs for cutaway modes (`Belah / Wedge`, `Belah Dua / Half`, `Kupas / Explode`).
   - Futuristic slider with live degree angle telemetry (`45°`, `90°`, `135°`, `180°`).
   - Tactical toggles for scale mode (`TRUE SCALE (1:1)` vs `EXAGGERATED PROFILE`).
5. **Scientific Depth Index (Layer Navigator):**
   - Styled as an Earth Stratum Index with depth markers (km), mechanical vs compositional spectrum, and telemetry indicators.
6. **Dossier & Diagnostic Science Panel (Right Panel):**
   - Data-dense telemetry cards: Depth range (`km`), Temperature gradient (`°C`), Hydrostatic/Lithostatic Pressure (`GPa`), Average Density (`g/cm³`).
   - Diagnostic tabs styled as laboratory instrument readouts.
7. **Eliminate "Aplikasi Anak" Elements:**
   - Remove toy-like button shapes and cartoon colors.
   - Re-label quiz / tour buttons into professional diagnostic challenges (`Uji Diagnostik`).

### Non-Goals:
- Modifying underlying 3D mathematical simulation logic, shaders, or geological dataset tables (BUMILAPIS.md Section 3 remains strictly preserved and scientific).
- Adding backend servers or user logins (app remains 100% client-side zero-backend).

### Anti-Goals:
- Cheap generic AI slop: no purple/violet neon gradients everywhere, no low-contrast illegible text, no flashy distracting animations that hurt scientific focus.
- Cluttering the 3D viewport: all HUD elements must remain semi-transparent, unobtrusive, and collapsible.

---

## 3. Approaches Considered & Trade-offs

| Approach | Description | Trade-offs | Decision |
|---|---|---|---|
| **Approach 1: Full High-Tech Overhaul (Option A)** | Redesign tokens, Layout header, Floating Aerospace Dock, Layer Hierarchy, and Info Panel with live telemetry and monospace typography. | Touches multiple UI files, but delivers complete, cohesive professional immersion. | **SELECTED BY USER** |
| **Approach 2: CSS Theme Skinning Only (Option B)** | Only modify color variables in `index.css` without touching component structure. | Quickest, but leaves the same basic button layouts and lacks true telemetry feel. | Rejected |
| **Approach 3: Cyberpunk / Neon Over-the-Top** | Intense glowing neon lines, audio effects, scanlines. | Distracting for serious scientific study and feels like a video game rather than an authentic research console. | Rejected |

---

## 4. Architectural Decisions (Builder Review Resolutions)

1. **Telemetry Placement & State Architecture:**
   - **Call:** High-frequency telemetry (Coordinates, Lat/Long, Camera Altitude) is rendered directly inside `ExplorePage.tsx` using zero-rerender DOM refs via `live.ts`. The global header (`Layout.tsx`) maintains steady mission status indicators (`SYS: ONLINE • WEBGL2`), avoiding application-wide re-render thrashing.
2. **Theme Architecture:**
   - **Call:** Dark Obsidian Space is the **default primary theme**. Light mode support is preserved via `.light` class overrides for users who explicitly toggle, maintaining full accessibility.
3. **Earth Stratum Index:**
   - **Call:** Retain the fast, accessible single-column structure with the compositional/mechanical switch in the dock, augmented with depth indicators (`km`), state chips, and monospace styling on each layer item.
4. **Diagnostic Mode & Terminology:**
   - **Call:** Re-brand "Kuis" across routes into context-aware diagnostic challenges (`Uji Diagnostik`), keeping technical telemetry abbreviations (`SYS: ONLINE`, `WEBGL2`, `TRUE SCALE`) intact while maintaining Indonesian for all educational descriptions in `src/content/ui.ts`.

---

## 5. Technical Implementation Steps

1. **Design System & Tokens (`src/styles/index.css`)**:
   - Update CSS variables for deep obsidian space (`#050811`, `#0a0f1d`), ultra-fine glass borders (`rgba(255, 255, 255, 0.08)`), glowing accents (`#f59e0b`, `#06b6d4`, `#10b981`).
   - Define technical component classes: `.hud-dock`, `.telemetry-card`, `.data-metric`, `.stratum-item`.

2. **Mission Control Header (`src/ui/Layout.tsx`)**:
   - Refactor header into a sleek glass telemetry bar with live system badge, minimalist navigation pills, and `⌘K` search shortcut.

3. **Floating Aerospace Dock (`src/pages/explore/ActionBar.tsx`)**:
   - Build aerospace floating glass dock with precision SVGs for cutaway actions, futuristic cut angle slider, and scale mode toggle.

4. **Geological Depth Index (`src/pages/explore/LayerList.tsx`)**:
   - Style layer list as a high-precision stratum navigator with depth tags (`0–35 km`, etc.), realm indicators, and active glows.

5. **Science Dossier & Telemetry HUD (`src/pages/explore/InfoPanel.tsx` & `src/pages/explore/ExplorePage.tsx`)**:
   - Add telemetry cards for physical properties (Depth, Temperature, Pressure, Density) with monospace typography.
   - Add live coordinates / telemetry HUD readout overlay in the 3D globe viewport.

6. **Refinement of UI Labels (`src/content/ui.ts`)**:
   - Replace casual/childish labels with professional scientific terminology.

---

## 6. Verification Plan
- `npm run typecheck` passes with zero errors.
- `npm run test` passes.
- `npm run build` succeeds cleanly.
- Visual inspection via browser to ensure fluid 60fps interaction and stunning modern aesthetics.
