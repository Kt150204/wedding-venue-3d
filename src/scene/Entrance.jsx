import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { peacockBeadMask, signTexture } from '../three/textures'
import { columnGeo, lanternGeo } from '../three/assets'
import { box, cyl, merge, rbox, rng, swagPoints, tubeAlong, xf } from '../three/util'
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

/* ======================= View cutter =======================
   Gold frame with floral pillars and torans; a curtain of gold bead strings.
   Centre panel: twin peacocks (pattern mask). Side panels: jaali-style diamond
   lattice with bead rosettes. Background strings carry evenly spaced beads.   */
const VW = VIEW_CUTTER.width
const VH = VIEW_CUTTER.height
const SWAGS = Math.max(3, Math.round(VW / 9))
const swagX = (i) => [-VW / 2 + (i * VW) / SWAGS, -VW / 2 + ((i + 1) * VW) / SWAGS]
const PW = 25 // peacock panel width
const LANTERN_X = [[PW / 2 + 2.2, 11.6], [PW / 2 + 4.6, 9.2], [VW / 2 - 1.6, 11.0]].filter(([x]) => x < VW / 2 - 1)

function buildViewCutter() {
  const frame = [
    xf(rbox(1.0, VH, 1.0, 0.12), { p: [-VW / 2, VH / 2, 0] }),
    xf(rbox(1.0, VH, 1.0, 0.12), { p: [VW / 2, VH / 2, 0] }),
    xf(rbox(VW + 1.6, 1.1, 1.3, 0.15), { p: [0, VH + 0.2, 0] }),
    // slim gold dividers framing the peacock panel
    ...[-1, 1].map((sx) => xf(cyl(0.09, 0.09, VH - 0.6, 10), { p: [sx * (PW / 2 + 0.35), VH / 2 + 0.3, 0] })),
  ]
  const plinth = xf(rbox(VW + 2.4, 0.6, 2.6, 0.1), { p: [0, 0.3, 0] })
  // magenta & gold fabric torans (both faces)
  const fabric = []
  const goldSwags = []
  for (const z of [-0.75, 0.75]) {
    for (let i = 0; i < SWAGS; i++) {
      const [x0, x1] = swagX(i)
      fabric.push(tubeAlong(swagPoints(new THREE.Vector3(x0, VH - 0.4, z), new THREE.Vector3(x1, VH - 0.4, z), 1.6, 18), 0.28, 40, 8))
      goldSwags.push(tubeAlong(swagPoints(new THREE.Vector3(x0, VH - 0.3, z * 1.1), new THREE.Vector3(x1, VH - 0.3, z * 1.1), 0.9, 18), 0.09, 40, 6))
    }
  }
  // hanging lanterns over the side panels
  const lanterns = []
  const strings = []
  for (const sx of [-1, 1]) for (const [x, y] of LANTERN_X) {
    lanterns.push({ p: [sx * x, y, 0] })
    strings.push(xf(cyl(0.02, 0.02, VH - y - 1.4, 4), { p: [sx * x, (VH + y) / 2 + 0.2, 0] }))
  }
  return { frame: merge(frame), plinth, fabric: merge(fabric), gold: merge([...goldSwags, ...strings]), lanterns }
}

export function viewCutterFlora(F) {
  F.frame([VIEW_CUTTER.x, 0, VIEW_CUTTER.z], 0, () => {
    for (const sx of [-1, 1]) {
      F.garland([new THREE.Vector3(sx * VW / 2, VH, 0), new THREE.Vector3(sx * VW / 2, 0.6, 0)], 260, 0.72, { up: 0, pal: 'white', size: [0.28, 0.4], leaves: 0.15 })
      for (const z of [-1.6, 1.6]) F.dome([sx * (VW / 2 - 1.2), 0.6, z], [2.6, 2.0, 1.3], 170, { size: [0.4, 0.6] })
      // jasmine strands down the panel dividers
      F.garland([new THREE.Vector3(sx * (PW / 2 + 0.35), VH - 0.6, 0), new THREE.Vector3(sx * (PW / 2 + 0.35), 0.7, 0)], 120, 0.28, { up: 0, pal: 'white', size: [0.18, 0.26], leaves: 0.25 })
      for (const z of [-1.3, 1.3]) F.dome([sx * (PW / 2 + 0.35), 0.6, z], [1.1, 0.9, 0.7], 40, { size: [0.3, 0.42] })
    }
    F.garland([new THREE.Vector3(-VW / 2 - 0.5, VH + 0.9, 0), new THREE.Vector3(VW / 2 + 0.5, VH + 0.9, 0)], Math.round(14 * VW), 0.85, { up: 0.6, pal: 'marigold', size: [0.32, 0.46] })
    for (const z of [-0.95, 0.95]) {
      for (let i = 0; i < SWAGS; i++) {
        const [x0, x1] = swagX(i)
        F.garland(swagPoints(new THREE.Vector3(x0, VH - 0.2, z), new THREE.Vector3(x1, VH - 0.2, z), 2.4, 14), 70, 0.22, { up: 0, pal: 'marigold', size: [0.26, 0.34], leaves: 0.1 })
      }
      const n = Math.round(VW / 2)
      for (let i = 0; i <= n; i++) F.strand([-VW / 2 + 1.2 + (i * (VW - 2.4)) / n, VH - 0.6, z], 1.2 + (i % 2) * 0.8, { pal: 'marigold', size: 0.24, spacing: 0.3 })
    }
  })
}

/* Bead strings: one gold string every ~2.6 in. */
const BEAD_X0 = -VW / 2 + 0.75, BEAD_X1 = VW / 2 - 0.75
const SPACING = 0.22
const STRINGS = Math.round((BEAD_X1 - BEAD_X0) / SPACING) + 1
const PITCH = 0.16
const Y_TOP = VH - 0.5, Y_BOT = 0.62 // strings
const P_TOP = VH - 2.5, P_BOT = 0.7 // pattern
const BASE_TOP = P_BOT + 0.55 // beaded base band
function latticeBead(x, y) {
  // diamond jaali lattice in the side panels, with rosettes where the lines cross
  const ax = Math.abs(x) - PW / 2 - 0.35 // distance into the side panel
  if (ax < 0.3) return 1 // dense border beside the divider
  const u = (x + y * 0.75) / 2.4, v = (x - y * 0.75) / 2.4
  const du = Math.abs(u - Math.round(u)), dv = Math.abs(v - Math.round(v))
  if (du < 0.045 || dv < 0.045) return 1
  if (du < 0.11 && dv < 0.11) return 2
  return 0
}
function buildBeads() {
  const mask = peacockBeadMask()
  const r = rng(5)
  const gold = [], accent = [], lattice = [], fine = [], strings = []
  for (let i = 0; i < STRINGS; i++) {
    const x = BEAD_X0 + ((BEAD_X1 - BEAD_X0) * i) / (STRINGS - 1)
    strings.push(xf(cyl(0.008, 0.008, Y_TOP - Y_BOT, 3), { p: [x, (Y_TOP + Y_BOT) / 2, 0] }))
    const inPanel = Math.abs(x) < PW / 2
    let k = 0
    for (let y = Y_BOT + 0.1 + (i % 2) * PITCH * 0.5; y < Y_TOP - 0.1; y += PITCH, k++) {
      const it = { p: [x, y, 0], ry: r() * 3 }
      if (y <= P_TOP) {
        if (inPanel) {
          const m = mask((x + PW / 2) / PW, (P_TOP - y) / (P_TOP - P_BOT))
          if (m === 1) { gold.push(it); continue }
          if (m === 2) { accent.push(it); continue }
        } else {
          const m = y < BASE_TOP ? 1 : latticeBead(x, y)
          if (m === 1) { lattice.push(it); continue }
          if (m === 2) { accent.push(it); continue }
        }
      }
      if ((k + (i % 4) * 4) % 16 === 0) fine.push(it) // small, evenly spaced beads on the bare strings
    }
  }
  return { gold, accent, lattice, fine, strings: merge(strings) }
}
// round, smooth-shaded beads (20-face sphere with welded normals)
function roundBead(r) {
  const g = new THREE.IcosahedronGeometry(r, 0)
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  const w = mergeVertices(g)
  w.computeVertexNormals()
  return w
}
const BEAD = roundBead(0.1) // peacock + base: bold so the birds read from across the lawn
const BEAD_M = roundBead(0.07) // lattice panels
const BEAD_S = roundBead(0.05) // bare strings
// beads catch the light a touch more than the bare strings so the pattern reads from a distance
const BEAD_MAT = M.gold.clone()
BEAD_MAT.color.set('#e9c46a')
BEAD_MAT.emissive.set('#7a5414')
BEAD_MAT.emissiveIntensity = 0.45
BEAD_MAT.roughness = 0.18
// accent beads: deeper antique gold for eyes, crests and rosettes
const ACCENT_MAT = M.gold.clone()
ACCENT_MAT.color.set('#b07a24')
ACCENT_MAT.emissive.set('#4a2a06')
ACCENT_MAT.emissiveIntensity = 0.35
ACCENT_MAT.roughness = 0.25

export function ViewCutter() {
  const g = useMemo(buildViewCutter, [])
  const beads = useMemo(() => {
    const b = buildBeads()
    if (import.meta.env.DEV) console.info(`[venue] view-cutter beads: ${b.gold.length + b.accent.length + b.lattice.length + b.fine.length}`)
    return b
  }, [])
  return (
    <group name="view-cutter" position={[VIEW_CUTTER.x, 0, VIEW_CUTTER.z]}>
      <mesh geometry={g.plinth} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={g.frame} material={M.gold} castShadow />
      <mesh geometry={g.fabric} material={M.magenta} castShadow />
      <mesh geometry={g.gold} material={M.gold} />
      <mesh geometry={beads.strings} material={M.goldDark} />
      <Inst name="beads-gold" geometry={BEAD} material={BEAD_MAT} items={beads.gold} />
      <Inst name="beads-accent" geometry={BEAD} material={ACCENT_MAT} items={beads.accent} />
      <Inst name="beads-lattice" geometry={BEAD_M} material={BEAD_MAT} items={beads.lattice} castShadow={false} />
      <Inst name="beads-fine" geometry={BEAD_S} material={M.goldDark} items={beads.fine} castShadow={false} />
      <Asset geo={lanternGeo(1.6)} items={g.lanterns} />
      <WarmLight position={[0, 9, 7]} intensity={75} distance={28} />
      <WarmLight position={[0, 9, -7]} intensity={75} distance={28} />
    </group>
  )
}
