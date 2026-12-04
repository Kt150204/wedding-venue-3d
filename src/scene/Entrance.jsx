import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { signTexture } from '../three/textures'
import { columnGeo, drapeGeo, lanternGeo } from '../three/assets'
import { box, cyl, merge, rbox, rng, tubeAlong, xf } from '../three/util'
import { ENTRANCE, ENTRANCES, VIEW_CUTTER } from '../config/layout'
import { Asset, Inst, WarmLight } from './common'

/* ======================= Entrance arches (main + inner) =======================
   Local frame: origin at the arch centre on the ground, +Z = direction guests walk. */
const OPEN = ENTRANCE.opening // 14
const AR = OPEN / 2 // arch radius
const SPRING = 9 // springing height of the arch
const archPts = (r, n = 40, z = 0) => {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (Math.PI * i) / n
    pts.push(new THREE.Vector3(Math.cos(a) * r, SPRING + Math.sin(a) * r, z))
  }
  return pts
}

function buildEntrance() {
  // D-shaped landing floor
  const s = new THREE.Shape()
  s.moveTo(-9.5, -5)
  s.lineTo(9.5, -5)
  s.lineTo(9.5, 1)
  s.absarc(0, 1, 9.5, 0, Math.PI, false)
  s.lineTo(-9.5, -5)
  const floor = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 48 })
  floor.rotateX(Math.PI / 2)
  floor.translate(0, 0.35, 0)
  const ledPts = []
  for (let i = 0; i <= 48; i++) {
    const a = (Math.PI * i) / 48
    ledPts.push(new THREE.Vector3(Math.cos(a) * 9.55, 0.25, 1 + Math.sin(a) * 9.55))
  }
  const gold = [
    tubeAlong(archPts(AR, 48), 0.3, 80, 10),
    ...[-1, 1].map((sx) => xf(rbox(1.8, 3.2, 1.8, 0.1), { p: [sx * 9.6, 1.6, 6.2] })),
    ...[-1, 1].map((sx) => xf(new THREE.LatheGeometry([[0, 0], [0.9, 0], [0.5, 0.3], [0.45, 0.9], [1.0, 1.5], [1.3, 2.1], [0, 2.0]].map(([x, y]) => new THREE.Vector2(x, y)), 24), { p: [sx * 9.6, 3.2, 6.2] })),
  ]
  // welcome easel
  const easel = merge([
    xf(cyl(0.06, 0.06, 6, 6), { p: [-0.8, 3, 0], r: [0.12, 0, 0.12] }),
    xf(cyl(0.06, 0.06, 6, 6), { p: [0.8, 3, 0], r: [0.12, 0, -0.12] }),
    xf(cyl(0.06, 0.06, 6, 6), { p: [0, 3, -0.7], r: [-0.2, 0, 0] }),
    xf(box(2.6, 0.12, 0.3), { p: [0, 2.0, 0.35] }),
  ])
  return { floor, led: tubeAlong(ledPts, 0.06, 80, 5), gold: merge(gold), easel }
}

export function entranceFlora(F) {
  for (const E of ENTRANCES) F.frame([E.x, 0, E.z], E.rotY, () => {
    F.garland(archPts(AR + 0.2, 40), 1100, 1.6, { up: 0.15, size: [0.42, 0.64], leaves: 0.3 })
    // fringe of jasmine & rose strings inside the arch
    for (let i = 1; i < 26; i++) {
      const a = Math.PI - (Math.PI * i) / 26
      const x = Math.cos(a) * (AR - 1.1)
      const y = SPRING + Math.sin(a) * (AR - 1.1)
      const len = 2.2 + (1 - Math.sin(a)) * 3.5
      F.strand([x, y, 0.2], len, { alt: 'rose', spacing: 0.28 })
    }
    // pillar foot bouquets and urns
    for (const sx of [-1, 1]) {
      F.dome([sx * AR, 0.35, 0.6], [1.8, 2.4, 1.8], 160, { size: [0.42, 0.6] })
      F.dome([sx * 9.6, 5.1, 6.2], [1.9, 1.7, 1.9], 170, { size: [0.4, 0.6], leaves: 0.45 })
    }
  })
}

export function Entrance() {
  const g = useMemo(buildEntrance, [])
  const sign = useMemo(() => new THREE.MeshStandardMaterial({ map: signTexture('Welcome', 'to the celebration'), roughness: 0.6 }), [])
  return ENTRANCES.map((E) => (
    <group key={E.id} name={'entrance-' + E.id} position={[E.x, 0, E.z]} rotation-y={E.rotY}>
      <mesh geometry={g.floor} material={M.floor} receiveShadow castShadow />
      <mesh geometry={g.led} material={G.warm} />
      <mesh geometry={g.gold} material={M.gold} castShadow />
      <Asset geo={columnGeo(SPRING, 0.55)} items={ARCH_COLS} />
      {E.sign && (
        <group position={[-6.2, 0.35, 8.5]} rotation-y={0.5}>
          <mesh geometry={g.easel} material={M.gold} castShadow />
          <mesh position={[0, 3.5, 0.42]} rotation-x={-0.12} material={sign} castShadow>
            <boxGeometry args={[2.6, 3.25, 0.08]} />
          </mesh>
        </group>
      )}
      <Asset geo={lanternGeo(2.2)} items={ENT_LANTERNS} />
      <WarmLight position={[0, 12, 6]} intensity={110} distance={32} />
    </group>
  ))
}
const ARCH_COLS = [{ p: [-AR, 0.35, 0] }, { p: [AR, 0.35, 0] }]
const ENT_LANTERNS = [{ p: [-3.6, 0.35, 8.2] }, { p: [3.6, 0.35, 8.2] }]

/* ======================= View cutter (client reference) =======================
   A low stage with a blue chevron fascia. Behind it, sage damask sheers hang in two
   layers, with strings of pearls in front that pick out two peacock feathers.
   Centre stage: a pearl-encrusted sculpture of two hands, wrists stacked with
   bangles, holding a bansuri with a hanging tassel. It rises from a meadow of
   hydrangea, roses, delphinium and greenery.
   Local frame: +Z faces the runner and the arriving guests (world -Z), +X is the
   guests' right.                                                                   */
const VW = VIEW_CUTTER.width
const VH = VIEW_CUTTER.height
const PH = 1.4 // stage height
const PZ0 = -2.2, PZ1 = 1.8 // stage depth (local z)
const CZ = -1.55 // curtain line
const SZ = 0.3 // sculpture plane
const SCALE = 1.45
const FLUTE = [new THREE.Vector3(-5.1, PH + 8.5, SZ + 0.2), new THREE.Vector3(5.4, PH + 4.3, SZ + 0.2)]

/** Capsule between two points. */
function capsule(a, b, r) {
  const d = b.clone().sub(a)
  const g = new THREE.CapsuleGeometry(r, Math.max(0.01, d.length()), 6, 14)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
  const m = a.clone().add(b).multiplyScalar(0.5)
  return g.translate(m.x, m.y, m.z)
}

/** A pearl hand: wrist at the origin, fingers up (+Y), palm facing +Z, fingers curling toward +Z. */
function hand(mirror = 1) {
  const parts = []
  parts.push(xf(cyl(0.6, 0.7, 3.6, 24), { p: [0, -1.8, 0] }))
  for (let i = 0; i < 5; i++) parts.push(xf(new THREE.TorusGeometry(0.74, 0.19 - i * 0.01, 12, 32), { p: [0, -0.15 - i * 0.36, 0], r: [Math.PI / 2, 0, 0] }))
  parts.push(xf(new THREE.SphereGeometry(1, 24, 18), { p: [0, 0.95, 0], s: [0.8, 1.0, 0.42] }))
  // fingers rise behind the flute, then hook forward over it with the tips resting on its front
  const fingers = [[-0.48, 0.92, 0.95], [-0.16, 1.0, 1.05], [0.16, 0.98, 1.0], [0.47, 0.88, 0.8]]
  for (const [x, up, reach] of fingers) {
    const p0 = new THREE.Vector3(x * mirror, 1.7, 0.02)
    const p1 = p0.clone().add(new THREE.Vector3(x * mirror * 0.08, up, 0.05))
    const p2 = p1.clone().add(new THREE.Vector3(0, 0.05, 0.62 * reach))
    const p3 = p2.clone().add(new THREE.Vector3(0, -0.5 * reach, 0.18))
    parts.push(capsule(p0, p1, 0.19), capsule(p1, p2, 0.175), capsule(p2, p3, 0.16))
  }
  const t0 = new THREE.Vector3(-0.72 * mirror, 0.7, 0.1)
  const t1 = t0.clone().add(new THREE.Vector3(-0.42 * mirror, 0.55, 0.3))
  const t2 = t1.clone().add(new THREE.Vector3(-0.05 * mirror, 0.5, 0.35))
  parts.push(capsule(t0, t1, 0.19), capsule(t1, t2, 0.16))
  return merge(parts)
}

function buildSculpture() {
  const [a, b] = FLUTE
  const dir = b.clone().sub(a).normalize()
  const parts = [capsule(a, b, 0.36)]
  // carved bands along the flute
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
  const knob = new THREE.SphereGeometry(0.42, 16, 12)
  parts.push(knob.translate(t1.x, t1.y, t1.z))
  const bell = new THREE.ConeGeometry(0.42, 1.1, 16)
  bell.rotateZ(-0.42)
  parts.push(bell.translate(t1.x - 0.25, t1.y - 0.65, t1.z))
  // the two hands
  const L = xf(hand(1), { r: [0, 0.15, -0.12], p: [-2.0, PH + 5.1, SZ - 0.35] })
  const R = xf(hand(-1), { r: [0, -0.2, 0.62], p: [3.3, PH + 3.9, SZ - 0.2] })
  // sculpted at 1 : 1.45 around the stage centre
  return xf(merge([...parts, L, R]), { p: [0, PH * (1 - SCALE), SZ * (1 - SCALE)], s: SCALE })
}

/** Sheer panels with a pointed hem (front layer). */
function hemmedDrape(w, h, folds) {
  const g = drapeGeo(w, h, { folds, depth: 0.2, segX: 24, segY: 16 })
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i)
    const hem = 1.6 * Math.abs(2 * u - 1) // panel edges lifted, point in the middle
    p.setY(i, hem + (p.getY(i) * (h - hem)) / h)
  }
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}
const feetUV = (g, w, h) => {
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h)
  return g
}

function buildViewCutter() {
  const body = xf(rbox(VW + 2, PH, PZ1 - PZ0, 0.06), { p: [0, PH / 2, (PZ0 + PZ1) / 2] })
  const fascia = []
  for (const [z, ry] of [[PZ1 + 0.01, 0], [PZ0 - 0.01, Math.PI]]) {
    const g = feetUV(new THREE.PlaneGeometry(VW + 2, PH), VW + 2, 1)
    fascia.push(xf(g, { p: [0, PH / 2, z], r: [0, ry, 0] }))
  }
  for (const s of [-1, 1]) {
    const g = feetUV(new THREE.PlaneGeometry(PZ1 - PZ0, PH), PZ1 - PZ0, 1)
    fascia.push(xf(g, { p: [s * (VW / 2 + 1.01), PH / 2, (PZ0 + PZ1) / 2], r: [0, s * Math.PI / 2, 0] }))
  }
  // curtain: back layer full height, front layer of pointed panels
  const back = feetUV(drapeGeo(VW, VH - PH, { folds: 30, depth: 0.25 }), VW, VH - PH)
  xf(back, { p: [0, PH, CZ - 0.35] })
  const front = []
  const N = 7
  for (let i = 0; i < N; i++) {
    const w = VW / N + 0.4
    front.push(xf(feetUV(hemmedDrape(w, 9.5, 4), w, 9.5), { p: [-VW / 2 + (i + 0.5) * (VW / N), VH - 9.5, CZ + 0.05] }))
  }
  // gold rod and slim posts
  const gold = [
    xf(cyl(0.12, 0.12, VW + 1.2, 12), { p: [0, VH + 0.1, CZ], r: [0, 0, Math.PI / 2] }),
    ...[-1, 1].map((s) => xf(cyl(0.16, 0.16, VH - PH + 0.4, 12), { p: [s * (VW / 2 + 0.4), PH + (VH - PH) / 2, CZ], r: [0, 0, 0] })),
    ...[-1, 1].map((s) => xf(new THREE.SphereGeometry(0.3, 14, 10), { p: [s * (VW / 2 + 0.75), VH + 0.1, CZ] })),
  ]
  return { body, fascia: merge(fascia), back, front: merge(front), gold: merge(gold), sculpture: buildSculpture() }
}

/* Pearl strings with two beaded peacock feathers (eye: navy, teal, gold, green). */
const BEAD_X0 = -VW / 2 + 0.5, BEAD_X1 = VW / 2 - 0.5
const SPACING = 0.22
const STRINGS = Math.round((BEAD_X1 - BEAD_X0) / SPACING) + 1
const PITCH = 0.16
const Y_TOP = VH - 0.1, Y_BOT = PH + 0.3
const BZ = CZ + 0.45 // bead strings, in front of the sheers
const FEATHERS = [
  { e: [-10.2, 12.6], d: [0.84, -0.54], L: 11 },
  { e: [9.6, 10.0], d: [-0.86, 0.51], L: 10.5 },
]
function featherBead(x, y) {
  for (const { e, d, L } of FEATHERS) {
    const rx = x - e[0], ry = y - e[1]
    const s = rx * d[0] + ry * d[1]
    const t = -rx * d[1] + ry * d[0]
    const eye = (s / 1.75) ** 2 + (t / 1.35) ** 2
    if (eye < 1) {
      const r = Math.sqrt(eye)
      return r < 0.32 ? 5 : r < 0.52 ? 4 : r < 0.74 ? 3 : 2
    }
    if (s < -2.7 || s > L) continue
    const w = s < 0 ? 2.3 * Math.sqrt(Math.max(0, 1 - (s / 2.7) ** 2)) : (2.3 + 0.7 * Math.sin((Math.PI * s) / L)) * (1 - (s / L) ** 3)
    const at = Math.abs(t)
    if (at > w) continue
    if (s > 1.5 && at < 0.12) return 1 // quill
    const q = (s + at * 0.9) / 0.42
    if (q - Math.floor(q) < 0.34) return 1 // barbs sweeping back from the quill
  }
  return 0
}
function buildBeads() {
  const out = { pearl: [], c2: [], c3: [], c4: [], c5: [], fine: [] }
  const r = rng(5)
  const strings = []
  for (let i = 0; i < STRINGS; i++) {
    const x = BEAD_X0 + ((BEAD_X1 - BEAD_X0) * i) / (STRINGS - 1)
    if (i % 3 === 0) strings.push(xf(cyl(0.008, 0.008, Y_TOP - Y_BOT, 3), { p: [x, (Y_TOP + Y_BOT) / 2, BZ] }))
    let k = 0
    for (let y = Y_BOT + 0.1 + (i % 2) * PITCH * 0.5; y < Y_TOP - 0.1; y += PITCH, k++) {
      const it = { p: [x, y, BZ], ry: r() * 3 }
      const m = featherBead(x, y)
      if (m === 1) out.pearl.push(it)
      else if (m) out['c' + m].push(it)
      else if (i % 3 === 0 && (k + i) % 9 === 0) out.fine.push(it)
    }
  }
  return { ...out, strings: merge(strings) }
}
function roundBead(r) {
  const g = new THREE.IcosahedronGeometry(r, 0)
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  const w = mergeVertices(g)
  w.computeVertexNormals()
  return w
}
const BEAD = roundBead(0.11)
const BEAD_S = roundBead(0.06)
const beadMat = (color, emissive, k = 0.25) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: k, roughness: 0.25, metalness: 0.15 })
const BEAD_MATS = {
  pearl: beadMat('#ffffff', '#c9c3b4', 0.55),
  c2: beadMat('#46b04f', '#174d1a'),
  c3: beadMat('#f2c331', '#6a4c06'),
  c4: beadMat('#2f97c4', '#0b3a52'),
  c5: beadMat('#1e3f94', '#0a1640'),
}

export function viewCutterFlora(F) {
  F.frame([VIEW_CUTTER.x, 0, VIEW_CUTTER.z], Math.PI, () => {
    const r = rng(17)
    // meadow bed across the stage, deepest under the sculpture
    F.band([-VW / 2 + 0.5, PH, 0.2], [VW / 2 - 0.5, PH, 0.2], 14, 3.2, { pal: 'meadow', size: [0.3, 0.46], leaves: 1.4, height: 1.0 })
    for (let i = 0; i < 15; i++) {
      const x = -VW / 2 + 1.5 + (i * (VW - 3)) / 14
      const near = Math.max(0, 1 - Math.abs(x) / 9)
      F.dome([x, PH, -0.4 + r() * 0.8], [1.5 + r() * 0.6, 1.2 + near * 1.6 + r() * 0.5, 1.2], 70 + near * 60, { pal: i % 3 ? 'meadow' : 'hydrangea', size: [0.3, 0.48], leaves: 1.6 })
    }
    // hydrangea heads
    for (let i = 0; i < 12; i++) {
      const x = -VW / 2 + 1.2 + r() * (VW - 2.4)
      F.dome([x, PH + 0.6 + r() * 1.2, 0.6 + r() * 0.8], [0.5, 0.45, 0.5], 24, { pal: 'hydrangea', size: [0.2, 0.28], leaves: 0.3, half: false })
    }
    // delphinium and foxglove spikes
    for (let i = 0; i < 26; i++) {
      const x = -VW / 2 + 1 + r() * (VW - 2)
      const h = 2.2 + r() * 2.2 + Math.max(0, 1 - Math.abs(x) / 8) * 1.2
      F.strand([x, PH + h, -0.6 + r() * 1.6], h * 0.55, { pal: r() > 0.5 ? 'hydrangea' : ['#b48ad6', '#d9b3ec', '#f4a7b9'], size: 0.22, spacing: 0.17 })
    }
    // corner bouquets at the stage ends, both faces
    for (const s of [-1, 1]) for (const z of [PZ0 - 0.6, PZ1 + 0.6]) F.dome([s * (VW / 2 + 0.6), 0, z], [2.0, 1.8, 1.4], 120, { pal: 'meadow', leaves: 1.2 })
  })
}

export function ViewCutter() {
  const g = useMemo(buildViewCutter, [])
  const beads = useMemo(() => {
    const b = buildBeads()
    if (import.meta.env.DEV) console.info(`[venue] view-cutter beads: ${b.pearl.length + b.c2.length + b.c3.length + b.c4.length + b.c5.length + b.fine.length}`)
    return b
  }, [])
  return (
    <group name="view-cutter" position={[VIEW_CUTTER.x, 0, VIEW_CUTTER.z]} rotation-y={Math.PI}>
      <mesh geometry={g.body} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={g.fascia} material={M.chevron} />
      <mesh geometry={g.back} material={M.damask} castShadow />
      <mesh geometry={g.front} material={M.damask} castShadow />
      <mesh geometry={g.gold} material={M.gold} castShadow />
      <mesh geometry={g.sculpture} material={M.pearl} castShadow receiveShadow />
      <mesh geometry={beads.strings} material={M.silver} />
      {Object.entries(BEAD_MATS).map(([k, m]) => (
        <Inst key={k} name={`beads-${k}`} geometry={BEAD} material={m} items={beads[k]} castShadow={false} />
      ))}
      <Inst name="beads-fine" geometry={BEAD_S} material={BEAD_MATS.pearl} items={beads.fine} castShadow={false} />
      <WarmLight position={[0, 9, 9]} intensity={90} distance={30} />
      <WarmLight position={[0, 9, -8]} intensity={50} distance={24} />
    </group>
  )
}
