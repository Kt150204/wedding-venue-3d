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

The decor reference was drawn portrait, with the stage at the top and the 60 ft stage spanning about half the width. That matches the lawn's 136 ft short side, so the decor runs along the lawn's length. The layout follows the client's hand-drawn sketch (rev. 2):

- **Ceremony half (east):** main stage, with the DJ beside it on the north (left) side. The sofas on three arcs start about 25 ft from the bottom step, followed by three straight rows of chairs and three round tables per side. The cradle stage is on the north side, turned to face the main stage. On the south (right) side, beside the stage, are the two activity cabanas, Kundan Mehndi and Design Your Thali Covers, with a lit "tree highlight" between them; a second tree highlight stands further along the south side.
- **Peacock view cutter** just ahead of the dining area.
- **Dining half (west):** a large U of food counters wraps four round tables, a square plate station in the middle and ten standing cocktail tables (the green dots in the sketch), in front of the kitchen screen wall.
- **Arrival:** guests come from the bus parking through the main floral arch in the south hedge, near the food counters. A lantern-lined pathway runs along the south edge, behind the counters, to the inner arch. The inner arch opens sideways into the lawn onto a runner (the green bar in the sketch) that leads to the view cutter.

The **Top** view shows north-up on computers, matching the master plan, and stage-up on phones, matching the decor drawing.

## What's in the venue

| Area | Notes |
|---|---|
| Main curve stage | 60 × 12 ft curved platform with a radiating staircase, a flute and twin-peacock-feather backdrop, two LED screens, gold slat panels and candle pillars; the stage floor continues under the curved colonnade wings on either side (≈ 92 ft overall) |
| Cradle stage | 24 × 20 ft raised platform facing the main stage, with a hanging gilded swing, floral canopy, drapes, chandelier and string-light curtain |
| Guest seating | 18 curved cream bouclé sofas on 3 arcs around the stage (the client's sofa design: one curved seat, drum arms, 4 matching pillows, gold bun feet) with gold side tables; 3 straight rows × 5 sash chairs per side (30); 3 round tables per side |
| Activities + tree highlights | 2 draped activity cabanas with name boards and chandeliers. **Kundan Mehndi:** guest sofa, artist stools, a tray of henna cones and bowls of kundan stones, and an easel of designs. **Design Your Thali Covers:** a craft table with thalis, colourful covers, ribbon and bead trims, four poufs and a display stand of finished covers. 2 feature trees lit with fairy lights, hanging light strings and lanterns |
| DJ | Console beside the main stage (north side), angled to the guests, with truss, moving heads and speakers |
| Entrances | Main floral arch in the south hedge (bus-parking side) with the welcome sign; a lantern-lined pathway along the south edge; an inner arch opening into the lawn onto the runner |
| View cutter | Gold bead-string curtain (about 180 strings) forming twin peacocks that face each other, flanked by jaali-lattice bead panels. Their necks frame a heart and their feathered tails flow to a beaded base. It stands just ahead of the dining area, set back from the runner so the entrance way stays open. Marigold and magenta torans, white floral pillars and hanging lanterns |
| Dining | 4 round tables with linen, chargers, glassware, centrepieces and gold chiavari chairs; a 6 × 6 ft square plate station in the middle with stacks of plates around a floral centrepiece |
| Standing tables | 10 cocktail tables (2 ft top × 3.5 ft high) from the client catalogue, alternating **Gold Black** (black glass top, gold rods with a mid collar, disc base) and **Golden Pipes** (white marble top, gold wire hourglass frame) |
| Food counters | Large U (north arm, west run, south arm) with backlit gold fascia, marble tops, chafing dishes, lanterns and palms |
| Boundary | Floral hedge along the lawn outline, with twinkling fairy lights and lantern posts |
| Kitchen shed | Existing 20 × 60 ft shed with a 15 ft screen wall behind the buffet (from the master plan) |

About 18,000 individual flowers are drawn in a single GPU pass.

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
| Stage with colonnade wings | ≈ 92 ft wide |
| Stage to first sofas | ≈ 25 ft |
| Activity cabanas | ≈ 13 × 12 ft |
| Curved sofas | ≈ 8.5 × 3.4 ft |
| View cutter | ≈ 42 × 16 ft |
| Dining tables | ≈ 6 ft round; plate station ≈ 6 × 6 ft |
| Food counters | ≈ 107 ft west run, 2 × 66 ft arms, 3 ft deep |
| Entrance arches | ≈ 14 ft opening, 16 ft high |
| Entrance pathway | ≈ 80 × 7 ft |

The standing cocktail tables (2 × 3.5 ft) come from the client's catalogue.

All positions and sizes live in one file, [src/config/layout.js](src/config/layout.js). Change a number there and the model updates.

**Cradle orientation.** The plan draws the cradle stage as 20 ft across × 24 ft tall but labels it "24 ft (W) × 20 ft (D)". At the client's request it is turned to face the main stage; the 24 ft side is its front.

Furniture counts follow the client's sketch; the exact spacing is estimated.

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

- `public/models/wedding-venue.glb`: the party lawn and all decor at real scale (meters), about 32 MB. The surrounding buildings are not included. Opens in Blender, Windows 3D Viewer, online glTF viewers and similar tools.
- `public/models/wedding-venue.usdz`: iPhone and iPad AR Quick Look at **1:100 scale**, so the lawn is about 0.9 m long. About 69 MB, with a lighter flower density.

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
