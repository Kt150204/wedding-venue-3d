import * as THREE from 'three'
import { useMemo } from 'react'
import { M } from '../three/materials'
import { velvetLotusTexture } from '../three/textures'
import { box, cyl, merge, rbox, rng, xf } from '../three/util'
import { VIEW_CUTTER } from '../config/layout'
import { Inst, WarmLight } from './common'
import { BEAD, BEAD_MATS, BEAD_S } from './beads'

/* ======================= View cutter (client reference): peacock bead strings =======================
   A deep-green velvet wall with white line-art lotus panels. In the middle stands a flower-wrapped
   frame hung with twelve rows of pearl strings, one behind the other. Beads threaded where the strings
   pass through two peacocks perched on a gold branch build the birds as a 3D sculpture you can walk
   round: heads meeting at the top, necks curving, trains sweeping down to the base. A valance of
   magenta, lime and jasmine swags crowns the frame, with jasmine latkans hanging inside the posts and
   urns of flowers along the front.
   Local frame: +Z faces the runner and the arriving guests (world -Z), +X is the guests' right.       */
const VW = VIEW_CUTTER.width // 42
const VH = VIEW_CUTTER.height // 19, top of the velvet wall
const PH = 1.0 // plinth
const PZ0 = -3.4, PZ1 = 3.4 // plinth depth
const WALL_Z = -2.9
const FX = 10.8 // frame posts at ±FX
const FZ = [-2.2, 2.3] // back and front posts
const FT = PH + 16.6 // top of the frame
const BX = 10 // bead area ±BX
const ROW_Z0 = -1.65, ROW_DZ = 0.3, NROWS = 12 // string rows, back to front
const XS = 0.25 // string spacing
const PITCH = 0.2 // bead pitch on a string
const B_TOP = FT - 0.3, B_BOT = PH + 0.1

/* ---------- the sculpture as a solid: two peacocks on a branch ---------- */
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z)
const _p = new THREE.Vector3(), _q = new THREE.Vector3()
/** Inside test (≤ 0) for an ellipsoid, a tapered capsule chain or a flattened chain. */
const ell = (c, r) => ({ kind: 'e', c, r })
const chain = (pts, radii, zs = 1) => ({ kind: 'c', pts, radii, zs })
function dist(prim, x, y, z) {
  if (prim.kind === 'e') {
    const { c, r } = prim
    const k = Math.hypot((x - c.x) / r[0], (y - c.y) / r[1], (z - c.z) / r[2])
    return (k - 1) * Math.min(r[0], r[1], r[2])
  }
  const { pts, radii, zs } = prim
  let best = Infinity
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]
    _p.set(x - a.x, y - a.y, (z - a.z) / zs)
    _q.set(b.x - a.x, b.y - a.y, (b.z - a.z) / zs)
    const t = Math.min(1, Math.max(0, _p.dot(_q) / _q.lengthSq()))
    const d = _p.sub(_q.multiplyScalar(t)).length() - (radii[i] + (radii[i + 1] - radii[i]) * t)
    if (d < best) best = d
  }
  return best
}
const CREST = [[1.8, 13.8], [1.58, 14.08], [1.32, 14.2], [1.06, 14.08], [0.86, 13.85]]
/** One peacock facing the centre. side -1 = left bird; k scales it about the base centre line. */
function peacock(side, k, lift = 0) {
  const P = (x, y, z = 0) => V(side * x * k, (y + lift) * k, z)
  return [
    // head, beak and crest
    ell(P(1.3, 12.6, 0.15), [0.6 * k, 0.5 * k, 0.5]),
    chain([P(0.8, 12.55, 0.15), P(0.1, 12.32, 0.15)], [0.24, 0.07]),
    ...CREST.map(([x, y]) => chain([P(1.32, 13.0, 0.1), P(x, y, 0.1)], [0.11, 0.09])),
    ...CREST.map(([x, y]) => ell(P(x, y, 0.1), [0.22, 0.22, 0.22])),
    // S-curved neck into a full breast
    chain([P(1.35, 12.2, 0.1), P(1.95, 11.2, 0.05), P(2.1, 10.0, 0), P(1.75, 8.9, 0.1)], [0.34, 0.4, 0.5, 0.74]),
    // body and folded wing
    chain([P(1.7, 8.3, 0), P(2.5, 7.3, 0), P(3.4, 6.1, -0.1)], [1.05, 1.25, 1.1], 0.85),
    ell(P(2.9, 7.5, 0.55), [1.0 * k, 1.75 * k, 0.6]),
    // long train sweeping down and out to the base, with an inner fall of feathers beside the gap
    chain([P(3.4, 6.0, -0.1), P(4.5, 4.2, -0.05), P(5.8, 2.4, 0), P(7.2, 0.7, 0)], [1.2, 1.8, 2.2, 2.3], 0.42),
    chain([P(3.0, 5.6, 0), P(3.5, 3.2, 0.1), P(3.9, 0.6, 0.1)], [1.0, 1.4, 1.6], 0.5),
    // eye-spots standing proud of the train
    ...[[4.4, 4.6], [5.4, 3.3], [6.5, 2.0], [7.6, 1.0], [4.2, 2.4], [5.4, 1.1], [3.6, 0.9], [6.6, 3.4]].map(([x, y]) => ell(P(x, y, 0.75), [0.42, 0.42, 0.35])),
  ]
}
const BIRDS = [...peacock(-1, 0.97), ...peacock(1, 1.04)]
const BRANCH = [
  chain([V(-7.6, 5.2, 0.45), V(-2, 6.0, 0.5), V(3, 6.6, 0.5), V(7.6, 7.1, 0.45)], [0.45, 0.42, 0.4, 0.35]),
  chain([V(5.4, 6.85, 0.45), V(7.7, 8.3, 0.4)], [0.28, 0.18]),
  chain([V(-5.6, 5.45, 0.45), V(-8.0, 4.4, 0.4)], [0.28, 0.18]),
]
const FRINGE = [chain([V(-9.6, 0.25, 0), V(9.6, 0.25, 0)], [0.3, 0.3], 1.2)]
function material(x, y, z) {
  // which solid a point is inside: 'gold' branch, 'pearl' birds / fringe, or null
  for (const p of BRANCH) if (dist(p, x, y, z) <= 0) return 'gold'
  for (const p of BIRDS) if (dist(p, x, y, z) <= 0) return 'pearl'
  for (const p of FRINGE) if (dist(p, x, y, z) <= 0) return 'pearl'
  return null
}

function buildBeads() {
  const out = { pearl: [], gold: [], fine: [] }
  const r = rng(29)
  const nx = Math.round((2 * BX) / XS) + 1
  const ny = Math.floor((B_TOP - B_BOT) / PITCH)
  // sample the solid on the string lattice (y measured from the plinth top)
  const grid = new Array(NROWS * nx * ny)
  const at = (row, i, j) => (row < 0 || row >= NROWS || i < 0 || i >= nx || j < 0 || j >= ny ? null : grid[(row * nx + i) * ny + j])
  for (let row = 0; row < NROWS; row++) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = -BX + i * XS, y = B_BOT - PH + (j + (i % 2) * 0.5) * PITCH, z = ROW_Z0 + row * ROW_DZ
    grid[(row * nx + i) * ny + j] = material(x, y, z)
  }
  // keep the outer skin: beads with an empty neighbour (the inside of the sculpture is never seen)
  const used = new Set()
  for (let row = 0; row < NROWS; row++) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const m = at(row, i, j)
    const x = -BX + i * XS, y = B_BOT + (j + (i % 2) * 0.5) * PITCH, z = ROW_Z0 + row * ROW_DZ
    if (!m) {
      // a few seed pearls along the front and back rows of strings for shimmer
      if ((row === 0 || row === NROWS - 1) && i % 2 === 0 && (j + i * 3) % 6 === 0) out.fine.push({ p: [x, y, z], ry: r() * 3 })
      continue
    }
    const skin = !at(row - 1, i, j) || !at(row + 1, i, j) || !at(row, i - 1, j) || !at(row, i + 1, j) || !at(row, i, j - 1) || !at(row, i, j + 1)
    if (!skin) continue
    out[m].push({ p: [x, y, z], ry: r() * 3 })
    used.add(row * nx + i)
  }
  // strings: the front and back rows across the whole frame, inner rows wherever they carry beads
  const strings = []
  for (let row = 0; row < NROWS; row++) for (let i = 0; i < nx; i++) {
    if (!(used.has(row * nx + i) || ((row === 0 || row === NROWS - 1) && i % 2 === 0))) continue
    strings.push(xf(cyl(0.009, 0.009, FT - B_BOT, 3, true), { p: [-BX + i * XS, (FT + B_BOT) / 2, ROW_Z0 + row * ROW_DZ] }))
  }
  return { ...out, strings: merge(strings) }
}

/* ---------- frame, wall, plinth, latkans, urns ---------- */
const LATKANS = [
  [-9.7, 5.2], [-9.0, 8.4], [-9.9, 10.8], [-8.6, 12.4],
  [9.7, 5.6], [9.0, 8.8], [9.9, 11.2], [8.6, 12.6],
] // [x, bottom height above the plinth]
const LATKAN_Z = 2.05
const URNS = [-8.4, -5.0, -1.7, 1.7, 5.0, 8.4]
function urnGeo() {
  return new THREE.LatheGeometry([[0, 0], [0.55, 0], [0.62, 0.12], [0.42, 0.35], [0.5, 0.8], [0.95, 1.3], [1.0, 1.42], [0, 1.42]].map(([x, y]) => new THREE.Vector2(x, y)), 24)
}
function buildStructure() {
  const plinth = xf(rbox(VW + 1, PH, PZ1 - PZ0, 0.06), { p: [0, PH / 2, (PZ0 + PZ1) / 2] })
  const wall = xf(box(VW, VH - PH, 0.3), { p: [0, PH + (VH - PH) / 2, WALL_Z] })
  const gold = []
  for (const x of [-FX, FX]) for (const z of FZ) gold.push(xf(cyl(0.24, 0.28, FT - PH, 14), { p: [x, PH + (FT - PH) / 2, z] }))
  for (const z of FZ) gold.push(xf(box(2 * FX + 0.8, 0.5, 0.5), { p: [0, FT, z] }))
  for (const x of [-FX, FX]) gold.push(xf(box(0.5, 0.5, FZ[1] - FZ[0] + 0.5), { p: [x, FT, (FZ[0] + FZ[1]) / 2] }))
  // bead rails the strings hang from
  for (let row = 0; row < NROWS; row += 3) gold.push(xf(box(2 * BX + 0.6, 0.12, 0.12), { p: [0, FT - 0.25, ROW_Z0 + row * ROW_DZ + ROW_DZ] }))
  // jasmine latkans: gold cap, a drum of jasmine, a gold bell
  const jasmine = [], latkanGold = []
  for (const [x, b] of LATKANS) {
    const y = PH + b, z = LATKAN_Z
    jasmine.push(xf(cyl(0.3, 0.3, 1.1, 14), { p: [x, y + 0.85, z] }))
    latkanGold.push(xf(new THREE.ConeGeometry(0.36, 0.45, 14), { p: [x, y + 1.6, z] }))
    latkanGold.push(xf(new THREE.ConeGeometry(0.22, 0.35, 12), { p: [x, y + 0.12, z], r: [Math.PI, 0, 0] }))
  }
  // uplights along the front edge
  const lamps = []
  for (const x of [-7.5, -2.5, 2.5, 7.5]) lamps.push(xf(rbox(0.9, 0.55, 0.7, 0.08), { p: [x, PH + 0.28, PZ1 - 0.45], r: [-0.5, 0, 0] }))
  const urns = URNS.flatMap((x) => [xf(urnGeo(), { p: [x, PH, PZ1 - 1.4] })])
  return { plinth, wall, gold: merge([...gold, ...latkanGold, ...urns]), jasmine: merge(jasmine), lamps: merge(lamps) }
}

const SWAG_PAL = {
  magenta: ['#7d1f63', '#93307a', '#a63d88', '#6c1756'],
  lime: ['#b7cf5a', '#c9dc77', '#a5c24a', '#d6e48f'],
  jasmine: 'jasmine',
}
export function viewCutterFlora(F) {
  F.frame([VIEW_CUTTER.x, 0, VIEW_CUTTER.z], Math.PI, () => {
    const r = rng(23)
    // posts wrapped in jasmine and greens
    for (const x of [-FX, FX]) for (const z of FZ) {
      const pts = []
      for (let i = 0; i <= 40; i++) {
        const t = i / 40
        pts.push(new THREE.Vector3(x + Math.cos(t * 26) * 0.32, PH + t * (FT - PH), z + Math.sin(t * 26) * 0.32))
      }
      F.garland(pts, 220, 0.42, { pal: 'jasmine', size: [0.2, 0.3], leaves: 0.9, up: 0 })
      F.dome([x, PH, z], [0.9, 1.0, 0.9], 50, { pal: ['#fffdf6', '#7d1f63', '#c9dc77'], leaves: 1 })
    }
    // three tiers of swags across the front of the frame top (the back is against the velvet wall)
    {
      const z = FZ[1], out = 0.35
      const n = 4
      for (let i = 0; i < n; i++) {
        const x0 = -FX + (i * 2 * FX) / n, x1 = -FX + ((i + 1) * 2 * FX) / n
        const swag = (sag, dz, y0) => {
          const pts = []
          for (let k = 0; k <= 12; k++) {
            const t = k / 12
            pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, y0 - sag * Math.sin(Math.PI * t), z + out + dz))
          }
          return pts
        }
        F.garland(swag(2.2, 0.0, FT), 120, 0.42, { pal: SWAG_PAL.magenta, size: [0.24, 0.34], leaves: 0.2, up: 0.2 })
        F.garland(swag(1.55, out * 0.6, FT + 0.05), 90, 0.36, { pal: SWAG_PAL.lime, size: [0.22, 0.32], leaves: 0.2, up: 0.2 })
        F.garland(swag(0.95, out * 1.1, FT + 0.1), 70, 0.3, { pal: SWAG_PAL.jasmine, size: [0.2, 0.28], leaves: 0.1, up: 0.2 })
        // jasmine fringe under the deepest swag
        for (let k = 3; k <= 7; k++) {
          const t = k / 10
          F.strand([x0 + (x1 - x0) * t, FT - 2.2 * Math.sin(Math.PI * t) - 0.3, z + out], 0.6 + r() * 0.8, { alt: 'rose', spacing: 0.2, size: 0.15 })
        }
      }
      F.garland([new THREE.Vector3(-FX - 0.4, FT + 0.3, z), new THREE.Vector3(FX + 0.4, FT + 0.3, z)], 160, 0.4, { pal: SWAG_PAL.lime, leaves: 0.6, up: 0.5 })
    }
    // jasmine strings above each latkan
    for (const [x, b] of LATKANS) F.strand([x, FT - 0.4, LATKAN_Z], FT - 0.4 - (PH + b + 1.8), { alt: 'rose', spacing: 0.24, size: 0.17 })
    // urns of white, purple and green blooms
    for (const x of URNS) F.dome([x, PH + 1.35, PZ1 - 1.4], [1.0, 0.9, 0.9], 70, { pal: ['#fffdf6', '#f8f1e4', '#7d1f63', '#a63d88', '#c9dc77'], size: [0.26, 0.4], leaves: 0.8 })
    // low flower beds along the velvet on both faces, outside the frame
    for (const s of [-1, 1]) for (const z of [WALL_Z + 0.9, WALL_Z - 0.6]) {
      F.band([s * (FX + 1.4), PH, z], [s * (VW / 2 - 0.4), PH, z], 9, 1.3, { pal: 'garden', size: [0.28, 0.42], leaves: 1.2, height: 0.8 })
    }
    // corner bouquets at the plinth ends, both faces
    for (const s of [-1, 1]) for (const z of [PZ0 - 0.6, PZ1 + 0.6]) F.dome([s * (VW / 2 + 0.6), 0, z], [2.0, 1.8, 1.4], 120, { pal: 'garden', leaves: 1.2 })
  })
}

const LAMP = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.5, metalness: 0.6 })
const JASMINE = new THREE.MeshStandardMaterial({ color: '#fbf7ec', roughness: 0.8 })

export function ViewCutter() {
  const g = useMemo(buildStructure, [])
  const beads = useMemo(() => {
    const b = buildBeads()
    if (import.meta.env.DEV) console.info(`[venue] view-cutter beads: ${b.pearl.length} pearl, ${b.gold.length} gold, ${b.fine.length} seed`)
    return b
  }, [])
  const velvet = useMemo(() => {
    const map = velvetLotusTexture()
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.95 })
    m.map.repeat.set(VW / 7, 1)
    return m
  }, [])
  return (
    <group name="view-cutter" position={[VIEW_CUTTER.x, 0, VIEW_CUTTER.z]} rotation-y={Math.PI}>
      <mesh geometry={g.plinth} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={g.wall} material={velvet} castShadow receiveShadow />
      <mesh geometry={g.gold} material={M.gold} castShadow />
      <mesh geometry={g.jasmine} material={JASMINE} castShadow />
      <mesh geometry={g.lamps} material={LAMP} />
      <mesh name="bead-strings" geometry={beads.strings} material={M.silver} />
      <Inst name="beads-pearl" geometry={BEAD} material={BEAD_MATS.pearl} items={beads.pearl} castShadow={false} />
      <Inst name="beads-gold" geometry={BEAD} material={BEAD_MATS.gold} items={beads.gold} castShadow={false} />
      <Inst name="beads-seed" geometry={BEAD_S} material={BEAD_MATS.pearl} items={beads.fine} castShadow={false} />
      <WarmLight position={[0, 9, 10]} intensity={90} distance={30} />
      <WarmLight position={[0, 9, -9]} intensity={50} distance={24} />
    </group>
  )
}
