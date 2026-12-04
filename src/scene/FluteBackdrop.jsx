import * as THREE from 'three'
import { useMemo } from 'react'
import { M } from '../three/materials'
import { drapeGeo } from '../three/assets'
import { cyl, merge, rng, xf } from '../three/util'
import { STAGE } from '../config/layout'
import { Inst, WarmLight } from './common'
import { BEAD, BEAD_MATS, BEAD_S, capsule } from './beads'

/* ============ Main stage centrepiece (client reference): Krishna's flute, in 3D ============
   Inside the gold centre frame of the stage backdrop:
   - sage damask sheers in two layers (a full back layer, pointed panels in front)
   - five rows of pearl strings hung one behind the other, so the two beaded peacock
     feathers have real depth: each feather curls forward out of the curtain, eye nearest
     the guests, quill sinking back into it
   - in front, a pearl-encrusted sculpture of two hands, wrists stacked with bangles, holding
     a bansuri with a hanging tassel, rising from a meadow of hydrangea, roses and delphinium.
   Stage-local frame (as MainStage): origin at the back edge centre, +Z toward the guests.  */
const H = STAGE.height // stage floor
const W = 26.2 // between the gold posts
const TOP = H + 18.35 // under the top beam
const Z_BACK = 0.8, Z_FRONT = 1.2 // drape layers
const ROWS = [1.6, 1.95, 2.3, 2.65, 3.0] // bead-string rows, back to front
const SZ = 4.5 // sculpture plane
const SCALE = 1.6

/* ---------- pearl sculpture ---------- */
/** A pearl hand: wrist at the origin, fingers up (+Y), palm facing +Z, fingers curling toward +Z. */
function hand(mirror = 1) {
  const parts = []
  parts.push(xf(cyl(0.6, 0.7, 3.6, 24), { p: [0, -1.8, 0] }))
  for (let i = 0; i < 5; i++) parts.push(xf(new THREE.TorusGeometry(0.74, 0.19 - i * 0.01, 12, 32), { p: [0, -0.15 - i * 0.36, 0], r: [Math.PI / 2, 0, 0] }))
  parts.push(xf(new THREE.SphereGeometry(1, 24, 18), { p: [0, 1.0, 0], s: [0.86, 1.08, 0.45] }))
  // fingers rise behind the flute, then hook forward over it with the tips resting on its front
  const fingers = [[-0.5, 1.3, 0.95], [-0.17, 1.42, 1.05], [0.17, 1.38, 1.0], [0.5, 1.2, 0.85]]
  for (const [x, up, reach] of fingers) {
    const p0 = new THREE.Vector3(x * mirror, 1.8, 0.02)
    const p1 = p0.clone().add(new THREE.Vector3(x * mirror * 0.08, up, 0.05))
    const p2 = p1.clone().add(new THREE.Vector3(0, 0.05, 0.62 * reach))
    const p3 = p2.clone().add(new THREE.Vector3(0, -0.5 * reach, 0.18))
    parts.push(capsule(p0, p1, 0.2), capsule(p1, p2, 0.185), capsule(p2, p3, 0.165))
  }
  const t0 = new THREE.Vector3(-0.72 * mirror, 0.7, 0.1)
  const t1 = t0.clone().add(new THREE.Vector3(-0.5 * mirror, 0.7, 0.3))
  const t2 = t1.clone().add(new THREE.Vector3(-0.05 * mirror, 0.65, 0.35))
  parts.push(capsule(t0, t1, 0.21), capsule(t1, t2, 0.18))
  return merge(parts)
}

function buildSculpture() {
  // modelled at 1 : SCALE around (0, 0, 0), then lifted onto the stage
  const a = new THREE.Vector3(-5.1, 8.5, 0.2), b = new THREE.Vector3(5.4, 4.3, 0.2)
  const dir = b.clone().sub(a).normalize()
  const parts = [capsule(a, b, 0.36)]
  for (const t of [0.06, 0.12, 0.88, 0.94]) {
    const p = a.clone().lerp(b, t)
    const ring = new THREE.TorusGeometry(0.4, 0.07, 8, 24)
    ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir))
    parts.push(ring.translate(p.x, p.y, p.z))
  }
  // tassel (latkan) hanging from the left end
  const t0 = a.clone().add(new THREE.Vector3(-0.3, -0.3, 0))
  const t1 = t0.clone().add(new THREE.Vector3(-0.9, -2.0, 0.1))
  parts.push(capsule(t0, t1, 0.17))
  parts.push(new THREE.SphereGeometry(0.42, 16, 12).translate(t1.x, t1.y, t1.z))
  const bell = new THREE.ConeGeometry(0.42, 1.1, 16)
  bell.rotateZ(-0.42)
  parts.push(bell.translate(t1.x - 0.25, t1.y - 0.65, t1.z))
  // the two hands
  parts.push(xf(hand(1), { r: [0, 0.15, -0.12], p: [-2.05, 4.62, -0.35] }))
  parts.push(xf(hand(-1), { r: [0, -0.2, 0.62], p: [3.56, 3.53, -0.2] }))
  return xf(merge(parts), { s: SCALE, p: [0, H, SZ] })
}

/* ---------- damask sheers ---------- */
const feetUV = (g, w, h) => {
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h)
  return g
}
/** Sheer panel with a pointed hem. */
function hemmedDrape(w, h, folds) {
  const g = drapeGeo(w, h, { folds, depth: 0.2, segX: 24, segY: 16 })
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const hem = 1.6 * Math.abs(2 * uv.getX(i) - 1) // panel edges lifted, point in the middle
    p.setY(i, hem + (p.getY(i) * (h - hem)) / h)
  }
  p.needsUpdate = true
  g.computeVertexNormals()
  return feetUV(g, w, h)
}
function buildDrapes() {
  const back = xf(feetUV(drapeGeo(W, TOP - H, { folds: 20, depth: 0.25 }), W, TOP - H), { p: [0, H, Z_BACK] })
  const front = []
  const N = 5, FH = 11
  for (let i = 0; i < N; i++) {
    const w = W / N + 0.3
    front.push(xf(hemmedDrape(w, FH, 4), { p: [-W / 2 + (i + 0.5) * (W / N), TOP - FH, Z_FRONT] }))
  }
  return { back, front: merge(front) }
}

/* ---------- beaded peacock feathers, in depth ---------- */
const X0 = -W / 2 + 0.3, X1 = W / 2 - 0.3
const SPACING = 0.22
const NSTR = Math.round((X1 - X0) / SPACING) + 1
const PITCH = 0.16
const Y_BOT = H + 0.6
// eye centre (relative to the stage floor), direction of the quill, length
const FEATHERS = [
  { e: [-6.6, 15.0], d: [0.84, -0.54], L: 11.5 },
  { e: [7.4, 11.8], d: [-0.86, 0.51], L: 11 },
]
/** Colour code (1 pearl, 2-5 eye rings) and depth (0 back … 1 front) of a bead at (x, y), or null. */
function featherBead(x, y) {
  for (const { e, d, L } of FEATHERS) {
    const rx = x - e[0], ry = y - H - e[1]
    const s = rx * d[0] + ry * d[1]
    const t = -rx * d[1] + ry * d[0]
    const eye = (s / 2.0) ** 2 + (t / 1.55) ** 2
    // the feather curls toward the guests: the eye sits in the front row, the quill tip in the back
    const along = Math.min(1, Math.max(0, s / L))
    if (eye < 1) {
      const r = Math.sqrt(eye)
      return { m: r < 0.32 ? 5 : r < 0.52 ? 4 : r < 0.74 ? 3 : 2, depth: 1 - 0.15 * r }
    }
    if (s < -3.1 || s > L) continue
    const w = s < 0 ? 2.6 * Math.sqrt(Math.max(0, 1 - (s / 3.1) ** 2)) : (2.6 + 0.8 * Math.sin((Math.PI * s) / L)) * (1 - (s / L) ** 3)
    const at = Math.abs(t)
    if (at > w) continue
    const depth = Math.pow(1 - along, 0.8) * (1 - 0.45 * (at / Math.max(w, 0.01)) ** 2)
    if (s > 1.7 && at < 0.13) return { m: 1, depth }
    const q = (s + at * 0.9) / 0.44
    if (q - Math.floor(q) < 0.34) return { m: 1, depth }
  }
  return null
}
function buildFeatherBeads() {
  const out = { pearl: [], c2: [], c3: [], c4: [], c5: [], fine: [] }
  const used = ROWS.map(() => new Set())
  const r = rng(5)
  for (let i = 0; i < NSTR; i++) {
    const x = X0 + ((X1 - X0) * i) / (NSTR - 1)
    let k = 0
    for (let y = Y_BOT + (i % 2) * PITCH * 0.5; y < TOP - 0.15; y += PITCH, k++) {
      const b = featherBead(x, y)
      if (b) {
        const row = Math.round(b.depth * (ROWS.length - 1))
        used[row].add(i)
        const it = { p: [x, y, ROWS[row]], ry: r() * 3 }
        if (b.m === 1) out.pearl.push(it)
        else out['c' + b.m].push(it)
      } else if (i % 2 === 0 && (k + i) % 9 === 0) out.fine.push({ p: [x, y, ROWS[0]], ry: r() * 3 })
    }
  }
  // strings: every other one in the back row, plus every string that carries feather beads
  const strings = []
  const str = (x, z) => strings.push(xf(cyl(0.008, 0.008, TOP - Y_BOT + 0.4, 3, true), { p: [x, (TOP + Y_BOT - 0.4) / 2, z] }))
  for (let i = 0; i < NSTR; i++) {
    const x = X0 + ((X1 - X0) * i) / (NSTR - 1)
    ROWS.forEach((z, row) => {
      if (used[row].has(i) || (row === 0 && i % 2 === 0)) str(x, z)
    })
  }
  return { ...out, strings: merge(strings) }
}

/* ---------- flowers (called from stageFlora, inside the stage frame) ---------- */
export function fluteFlora(F) {
  const r = rng(17)
  // meadow bed across the frame, deepest round the wrists
  F.band([-W / 2 + 0.4, H, SZ - 0.2], [W / 2 - 0.4, H, SZ - 0.2], 14, 3.4, { pal: 'meadow', size: [0.3, 0.46], leaves: 1.4, height: 1.0 })
  for (let i = 0; i < 11; i++) {
    const x = -W / 2 + 1.2 + (i * (W - 2.4)) / 10
    const near = Math.max(0, 1 - Math.abs(x - 1) / 8)
    F.dome([x, H, SZ - 0.6 + r() * 0.9], [1.5 + r() * 0.5, 1.3 + near * 2.2 + r() * 0.5, 1.3], 70 + near * 80, { pal: i % 3 ? 'meadow' : 'hydrangea', size: [0.3, 0.48], leaves: 1.6 })
  }
  for (let i = 0; i < 12; i++) {
    const x = -W / 2 + 1 + r() * (W - 2)
    F.dome([x, H + 0.6 + r() * 1.3, SZ + 0.5 + r() * 0.9], [0.5, 0.45, 0.5], 24, { pal: 'hydrangea', size: [0.2, 0.28], leaves: 0.3, half: false })
  }
  // delphinium and foxglove spikes
  for (let i = 0; i < 24; i++) {
    const x = -W / 2 + 0.8 + r() * (W - 1.6)
    const h = 2.4 + r() * 2.4 + Math.max(0, 1 - Math.abs(x) / 8) * 1.4
    F.strand([x, H + h, SZ - 0.9 + r() * 1.8], h * 0.55, { pal: r() > 0.5 ? 'hydrangea' : ['#b48ad6', '#d9b3ec', '#f4a7b9'], size: 0.22, spacing: 0.17 })
  }
}

export function FluteBackdrop() {
  const drapes = useMemo(buildDrapes, [])
  const sculpture = useMemo(buildSculpture, [])
  const beads = useMemo(buildFeatherBeads, [])
  return (
    <group name="flute-centrepiece">
      <mesh geometry={drapes.back} material={M.damask} castShadow />
      <mesh geometry={drapes.front} material={M.damask} castShadow />
      <mesh name="bead-strings" geometry={beads.strings} material={M.silver} />
      {['pearl', 'c2', 'c3', 'c4', 'c5'].map((k) => (
        <Inst key={k} name={`stage-beads-${k}`} geometry={BEAD} material={BEAD_MATS[k]} items={beads[k]} castShadow={false} />
      ))}
      <Inst name="stage-beads-fine" geometry={BEAD_S} material={BEAD_MATS.pearl} items={beads.fine} castShadow={false} />
      <mesh geometry={sculpture} material={M.pearl} castShadow receiveShadow />
      <WarmLight position={[0, H + 9, 12]} intensity={80} distance={26} />
    </group>
  )
}
