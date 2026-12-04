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
// cradle sits level with the chair block on the north side (client sketch, rev. 2), turned to face the main stage
const CRADLE_AT = { x: -48, z: 22 }
export const CRADLE = { ...CRADLE_AT, width: 24, depth: 20, height: 2.25, rotY: Math.atan2(0 - CRADLE_AT.x, -46 - CRADLE_AT.z) }

// "Play the Tabla" ("jagh") activity station (client reference design). Client sketch rev. 3: on the north (left)
// edge past the view cutter, just before the food counters begin, facing across the lawn
export const TABLA = { x: -56, z: 104, rotY: Math.PI / 2 }

/* Guest seating (client sketch, rev. 2): 18 curved sofas on three arcs around the stage,
   then three straight rows of 5 chairs per side, then 3 round tables per side. */
// set back from the stage (client feedback): ≈ 25 ft from the bottom step to the first sofas
export const SOFA_ARC = { cz: -46, radii: [36, 45, 54], perSide: 3, aisle: 5, pitch: 11.1 }
export const CHAIR_ROWS = { z: [18, 22.5, 27], x: [9.5, 12.5, 15.5, 18.5, 21.5] } // per side (mirrored)

// activity cabanas on the south (right) side, in two pairs (client map mark-up): one pair mid-lawn, just stage-side
// of the second tree highlight (red boxes), and a second pair with the same two activities further along, between
// that tree and the inner entrance arch
const MEHNDI = { kind: 'mehndi', title: 'Kundan Mehndi', sub: 'henna art with kundan stones' }
const THALI = { kind: 'thali', title: 'Design Your Thali Covers', sub: 'decorate & take home' }
export const CABANAS = [
  { id: 'mehndi', x: 57, z: 24, ...MEHNDI },
  { id: 'thali', x: 57, z: 42, ...THALI },
  // by the entrance: open activity stalls, a flex backdrop with a table in front (client reference)
  { id: 'mehndi2', x: 57, z: 79, ...MEHNDI, style: 'stall', lines: ['KUNDAN', 'MEHNDI'] },
  { id: 'thali2', x: 57, z: 95, ...THALI, style: 'stall', lines: ['DESIGN YOUR', 'THALI COVERS'] },
]
export const CABANA = { width: 13, depth: 12, rotY: -Math.PI / 2 } // faces -X (into venue)
// DJ consoles on both sides of the stage (client feedback), angled toward the guests. The right-hand one stands on
// the south edge just past the tree highlight beside the stage (client map mark-up, green box), facing the seating.
export const DJ = { x: -54, z: -47, width: 12, depth: 7, rotY: 0.35 }
export const DJS = [
  { id: 'dj', ...DJ },
  { id: 'dj2', ...DJ, x: 57, z: -24, rotY: -Math.PI / 2 + 0.25 },
]
// lit "tree highlights" (client sketch): one beside the stage ahead of the right DJ, one further along the south side
export const FEATURE_TREES = [
  { x: 57, z: -38.5 },
  { x: 57, z: 58 },
]

// Arrival (client feedback): the pathway runs outside the lawn, along the bus parking beside the south hedge.
// Guests pass the main arch at the west end of the parking, walk the lantern-lined pathway toward the stage end,
// then turn through the inner arch, set in a gap in the south hedge, onto the runner leading to the view cutter.
/** Gap in the south hedge for the inner arch (ft, along Z). */
export const SOUTH_GAP = { z0: 105, z1: 127 }
const PATH_X = LAWN.xS + 12 // pathway centre line on the parking, clear of the hedge and the bus bays
export const ENTRANCES = [
  { id: 'inner', x: LAWN.xS, z: 116, rotY: -Math.PI / 2, sign: false }, // in the hedge gap, faces -X into the lawn
  { id: 'main', x: PATH_X, z: 206, rotY: Math.PI, sign: true }, // west end of the parking, guests walk -Z
]
export const ENTRANCE = { ...ENTRANCES[0], opening: 14 }
export const RUNNER = { x0: 15, x1: PATH_X + 3.5, z: 116, width: 6 } // pathway -> inner arch -> view cutter (green bar)
export const PATHWAY = { x: PATH_X, z0: 119, z1: LAWN.zWS - 4, width: 7, lanterns: [126, 190] } // on the parking

// set back from the runner so it screens the dining area without blocking the entrance way (client mark-up)
export const VIEW_CUTTER = { x: -4, z: 123.5, width: 25, height: 18 } // free-standing, no backdrop wall

// vanity caravan (client feedback): parked on the service road behind the cradle stage, between the north hedge and
// the convention hall, lengthwise along the hedge with its door side facing the lawn (+X). `front` = distance from its
// centre line to the hedge, along the door side.
const CARAVAN_X = -86
export const CARAVAN = { x: CARAVAN_X, z: 45, length: 36, width: 8.5, height: 12, rotY: Math.PI / 2, front: LAWN.xN - CARAVAN_X }

// Round tables (6 ft, 8 seats): 3 per side behind the chairs + 4 in the dining area
export const DINING = [
  { x: -17, z: 50 }, { x: -35, z: 50 }, { x: -26, z: 64 },
  { x: 17, z: 50 }, { x: 35, z: 50 }, { x: 26, z: 64 },
  // dining area, set 9 ft back from the view cutter (client feedback)
  { x: -41, z: 137 }, { x: -25, z: 155 }, { x: 27, z: 137 }, { x: 11, z: 155 },
]
export const SQUARE_TABLES = [{ x: -7, z: 139 }] // plate station (no seating)
/** Standing cocktail tables (2 ft × 3.5 ft) — the green dots of the sketch. */
export const COCKTAIL = [
  { x: -52.5, z: 128 }, { x: -52.5, z: 152 },
  { x: -50, z: 183 }, { x: -33, z: 183 }, { x: -16, z: 183 }, { x: 1, z: 183 }, { x: 18, z: 183 }, { x: 35, z: 183 },
  { x: 37.5, z: 129 }, { x: 37.5, z: 152 },
].map((t, i) => ({ ...t, type: i % 2 ? 'pipes' : 'black' }))

// U-shaped food counters wrapping the dining area (north arm, west run, south arm)
export const COUNTER = { zFront: 191, xLeft: -60, xRight: 44, zArm: 124, depth: 3, height: 3 }

/* ---------------- Sections (tap targets, info panel, camera) ----------------
   view: target [x,y,z], az (radians, 0 = camera on +Z side looking toward -Z),
   polar (radians from vertical), radius = size of region to frame (ft).        */
export const SECTIONS = [
  {
    id: 'stage',
    name: 'Main Curve Stage',
    short: 'Main Stage',
    center: [0, -46.5], size: [93, 16], height: 22,
    desc: 'A 60-ft curved ceremony stage with a radiating staircase. The backdrop centres on Krishna’s flute, built in 3D (client reference design): a pearl-encrusted sculpture of two hands, wrists stacked with bangles, holding a bansuri with a hanging tassel, rising from a meadow of hydrangea, roses and delphinium. Behind it, sage damask sheers hang in two layers, with five rows of pearl strings in front of them, one behind the other, so the two beaded peacock feathers curl forward out of the curtain. Two LED screens, gold slat panels and candle pillars flank the centre. The stage floor continues out under the curved colonnade wings on either side, so the colonnades stand on the stage. Floral garlands and warm LED edge lighting trim every step.',
    dims: [
      { k: 'Main stage', v: '60 × 32 ft', ok: true },
      { k: 'Semi-circle stage depth', v: '16 ft', ok: true },
      { k: 'LED screens', v: '2 × (12 × 12 ft)', ok: true },
    ],
    view: { target: [0, 9, -47], az: 0.18, polar: 1.18, radius: 30 },
  },
  {
    id: 'cradle',
    name: 'Cradle Stage',
    short: 'Cradle',
    center: [-46, 20], size: [30, 30], height: 16,
    desc: 'A raised stage on the north lawn, level with the chair block and turned to face the main stage (client reference design). Front and centre stands the silver cradle (palna): two carved pillar stands on plinth bases with scroll brackets, joined by a scalloped arch with a leaf crest, with the cradle box hanging on chains, its embossed rosette panels lined in quilted lavender velvet. Behind it, a mint stage printed with pink lotuses, a hand-painted Pichwai-style jungle backdrop, and two green poles crowned with hoops of hanging jasmine, greenery and amaranth strings, with a rail of strings between them. Four cane chairs sit behind the cradle, in front of the backdrop with gold vases of tall grass either side and flower beds along its foot.',
    dims: [
      { k: 'Platform width', v: '24 ft', ok: true },
      { k: 'Platform depth', v: '20 ft', ok: true },
      { k: 'Platform height', v: '≈ 2.25 ft', ok: false },
      { k: 'Backdrop', v: '≈ 23 × 12.5 ft above platform', ok: false },
      { k: 'Garland poles', v: '≈ 15.5 ft above platform', ok: false },
      { k: 'Silver cradle', v: '≈ 6 ft wide, 7 ft to the crest', ok: false },
    ],
    view: { target: [-48, 6, 22], az: CRADLE.rotY - 0.45, polar: 1.15, radius: 17 },
  },
  {
    id: 'tabla',
    name: 'Play the Tabla Station',
    short: 'Tabla',
    center: [-56, 104], size: [14, 14], height: 12,
    desc: 'An activity station on the north (left) side of the lawn, past the view cutter and just before the food counters (client sketch and reference design). Guests strike the drum skin set into a white board, “Play the Tabla & get your special Spiced Guava cocktail”, framed by two vintage lamp posts with scalloped shades. On a white rug: tablas on white jaali pedestals, a carved wooden chest with an urn of orange flowers and amaranth, brass urns, pampas and tall grass, white lanterns, candles in glass and small spotlights on the board.',
    dims: [
      { k: 'Board', v: '≈ 8 × 10 ft', ok: false },
      { k: 'Lamp posts', v: '≈ 11 ft', ok: false },
      { k: 'Rug', v: '≈ 12 × 9 ft', ok: false },
    ],
    view: { target: [-56, 4.5, 104], az: Math.PI / 2, polar: 1.3, radius: 9.5, radiusPortrait: 10, polarPortrait: 1.0 },
  },
  {
    id: 'seating',
    name: 'Guest Seating',
    short: 'Seating',
    center: [0, 22], size: [74, 80], height: 4,
    desc: 'Eighteen curved cream bouclé sofas on three arcs around the stage, then three straight rows of oval-back chairs on each side (client reference design: limed oak with carved rosettes and fluted legs, cream velvet seats, backs embroidered with a flowering tree or a pair of peacocks) and three round tables per side behind them, all facing the main stage with a wide central aisle.',
    dims: [
      { k: 'Curved sofas', v: '3 arcs × 6 = 18', ok: true },
      { k: 'Chairs', v: '3 rows × 5 per side = 30', ok: true },
      { k: 'Round tables', v: '3 per side = 6', ok: true },
      { k: 'Sofa', v: 'Curved bouclé, ≈ 8.5 × 3.4 ft', ok: false },
      { k: 'Centre aisle', v: '≈ 10 ft', ok: false },
      { k: 'Stage to first sofas', v: '≈ 25 ft', ok: false },
    ],
    view: { target: [0, 2, 16], az: 0.7, polar: 0.85, radius: 36 },
  },
  {
    id: 'cabanas',
    name: 'Activities: Kundan Mehndi & Thali Covers',
    short: 'Activities',
    center: [57, 33], size: [14, 32], height: 13,
    desc: 'Two activity cabanas side by side on the south side, midway along the lawn just before the second lit tree highlight (client map mark-up). Kundan Mehndi: a mehndi artist\'s corner with a guest sofa, artist stools and trays of henna cones and kundan stones. Design Your Thali Covers: a craft table set with thalis, colourful covers and trays of trims for guests to decorate their own. Both have gilded posts, floral crowns, sheer champagne drapes, chandeliers, name boards and lanterns.',
    dims: [
      { k: 'Activities', v: 'Kundan Mehndi · Thali Covers', ok: true },
      { k: 'Position', v: 'South side, beside the second tree', ok: true },
      { k: 'Footprint (each)', v: '≈ 13 × 12 ft', ok: false },
      { k: 'Height', v: '≈ 12 ft to floral crown', ok: false },
    ],
    view: { target: [55, 5, 33], az: -1.2, polar: 1.12, radius: 26, azPortrait: -1.45, radiusPortrait: 34 },
  },
  {
    id: 'cabanas2',
    name: 'Activity Stalls by the Entrance: Kundan Mehndi & Thali Covers',
    short: 'Activities 2',
    center: [57, 87], size: [14, 30], height: 9,
    desc: 'Two open activity stalls on the south side, between the second tree highlight and the inner entrance arch (client reference). Each has a printed flex backdrop with a sunburst print and a framed signboard, in a pink frame, and a long table in front with a white top cloth over a pleated pink and lavender skirt. Kundan Mehndi: trays of henna cones, bowls of kundan stones, hand-rest cushions and a stand of design cards, with stools for the artists and guests. Design Your Thali Covers: thalis with decorated dome covers, fabric covers in progress, ribbon spools and dishes of beads and sequins.',
    dims: [
      { k: 'Activities', v: 'Kundan Mehndi · Thali Covers', ok: true },
      { k: 'Position', v: 'Between the second tree and the entrance', ok: true },
      { k: 'Flex backdrop (each)', v: '≈ 10 × 8 ft', ok: false },
      { k: 'Table (each)', v: '≈ 8 × 2.6 ft, 2.6 ft high', ok: false },
    ],
    view: { target: [55, 5, 87], az: -1.2, polar: 1.12, radius: 24, azPortrait: -1.45, radiusPortrait: 32 },
  },
  {
    id: 'dj',
    name: 'DJ Console (Left)',
    short: 'DJ Left',
    center: [-54, -47], size: [13, 9], height: 12,
    desc: 'One of two matching DJ consoles, one on each side of the main stage (client request). This one stands on the north (left) side, angled toward the guests, with a silver box truss, moving-head lights and speaker stacks.',
    dims: [
      { k: 'Footprint', v: '≈ 12 × 7 ft', ok: false },
      { k: 'Truss height', v: '≈ 11 ft', ok: false },
    ],
    view: { target: [-53, 5, -46], az: 0.2, polar: 1.2, radius: 14 },
  },
  {
    id: 'dj2',
    name: 'DJ Console (Right)',
    short: 'DJ Right',
    center: [57, -24], size: [9, 13], height: 12,
    desc: 'The matching DJ console on the south (right) side (client request), standing by the south hedge just past the lit tree highlight beside the stage and facing the guest seating, with a silver box truss, moving-head lights and speaker stacks.',
    dims: [
      { k: 'Footprint', v: '≈ 12 × 7 ft', ok: false },
      { k: 'Truss height', v: '≈ 11 ft', ok: false },
    ],
    view: { target: [55, 5, -24], az: -1.3, polar: 1.2, radius: 16 },
  },
  {
    id: 'caravan',
    name: 'Vanity Caravan',
    short: 'Caravan',
    center: [-86, 45], size: [15, 40], height: 13,
    desc: 'A luxury vanity caravan parked on the service road behind the cradle stage, between the north hedge and the convention hall, with its door, awning and steps facing the lawn. A short carpet with potted palms and lanterns leads from the steps to the hedge.',
    dims: [
      { k: 'Caravan', v: '≈ 36 × 8.5 ft, 12 ft high', ok: false },
      { k: 'Position', v: 'Road behind the cradle stage', ok: true },
    ],
    view: { target: [-84, 4, 45], az: 1.15, polar: 0.95, radius: 30 },
  },
  {
    id: 'entrance',
    name: 'Inner Entrance',
    short: 'Entrance',
    center: [64, 116], size: [16, 22], height: 17,
    desc: 'The floral arch set in a gap in the south hedge, where the pathway from the parking turns into the lawn in line with the view cutter. A dense floral arch with hanging jasmine-and-rose strings and floral urns; an ivory runner lined with lanterns leads guests toward the peacock view cutter.',
    dims: [
      { k: 'Arch opening', v: '≈ 14 ft wide', ok: false },
      { k: 'Arch height', v: '≈ 16 ft', ok: false },
      { k: 'Position', v: 'In the south hedge, facing into the lawn', ok: true },
    ],
    view: { target: [63, 7, 116], az: -1.25, polar: 1.25, radius: 18 },
  },
  {
    id: 'pathway',
    name: 'Entrance Pathway',
    short: 'Pathway',
    center: [80, 165], size: [20, 100], height: 17,
    desc: 'The entrance pathway runs outside the lawn, on the bus parking beside the south hedge (client feedback). Guests pass the main floral arch at the west end of the parking, walk the lantern-lined ivory pathway along the hedge, and turn through the inner arch into the lawn.',
    dims: [
      { k: 'Pathway length', v: '≈ 95 ft', ok: false },
      { k: 'Pathway width', v: '≈ 7 ft', ok: false },
      { k: 'Main arch', v: 'West end of the parking', ok: true },
      { k: 'Position', v: 'On the bus parking, beside the south hedge', ok: true },
    ],
    view: { target: [78, 4, 168], az: 2.8, polar: 1.12, radius: 48 },
  },
  {
    id: 'viewcutter',
    name: 'Peacock Bead View Cutter',
    short: 'View Cutter',
    center: [-4, 123.5], size: [27, 8], height: 18,
    desc: 'A view cutter separating the ceremony from dining (client reference design). Two peacocks perched on a gold branch, heads meeting at the top and trains sweeping down to the base, are built in 3D from pearls threaded on twelve rows of strings hung one behind the other, so the birds have real depth and change as you walk past. The strings hang inside a frame wrapped in jasmine and greens, crowned on both faces with swags of magenta, lime and jasmine, with jasmine latkans hanging inside the posts and urns of white and purple flowers along the front. It stands free on a white plinth with no backdrop wall, so the peacocks read from both sides. Set back from the runner so the entrance way stays open.',
    dims: [
      { k: 'Overall', v: '≈ 25 × 18 ft, 7 ft deep', ok: false },
      { k: 'Flower frame', v: '≈ 22 × 17.5 ft', ok: false },
      { k: 'Bead installation', v: '≈ 20 × 16 ft, 3.3 ft deep', ok: false },
    ],
    view: { target: [-4, 8.5, 123.5], az: Math.PI - 0.12, polar: 1.4, radius: 24, azPortrait: Math.PI, radiusPortrait: 25, polarPortrait: 1.15 },
  },
  {
    id: 'dining',
    name: 'Dining Area',
    short: 'Dining',
    center: [-8, 151], size: [100, 70], height: 6,
    desc: 'Inside the U of food counters: four ring dining tables (client reference design: white ring tops with gold rims and baluster legs, flowers rising from the open centre, gold fan-back chairs with white leather seats), a square plate station in the middle stacked with plates, and ten gold standing cocktail tables lining the counters.',
    dims: [
      { k: 'Round tables', v: '4', ok: true },
      { k: 'Plate station', v: '1 (square, ≈ 6 × 6 ft)', ok: true },
      { k: 'Standing tables', v: '10 · 2 × 3.5 ft', ok: true },
      { k: 'Ring table', v: '≈ 9 ft (12 seats)', ok: false },
    ],
    view: { target: [-8, 2, 152], az: 0.15, polar: 0.95, radius: 46 },
  },
  {
    id: 'buffet',
    name: 'Food Counters (U-shape)',
    short: 'Buffet',
    center: [-8, 191], size: [108, 6], height: 6,
    desc: 'A large U of food counters wrapping the dining area — along the north side, across the west end in front of the kitchen screen wall, and along the south side — with backlit gold fluted fascia, marble tops, silver chafing dishes, lanterns and potted palms.',
    dims: [
      { k: 'West run', v: '≈ 107 ft', ok: false },
      { k: 'Side runs', v: '≈ 66 ft each', ok: false },
      { k: 'Counter', v: '≈ 3 ft deep × 3 ft high', ok: false },
    ],
    view: { target: [-8, 3, 165], az: 0.35, polar: 0.82, radius: 62 },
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
export const WALK_START = { pos: [0, 5.5, 37], look: [0, 6, -46] }
export const EYE = 5.5
