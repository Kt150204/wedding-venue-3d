# Wedding Venue Design — Interactive 3D

A browser-based, to-scale 3D model of the wedding venue plan. Clients open a link on their phone, tablet or computer and can orbit, zoom, walk through at eye level and tap any structure for details. Nothing needs to be installed.

![Aerial view](screenshots/01-aerial-day.jpg)

## What's in the venue

| Area | Notes |
|---|---|
| Main curve stage | 60 × 12 ft curved platform with a radiating staircase, a flute and twin-peacock-feather backdrop, two LED screens, gold slat panels, candle pillars and colonnade wings |
| Cradle stage | 24 × 20 ft raised platform with a hanging gilded swing, floral canopy, drapes, chandelier and string-light curtain |
| Guest seating | 3 rows × 4 lounge sofas with side tables, then 3 curved rows of sash chairs (46) |
| Cabanas + DJ | 2 draped cabanas with sofas and chandeliers; DJ console with truss, moving heads and speakers in between |
| Entrance | Floral arch facing into the venue, jasmine and rose strings, urns, a welcome sign and a lantern-lined runner |
| View cutter | Twin golden peacocks on a bead curtain with marigold and magenta torans |
| Dining | 3 round tables with linen, chargers, glassware, centrepieces and gold chiavari chairs |
| Buffet | U-shaped counter with backlit gold fascia, chafing dishes, lanterns and palms |
| Boundary | Floral hedge with twinkling fairy lights and lantern posts |

About 12,600 individual flowers are drawn in a single GPU pass.

## Using the experience

- **Rotate:** drag. **Zoom:** pinch or scroll. **Pan:** two fingers or right-drag.
- **Section chips** (bottom) fly the camera to each area. Tapping a structure in the 3D view does the same and opens its info card.
- **Camera rail:** Walk, Top, Front, Side, Reset, Zoom + and −.
- **Walk mode:** drag to look around, tap the lawn to walk there, or use the on-screen pad (WASD or arrow keys on desktop).
- **Top bar:** Day / Evening lighting, Labels & dimensions (ruler), Full screen, and **⋯** for:
  - screenshot
  - GLB download
  - AR (USDZ)
  - graphics quality
  - assumptions

On iPhone, Safari doesn't allow true full-screen for web pages. Use **Share → Add to Home Screen** and it opens full-screen like an app.

## Dimensions: what's verified and what's estimated

Units are feet. Only two dimensions come from the plan:

- **Main stage:** 60 ft wide × 12 ft deep
- **Cradle stage:** 24 ft wide × 20 ft deep

Everything else is a proportional estimate from the drawing plus standard event-furniture sizes. The app labels each one "Estimated" in the info cards and in the Labels mode:

| Item | Estimate |
|---|---|
| Overall lawn | ≈ 124 × 124 ft |
| Stage height | ≈ 3 ft (4 risers of 9") |
| Backdrop height | ≈ 18 ft above the stage |
| LED screens | ≈ 14 × 8 ft |
| Cabanas | ≈ 13 × 12 ft |
| Sofas | ≈ 7.5 × 3 ft |
| View cutter | ≈ 26 × 16 ft |
| Dining tables | ≈ 6 ft round |
| Buffet | ≈ 95 ft front run, 12 ft arms, 3 ft deep |
| Entrance arch | ≈ 14 ft opening, 16 ft high |

All positions and sizes live in one file, [src/config/layout.js](src/config/layout.js). Change a number there and the model updates.

**Cradle orientation.** The plan draws the cradle stage as 20 ft across × 24 ft tall but labels it "24 ft (W) × 20 ft (D)". It is modelled facing the guests, toward the centre of the lawn, so both readings hold.

The plan has no exact chair count; 46 is an estimate.

## Run locally

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173 (also shown on your LAN for phone testing)
npm run build      # production build in ./dist
npm run preview    # serve the production build
```

## Deploy

The site is fully static (HTML, JS and assets only; no server).

- **GitHub Pages:** pushing to `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml), which builds and publishes. In the repo, set **Settings → Pages → Source: GitHub Actions** (one time).
- **Netlify / Vercel / any static host:** build command `npm run build`, output folder `dist`.

The build uses relative paths, so it also works from a sub-folder.

## 3D model downloads

- `public/models/wedding-venue.glb`: complete venue at real scale (meters), about 18 MB. Opens in Blender, Windows 3D Viewer, online glTF viewers and similar tools.
- `public/models/wedding-venue.usdz`: iPhone and iPad AR Quick Look at **1:40 tabletop scale**, about 38 MB, with a lighter flower density.

After changing the design, regenerate both files with `npm run dev` and then, in a second terminal, `npm run export-models`. To re-capture `./screenshots`, run `npm run screenshots` the same way. Both scripts drive a locally installed Chrome or Edge.

## Tech

- **Stack:** React, Vite, Three.js, React Three Fiber, drei, postprocessing
- **Geometry and textures:** fully procedural, with no external model or texture downloads; the first visit loads about 450 KB of gzipped JS
- **Mobile:**
  - instanced furniture and florals
  - static shadow map, rendered once
  - adaptive resolution
  - lighter flower meshes on phones
  - a "Battery" quality mode

## Project layout

```
src/config/layout.js     positions, dimensions, section info, camera presets
src/scene/*.jsx          venue sections, environment, camera rig, labels
src/three/*.js           procedural geometry, materials, canvas textures, florals
src/ui/                  loader, intro, toolbar, info panel, walk pad
src/export.js            GLB / USDZ exporter (bakes instances for viewers and AR)
```
