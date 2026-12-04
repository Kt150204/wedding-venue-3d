/* ==================================================================
   VENUE LAYOUT — single source of truth (units: FEET)

   Site: PARTY LAWN of the convention-hall master plan (Stylobate Design
   Studio, "AR_CON_MASTER PLAN LVL-R5", rev. R2 20-02-2025, Shamshabad).
   The lawn is a trapezoid marked on the plan as 303' (north edge),
   278'-5" (south edge), 135'-11" (east edge) and 135'-2" (slanted west
   edge) — 40,000 sq.ft.  The plan is drawn N.T.S., so the written
   dimensions are used and positions are read proportionally.

   Coordinate system (venue frame):
     -Z = EAST  (main stage end)         +Z = WEST (buffet / kitchen-shed end)
     -X = NORTH (convention hall side)   +X = SOUTH (bus parking side)
   i.e. the 2D decor reference (stage at the top) is laid along the lawn's
   long axis with the stage at the east end; the buffet sits at the west
   end in front of the kitchen shed's 15-ft screen wall (shortest service
   run), and the entrance (reference: "right side, facing left") lands on
   the south edge, facing into the lawn.

   VERIFIED (from drawings): lawn edges · kitchen shed 20'×60' · screen
   wall 15' high · main stage 60'×12' · cradle stage 24'×20'.
   EVERYTHING ELSE is a proportional estimate (flagged ok:false).
================================================================== */

/** Party lawn outline (venue frame). */
export const LAWN = {
  xN: -67.95, // north edge (303')
  xS: 67.95, // south edge (278'-5")
  zE: -60, // east edge (135'-11")
  zWN: -60 + 303, // west corner on the north edge
  zWS: -60 + 278.42, // west corner on the south edge
}
/** Lawn corners in order (x, z): NE, SE, SW, NW */
export const LAWN_POLY = [
  [LAWN.xN, LAWN.zE],
  [LAWN.xS, LAWN.zE],
  [LAWN.xS, LAWN.zWS],
  [LAWN.xN, LAWN.zWN],
]
/** West (slanted) edge z at a given x. */
export const lawnWestZ = (x) => LAWN.zWN + ((x - LAWN.xN) / (LAWN.xS - LAWN.xN)) * (LAWN.zWS - LAWN.zWN)
export const LAWN_CENTER = [0, (LAWN.zE + (LAWN.zWN + LAWN.zWS) / 2) / 2] // ≈ [0, 85]

// bounding box (kept for camera limits)
export const VENUE = { xMin: LAWN.xN, xMax: LAWN.xS, zMin: LAWN.zE, zMax: LAWN.zWN }
export const VENUE_W = VENUE.xMax - VENUE.xMin
export const VENUE_D = VENUE.zMax - VENUE.zMin

/** Kitchen shed 20'×60' with a 15'-high screen wall on its lawn side (from plan). */
export const KITCHEN = { x: 0, zWall: 199.3, depth: 20, length: 60, wallLength: 80, wallHeight: 15, shedHeight: 12 }

export const STAGE = { z: -52, width: 60, depth: 12, height: 3, sideDepth: 7, arcChord: 44 }
export const CRADLE = { x: -50, z: -19, width: 24, depth: 20, height: 2.25, rotY: Math.PI / 2 } // faces +X (toward guests)
export const SOFA_ROWS = [-28.5, -21.25, -14]
export const SOFA_X = [-19.5, -7.5, 7.5, 19.5]
export const SOFA_TABLE_X = [-13.5, 13.5]
export const CHAIR_ARC = { cx: 0, cz: -46, radii: [40, 43, 46], perSide: [7, 8, 8], pitch: 2.3, aisle: 3.5 }
export const CABANAS = [
  { id: 'cabanaA', x: 53, z: -26 },
  { id: 'cabanaB', x: 53, z: 3 },
]
export const CABANA = { width: 13, depth: 12, rotY: -Math.PI / 2 } // faces -X (into venue)
export const DJ = { x: 55.5, z: -11.5, width: 12, depth: 7, rotY: -Math.PI / 2 }
export const ENTRANCE = { x: 63, z: 100, opening: 14, rotY: -Math.PI / 2, gap: [91, 109] }
export const RUNNER = { x0: 15, x1: 55, z: 100, width: 6 }
export const VIEW_CUTTER = { x: 0, z: 95, width: 26, height: 16 }
export const DINING = [
  { x: -26, z: 138 },
  { x: 0, z: 140 },
  { x: 24, z: 138 },
]
export const COUNTER = { zFront: 191, xHalf: 46, zArm: 178, depth: 3, height: 3 }

/* ---------------- Sections (tap targets, info panel, camera) ----------------
   view: target [x,y,z], az (radians, 0 = camera on +Z side looking toward -Z),
   polar (radians from vertical), radius = size of region to frame (ft).        */
export const SECTIONS = [
  {
    id: 'stage',
    name: 'Main Curve Stage',
    short: 'Main Stage',
    center: [0, -46.5], size: [88, 16], height: 22,
    desc: 'A 60-ft curved ceremony stage with a radiating staircase. The backdrop centres on a Krishna-inspired golden flute with twin peacock feathers over shimmering gold strings, flanked by two LED screens, gold slat panels, candle pillars and curved colonnade wings. Floral garlands and warm LED edge lighting trim every step.',
    dims: [
      { k: 'Stage width', v: '60 ft', ok: true },
      { k: 'Stage depth (centre)', v: '12 ft', ok: true },
      { k: 'Platform height', v: '≈ 3 ft (4 risers of 9")', ok: false },
      { k: 'Backdrop height', v: '≈ 18 ft above stage', ok: false },
      { k: 'LED screens', v: '≈ 14 × 8 ft each', ok: false },
    ],
    view: { target: [0, 9, -47], az: 0.18, polar: 1.18, radius: 30 },
  },
  {
    id: 'cradle',
    name: 'Cradle Stage',
    short: 'Cradle',
    center: [-49, -19], size: [23, 27], height: 16,
    desc: 'An elevated cradle (jhoola) stage on the left lawn. A gilded swing seat hangs beneath a floral canopy with tied-back ivory drapes, a crystal chandelier and a curtain of warm string lights.',
    dims: [
      { k: 'Platform width', v: '24 ft', ok: true },
      { k: 'Platform depth', v: '20 ft', ok: true },
      { k: 'Platform height', v: '≈ 2.25 ft', ok: false },
      { k: 'Canopy height', v: '≈ 13 ft above platform', ok: false },
    ],
    view: { target: [-50, 6, -19], az: 1.05, polar: 1.15, radius: 16 },
  },
  {
    id: 'seating',
    name: 'Guest Seating',
    short: 'Seating',
    center: [0, -14], size: [46, 34], height: 4,
    desc: 'Three rows of four curved cream bouclé lounge sofas (12 total) with matching throw pillows and gold side tables, followed by three curved rows of sash-dressed ceremony chairs, all facing the main stage with a central aisle.',
    dims: [
      { k: 'Sofas', v: '3 rows × 4 = 12', ok: true },
      { k: 'Chair rows', v: '3 rows (46 chairs)', ok: true },
      { k: 'Sofa', v: 'Curved bouclé, ≈ 8.5 × 3.4 ft', ok: false },
      { k: 'Centre aisle', v: '≈ 6.5 ft', ok: false },
    ],
    view: { target: [0, 2, -17], az: 0.8, polar: 0.82, radius: 24 },
  },
  {
    id: 'cabanas',
    name: 'Luxury Cabanas',
    short: 'Cabanas',
    center: [53, -11.5], size: [13, 43], height: 13,
    desc: 'Two private lounge cabanas along the south edge with gilded posts, floral crowns, sheer champagne drapes, chandeliers, plush sofas and glowing lanterns. A DJ console with a lighting truss sits between them.',
    dims: [
      { k: 'Cabanas', v: '2', ok: true },
      { k: 'Footprint (each)', v: '≈ 13 × 12 ft', ok: false },
      { k: 'Height', v: '≈ 12 ft to floral crown', ok: false },
    ],
    view: { target: [52, 5, -11.5], az: -1.25, polar: 1.12, radius: 23 },
  },
  {
    id: 'dj',
    name: 'DJ Console',
    short: 'DJ',
    center: [55.5, -11.5], size: [7, 12], height: 12,
    desc: 'DJ console between the cabanas with a silver box truss, moving-head lights and speaker stacks.',
    dims: [
      { k: 'Footprint', v: '≈ 12 × 7 ft', ok: false },
      { k: 'Truss height', v: '≈ 11 ft', ok: false },
    ],
    view: { target: [54, 5, -11.5], az: -1.4, polar: 1.2, radius: 10 },
  },
  {
    id: 'entrance',
    name: 'Entrance Arch',
    short: 'Entrance',
    center: [62, 100], size: [12, 22], height: 17,
    desc: 'The welcome entrance on the south edge of the lawn (bus-parking side), facing into the venue. A dense floral arch with hanging jasmine-and-rose strings, floral urns on gilded pedestals and an ivory aisle runner lined with lanterns.',
    dims: [
      { k: 'Arch opening', v: '≈ 14 ft wide', ok: false },
      { k: 'Arch height', v: '≈ 16 ft', ok: false },
      { k: 'Orientation', v: 'Facing into the lawn', ok: true },
    ],
    view: { target: [60, 7, 100], az: -1.2, polar: 1.25, radius: 15 },
  },
  {
    id: 'viewcutter',
    name: 'View Cutter',
    short: 'View Cutter',
    center: [0, 95], size: [28, 3], height: 17,
    desc: 'A photo-worthy view-cutter screen separating the ceremony from dining: twin golden peacocks forming a heart on a pearl-and-gold bead curtain, crowned with marigold and magenta torans and hanging lanterns.',
    dims: [
      { k: 'Width', v: '≈ 26 ft', ok: false },
      { k: 'Height', v: '≈ 16 ft', ok: false },
    ],
    view: { target: [0, 8, 95], az: 0.1, polar: 1.32, radius: 15 },
  },
  {
    id: 'dining',
    name: 'Dining Tables',
    short: 'Dining',
    center: [-1, 139], size: [62, 12], height: 6,
    desc: 'Three round dining tables in ivory linen with gold chargers, glassware, raised floral centrepieces and gold chiavari chairs.',
    dims: [
      { k: 'Tables', v: '3 round', ok: true },
      { k: 'Table diameter', v: '≈ 6 ft (8 seats each)', ok: false },
    ],
    view: { target: [0, 2, 139], az: 0.3, polar: 1.05, radius: 22 },
  },
  {
    id: 'buffet',
    name: 'Buffet Counter (U-shape)',
    short: 'Buffet',
    center: [0, 185.5], size: [96, 16], height: 6,
    desc: 'A U-shaped buffet with backlit gold fluted fascia, marble tops, silver chafing dishes, lanterns, plate stations, a long floral centrepiece and potted palms at each end.',
    dims: [
      { k: 'Front run', v: '≈ 95 ft', ok: false },
      { k: 'Return arms', v: '≈ 12 ft each', ok: false },
      { k: 'Counter', v: '≈ 3 ft deep × 3 ft high', ok: false },
    ],
    view: { target: [0, 4, 187], az: Math.PI - 0.38, polar: 1.08, radius: 34 },
  },
  {
    id: 'kitchen',
    name: 'Kitchen Shed & Screen Wall',
    short: 'Kitchen',
    center: [0, 209.3], size: [80, 21], height: 15,
    desc: 'Existing kitchen shed at the west end of the party lawn (from the master plan). Its 15-ft screen wall faces the lawn and forms the backdrop of the U-shaped buffet, so catering runs straight from the kitchen to the counters while staying out of sight.',
    dims: [
      { k: 'Kitchen shed', v: '20 × 60 ft', ok: true },
      { k: 'Screen wall height', v: '15 ft', ok: true },
      { k: 'Screen wall length', v: '≈ 80 ft (scaled)', ok: false },
      { k: 'Shed roof height', v: '≈ 12 ft', ok: false },
    ],
    view: { target: [0, 6, 205], az: 2.75, polar: 1.08, radius: 34 },
  },
]
export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]))

/* ---------------- Preset camera views ----------------
   azPortrait / radiusPortrait are used on tall (phone) screens.          */
export const VIEWS = {
  aerial: { target: [0, 0, 92], az: 0.78, polar: 0.95, radius: 132, azPortrait: 0.32, radiusPortrait: 84 },
  // top: north-up like the master plan on wide screens; stage-up like the decor reference on phones
  top: { target: [0, 0, 85], az: Math.PI / 2, polar: 0.0001, radius: 100, azPortrait: 0, radiusPortrait: 82 },
  front: { target: [0, 7, -18], az: 0, polar: 1.36, radius: 58, radiusPortrait: 66 },
  side: { target: [0, 4, 92], az: Math.PI / 2, polar: 1.14, radius: 150, radiusPortrait: 160 },
  intro: { target: [0, 2, 80], az: 0.95, polar: 0.98, radius: 140, azPortrait: 0.45, radiusPortrait: 88 },
}
/** Ground-level walkthrough start: standing behind the chairs looking at the stage. */
export const WALK_START = { pos: [0, 5.5, 8], look: [0, 6, -46] }
export const EYE = 5.5
