/* ==================================================================
   VENUE LAYOUT — single source of truth (units: FEET)

   Coordinate system:  +X = right of the plan,  +Z = toward the food
   counter (bottom of the reference image),  +Y = up.  Origin ≈ centre
   of the lawn.  The main stage sits at the -Z end.

   VERIFIED dimensions come from the reference drawing:
     • Main curve stage   60 ft (W) × 12 ft (D)
     • Cradle stage       24 ft (W) × 20 ft (D)
   EVERYTHING ELSE is a proportional estimate read off the reference
   image and standard event-furniture sizes — flagged `verified:false`.
================================================================== */

export const VENUE = { xMin: -62, xMax: 62, zMin: -60, zMax: 64 }
export const VENUE_W = VENUE.xMax - VENUE.xMin // 124 ft (est.)
export const VENUE_D = VENUE.zMax - VENUE.zMin // 124 ft (est.)

export const STAGE = { z: -52, width: 60, depth: 12, height: 3, sideDepth: 7, arcChord: 44 }
export const CRADLE = { x: -46, z: -19, width: 24, depth: 20, height: 2.25, rotY: Math.PI / 2 } // faces +X (toward guests)
export const SOFA_ROWS = [-28, -21.5, -15]
export const SOFA_X = [-17.75, -6.75, 6.75, 17.75]
export const SOFA_TABLE_X = [-12.25, 12.25]
export const CHAIR_ARC = { cx: 0, cz: -46, radii: [39, 42, 45], perSide: [7, 8, 8], pitch: 2.3, aisle: 3.5 }
export const CABANAS = [
  { id: 'cabanaA', x: 49, z: -26 },
  { id: 'cabanaB', x: 49, z: 3 },
]
export const CABANA = { width: 13, depth: 12, rotY: -Math.PI / 2 } // faces -X (into venue)
export const DJ = { x: 51.5, z: -11.5, width: 12, depth: 7, rotY: -Math.PI / 2 }
export const ENTRANCE = { x: 57, z: 21, opening: 14, rotY: -Math.PI / 2, gap: [12, 30] }
export const RUNNER = { x0: 15, x1: 49, z: 21, width: 6 }
export const VIEW_CUTTER = { x: 0, z: 16, width: 26, height: 16 }
export const DINING = [
  { x: -26, z: 34 },
  { x: 0, z: 36 },
  { x: 24, z: 34 },
]
export const COUNTER = { zFront: 58, xHalf: 46, zArm: 45, depth: 3, height: 3 }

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
    center: [-45, -19], size: [23, 27], height: 16,
    desc: 'An elevated cradle (jhoola) stage on the left lawn. A gilded swing seat hangs beneath a floral canopy with tied-back ivory drapes, a crystal chandelier and a curtain of warm string lights.',
    dims: [
      { k: 'Platform width', v: '24 ft', ok: true },
      { k: 'Platform depth', v: '20 ft', ok: true },
      { k: 'Platform height', v: '≈ 2.25 ft', ok: false },
      { k: 'Canopy height', v: '≈ 13 ft above platform', ok: false },
    ],
    view: { target: [-46, 6, -19], az: 1.05, polar: 1.15, radius: 16 },
  },
  {
    id: 'seating',
    name: 'Guest Seating',
    short: 'Seating',
    center: [0, -14], size: [46, 34], height: 4,
    desc: 'Three rows of four ivory lounge sofas (12 total) with olive-green cushions and gold side tables, followed by three curved rows of sash-dressed ceremony chairs, all facing the main stage with a central aisle.',
    dims: [
      { k: 'Sofas', v: '3 rows × 4 = 12', ok: true },
      { k: 'Chair rows', v: '3 rows (46 chairs)', ok: true },
      { k: 'Sofa size', v: '≈ 7.5 × 3 ft', ok: false },
      { k: 'Centre aisle', v: '≈ 6–7 ft', ok: false },
    ],
    view: { target: [0, 2, -17], az: 0.8, polar: 0.82, radius: 24 },
  },
  {
    id: 'cabanas',
    name: 'Luxury Cabanas',
    short: 'Cabanas',
    center: [49, -11.5], size: [13, 43], height: 13,
    desc: 'Two private lounge cabanas on the right lawn with gilded posts, floral crowns, sheer champagne drapes, chandeliers, plush sofas and glowing lanterns. A DJ console with a lighting truss sits between them.',
    dims: [
      { k: 'Cabanas', v: '2', ok: true },
      { k: 'Footprint (each)', v: '≈ 13 × 12 ft', ok: false },
      { k: 'Height', v: '≈ 12 ft to floral crown', ok: false },
    ],
    view: { target: [48, 5, -11.5], az: -1.25, polar: 1.12, radius: 23 },
  },
  {
    id: 'dj',
    name: 'DJ Console',
    short: 'DJ',
    center: [51.5, -11.5], size: [7, 12], height: 12,
    desc: 'DJ console between the cabanas with a silver box truss, moving-head lights and speaker stacks.',
    dims: [
      { k: 'Footprint', v: '≈ 12 × 7 ft', ok: false },
      { k: 'Truss height', v: '≈ 11 ft', ok: false },
    ],
    view: { target: [50, 5, -11.5], az: -1.4, polar: 1.2, radius: 10 },
  },
  {
    id: 'entrance',
    name: 'Entrance Arch',
    short: 'Entrance',
    center: [56, 21], size: [12, 22], height: 17,
    desc: 'The welcome entrance on the right boundary, facing into the venue. A dense floral arch with hanging jasmine-and-rose strings, floral urns on gilded pedestals and an ivory aisle runner lined with lanterns.',
    dims: [
      { k: 'Arch opening', v: '≈ 14 ft wide', ok: false },
      { k: 'Arch height', v: '≈ 16 ft', ok: false },
      { k: 'Orientation', v: 'Facing left (into venue)', ok: true },
    ],
    view: { target: [54, 7, 21], az: -1.2, polar: 1.25, radius: 15 },
  },
  {
    id: 'viewcutter',
    name: 'View Cutter',
    short: 'View Cutter',
    center: [0, 16], size: [28, 3], height: 17,
    desc: 'A photo-worthy view-cutter screen separating the ceremony from dining: twin golden peacocks forming a heart on a pearl-and-gold bead curtain, crowned with marigold and magenta torans and hanging lanterns.',
    dims: [
      { k: 'Width', v: '≈ 26 ft', ok: false },
      { k: 'Height', v: '≈ 16 ft', ok: false },
    ],
    view: { target: [0, 8, 16], az: 0.1, polar: 1.32, radius: 15 },
  },
  {
    id: 'dining',
    name: 'Dining Tables',
    short: 'Dining',
    center: [-1, 35], size: [62, 12], height: 6,
    desc: 'Three round dining tables in ivory linen with gold chargers, glassware, raised floral centrepieces and gold chiavari chairs.',
    dims: [
      { k: 'Tables', v: '3 round', ok: true },
      { k: 'Table diameter', v: '≈ 6 ft (8 seats each)', ok: false },
    ],
    view: { target: [0, 2, 35], az: 0.0, polar: 1.05, radius: 20 },
  },
  {
    id: 'buffet',
    name: 'Buffet Counter (U-shape)',
    short: 'Buffet',
    center: [0, 52.5], size: [96, 16], height: 6,
    desc: 'A U-shaped buffet with backlit gold fluted fascia, marble tops, silver chafing dishes, lanterns, plate stations, a long floral centrepiece and potted palms at each end.',
    dims: [
      { k: 'Front run', v: '≈ 95 ft', ok: false },
      { k: 'Return arms', v: '≈ 12 ft each', ok: false },
      { k: 'Counter', v: '≈ 3 ft deep × 3 ft high', ok: false },
    ],
    view: { target: [0, 2, 52], az: 2.5, polar: 0.98, radius: 20 },
  },
]
export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]))

/* ---------------- Preset camera views ---------------- */
export const VIEWS = {
  aerial: { target: [0, 0, 2], az: 0.62, polar: 0.92, radius: 62, radiusPortrait: 74 },
  top: { target: [0, 0, 2], az: 0, polar: 0.0001, radius: 64, radiusPortrait: 66 },
  front: { target: [0, 6, -10], az: 0, polar: 1.36, radius: 54, radiusPortrait: 64 },
  side: { target: [0, 4, 2], az: -Math.PI / 2, polar: 1.28, radius: 60, radiusPortrait: 70 },
  intro: { target: [0, 2, 6], az: 0.9, polar: 0.98, radius: 66, radiusPortrait: 70 },
}
/** Ground-level walkthrough start: standing behind the chairs looking at the stage. */
export const WALK_START = { pos: [0, 5.5, 6], look: [0, 6, -46] }
export const EYE = 5.5
