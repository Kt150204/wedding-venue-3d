# Wedding Venue Design — Interactive 3D

A browser-based, to-scale 3D model of the wedding decor plan, set on the real **Party Lawn** (40,000 sq.ft) of the convention-hall master plan. Clients open a link on their phone, tablet or computer and can orbit, zoom, walk through at eye level and tap any structure for details. Nothing needs to be installed.

![Aerial view](screenshots/01-aerial-day.jpg)

## The site

The decor sits on the Party Lawn from the master plan (*AR_CON_MASTER PLAN LVL-R5*, rev. R2, 20-02-2025):

- The lawn is a trapezoid:
  - 303 ft north edge
  - 278 ft 5 in south edge
  - 135 ft 11 in east edge
  - 135 ft 2 in slanted west edge
- The existing **kitchen shed** (20 × 60 ft) and its **15 ft screen wall** stand at the west end.
- The convention hall, lobby, lotus pond, driveways and bus parking are shown around the lawn as plain context blocks. Their footprints are approximate and their heights are estimated.

The decor reference was drawn portrait, with the stage at the top and the 60 ft stage spanning about half the width. That matches the lawn's 136 ft short side, so the decor runs along the lawn's length:

- **Main stage** at the east end.
- **Buffet** at the west end, in front of the kitchen screen wall, for the shortest service run.
- **Entrance** on the south edge, from the bus-parking side, facing into the lawn. This is "right side, facing left" in the decor drawing.

The **Top** view shows north-up on computers, matching the master plan, and stage-up on phones, matching the decor drawing.

## What's in the venue

| Area | Notes |
|---|---|
| Main curve stage | 60 × 12 ft curved platform with a radiating staircase, a flute and twin-peacock-feather backdrop, two LED screens, gold slat panels, candle pillars and colonnade wings |
| Cradle stage | 24 × 20 ft raised platform with a hanging gilded swing, floral canopy, drapes, chandelier and string-light curtain |
| Guest seating | 3 rows × 4 curved cream bouclé sofas (the client's sofa design: one curved seat, drum arms, 4 matching pillows, gold bun feet) with side tables, then 3 curved rows of sash chairs (46) |
| Cabanas + DJ | 2 draped cabanas with sofas and chandeliers; DJ console with truss, moving heads and speakers in between |
| Entrance | Floral arch facing into the venue, jasmine and rose strings, urns, a welcome sign and a lantern-lined runner |
| View cutter | Twin golden peacocks on a bead curtain with marigold and magenta torans |
| Dining | 3 round tables with linen, chargers, glassware, centrepieces and gold chiavari chairs |
| Buffet | U-shaped counter with backlit gold fascia, chafing dishes, lanterns and palms |
| Boundary | Floral hedge along the lawn outline, with twinkling fairy lights and lantern posts |
| Kitchen shed | Existing 20 × 60 ft shed with a 15 ft screen wall behind the buffet (from the master plan) |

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

Units are feet. These come from the drawings:

- **Party lawn:** 303 ft / 278 ft 5 in × 135 ft 11 in (40,000 sq.ft), from the master plan
- **Kitchen shed:** 20 × 60 ft, with a 15 ft screen wall, from the master plan
- **Main stage:** 60 ft wide × 12 ft deep, from the decor plan
- **Cradle stage:** 24 ft wide × 20 ft deep, from the decor plan

The master plan is marked N.T.S. (not to scale), so its written dimensions are used. Positions such as the kitchen shed's are scaled from the drawing.

Everything else is a proportional estimate from the decor drawing plus standard event-furniture sizes. The app labels each one "Estimated" in the info cards and in the Labels mode:

| Item | Estimate |
|---|---|
| Screen wall length | ≈ 80 ft (scaled from the plan) |
| Stage height | ≈ 3 ft (4 risers of 9") |
| Backdrop height | ≈ 18 ft above the stage |
| LED screens | ≈ 14 × 8 ft |
| Cabanas | ≈ 13 × 12 ft |
| Curved sofas | ≈ 8.5 × 3.4 ft |
| View cutter | ≈ 26 × 16 ft |
| Dining tables | ≈ 6 ft round |
| Buffet | ≈ 95 ft front run, 12 ft arms, 3 ft deep |
| Entrance arch | ≈ 14 ft opening, 16 ft high |

All positions and sizes live in one file, [src/config/layout.js](src/config/layout.js). Change a number there and the model updates.

**Cradle orientation.** The plan draws the cradle stage as 20 ft across × 24 ft tall but labels it "24 ft (W) × 20 ft (D)". It is modelled facing the guests, toward the centre of the lawn, so both readings hold.

The plan has no exact chair count; 46 is an estimate.

**Open lawn.** The decor drawing compresses the lawn's length. At true scale, the listed items fill the east (ceremony) and west (dining) ends, leaving open lawn around the view cutter. That space can take more dining tables, lounges or a dance floor; change the counts and positions in [src/config/layout.js](src/config/layout.js).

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

- `public/models/wedding-venue.glb`: the party lawn and all decor at real scale (meters), about 21 MB. The surrounding buildings are not included. Opens in Blender, Windows 3D Viewer, online glTF viewers and similar tools.
- `public/models/wedding-venue.usdz`: iPhone and iPad AR Quick Look at **1:100 scale**, so the lawn is about 0.9 m long. About 44 MB, with a lighter flower density.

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
