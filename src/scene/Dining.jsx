import * as THREE from 'three'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { RING_TABLE, chafingGeo, cocktailBlackGeo, cocktailPipesGeo, fanChairGeo, lanternGeo, palmGeo, ringTableGeo, squareTableGeo } from '../three/assets'
import { box, cyl, merge, rbox, xf } from '../three/util'
import { COCKTAIL, COUNTER, DINING, SQUARE_TABLES } from '../config/layout'
import { Asset, WarmLight } from './common'

/* ======================= Dining ======================= */
// chair front (+Z) must face the table centre
const CHAIR_R = RING_TABLE.R + 0.75
const facing = (t, dx, dz) => ({ p: [t.x + dx, 0, t.z + dz], ry: Math.atan2(-dx, -dz) })
function diningChairItems() {
  const items = []
  for (const t of DINING) {
    for (let i = 0; i < RING_TABLE.seats; i++) {
      const a = (i / RING_TABLE.seats) * Math.PI * 2
      items.push(facing(t, Math.cos(a) * CHAIR_R, Math.sin(a) * CHAIR_R))
    }
  }
  return items
}

export function diningFlora(F) {
  // ring tables: a lush mound of flowers rising from the gold urn in the open centre
  for (const t of DINING) {
    F.dome([t.x, 1.85, t.z], [1.55, 1.25, 1.55], 230, { size: [0.3, 0.46], leaves: 0.5 })
    F.garland(
      Array.from({ length: 25 }, (_, i) => new THREE.Vector3(t.x + Math.cos((i / 24) * Math.PI * 2) * 1.72, RING_TABLE.H + 0.05, t.z + Math.sin((i / 24) * Math.PI * 2) * 1.72)),
      110, 0.22, { up: 0.4, pal: 'blush', size: [0.2, 0.28], leaves: 0.7 },
    )
  }
  for (const t of SQUARE_TABLES) {
    F.dome([t.x, 4.62, t.z], [0.95, 0.85, 0.95], 95, { size: [0.26, 0.38], leaves: 0.45 })
    F.garland(
      Array.from({ length: 13 }, (_, i) => new THREE.Vector3(t.x + Math.cos((i / 12) * Math.PI * 2) * 0.85, 4.6, t.z + Math.sin((i / 12) * Math.PI * 2) * 0.85)),
      40, 0.25, { up: -0.6, pal: 'blush', size: [0.2, 0.28], leaves: 0.6 },
    )
  }
  // bud posy on every standing table
  for (const t of COCKTAIL) F.dome([t.x, 3.55, t.z], [0.3, 0.3, 0.3], 14, { size: [0.17, 0.24], leaves: 0.4 })
}

export function Dining() {
  const tables = useMemo(() => DINING.map((t) => ({ p: [t.x, 0, t.z] })), [])
  const squares = useMemo(() => SQUARE_TABLES.map((t) => ({ p: [t.x, 0, t.z] })), [])
  const chairs = useMemo(diningChairItems, [])
  const cocktail = useMemo(() => ({
    black: COCKTAIL.filter((t) => t.type === 'black').map((t) => ({ p: [t.x, 0, t.z] })),
    pipes: COCKTAIL.filter((t) => t.type === 'pipes').map((t) => ({ p: [t.x, 0, t.z] })),
  }), [])
  const votives = useMemo(() => {
    const items = []
    for (const t of DINING) for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * Math.PI * 2
      items.push({ p: [t.x + Math.cos(a) * 2.25, RING_TABLE.H, t.z + Math.sin(a) * 2.25] })
    }
    for (const t of COCKTAIL) items.push({ p: [t.x + 0.45, 3.52, t.z + 0.2] })
    return items
  }, [])
  const votiveGeo = useMemo(() => ({ glass: xf(cyl(0.14, 0.12, 0.3, 12), { p: [0, 0.15, 0] }), flame: xf(new THREE.SphereGeometry(0.06, 8, 6), { p: [0, 0.34, 0], s: [1, 1.8, 1] }) }), [])
  return (
    <group name="dining">
      <Asset geo={ringTableGeo()} items={tables} />
      <Asset geo={squareTableGeo()} items={squares} />
      <Asset geo={fanChairGeo()} items={chairs} />
      <Asset geo={cocktailBlackGeo()} items={cocktail.black} />
      <Asset geo={cocktailPipesGeo()} items={cocktail.pipes} />
      <Asset geo={votiveGeo} items={votives} castShadow={false} />
    </group>
  )
}

/* ======================= U-shaped buffet counter =======================
   A straight counter segment built along local X with its guest-facing
   fascia on local +Z; placed three times to form the U.                   */
const CD = COUNTER.depth
const CH = COUNTER.height
function counterSegment(len) {
  const body = xf(box(len, CH - 0.25, CD - 0.3), { p: [0, (CH - 0.25) / 2 + 0.25, -0.1] })
  const top = xf(rbox(len + 0.2, 0.18, CD + 0.25, 0.05), { p: [0, CH + 0.05, 0] })
  const plinth = xf(box(len - 0.1, 0.25, CD - 0.7), { p: [0, 0.125, -0.2] })
  const fascia = new THREE.PlaneGeometry(len, CH - 0.45)
  fascia.translate(0, CH / 2 + 0.05, CD / 2 - 0.24)
  // uv in feet so the slats keep their spacing
  const uv = fascia.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * len) / 20)
  const trim = merge([
    xf(box(len + 0.22, 0.08, 0.08), { p: [0, CH - 0.06, CD / 2 + 0.1] }),
    xf(box(len, 0.08, 0.08), { p: [0, 0.3, CD / 2 - 0.2] }),
  ])
  const led = xf(box(len, 0.06, 0.06), { p: [0, 0.22, CD / 2 - 0.28] })
  return { ivory: merge([body]), marble: top, black: plinth, fascia, trim, led }
}

/** placements: [x, z, rotY, length] — west run plus the north (left) and south (right) arms */
const { zFront, xLeft, xRight, zArm } = COUNTER
const ARM_END = zFront - CD / 2
const XMID = (xLeft + xRight) / 2
const SEGMENTS = [
  [XMID, zFront, Math.PI, xRight - xLeft + CD],
  [xLeft, (zArm + ARM_END) / 2, Math.PI / 2, ARM_END - zArm],
  [xRight, (zArm + ARM_END) / 2, -Math.PI / 2, ARM_END - zArm],
]
const ARMS = [
  [xLeft, 1],
  [xRight, -1],
] // [x, inward direction]
/** Evenly spaced stations along a run, skipping keep-out spans. */
function stations(a, b, step, skip = []) {
  const n = Math.max(1, Math.round((b - a) / step))
  const out = []
  for (let i = 0; i <= n; i++) {
    const v = a + ((b - a) * i) / n
    if (!skip.some(([s0, s1]) => v > s0 && v < s1)) out.push(v)
  }
  return out
}
const FRONT_LANTERNS = stations(xLeft + 4, xRight - 4, 18, [[XMID - 6, XMID + 6]])
const ARM_LANTERNS = stations(zArm + 1.2, ARM_END - 4, 18)

export function counterFlora(F) {
  F.band([XMID - 7, CH + 0.12, zFront], [XMID + 7, CH + 0.12, zFront], 10, 1.6, { height: 0.5, size: [0.34, 0.5] })
  F.dome([XMID, CH + 0.12, zFront], [3.4, 1.4, 1.0], 120, { size: [0.36, 0.5] })
  for (const [x, d] of ARMS) {
    F.dome([x - d * 0.2, 0, zFront - CD / 2 - 1.4], [1.8, 1.7, 1.6], 120)
    F.dome([x + d * 4.6, 0, zArm - 1.4], [1.4, 1.4, 1.4], 70)
    // arm centre display + garland on the guest side
    const zc = (zArm + ARM_END) / 2
    F.dome([x, CH + 0.12, zc], [1.0, 1.2, 3.0], 90, { size: [0.34, 0.48] })
    F.band([x + d * (CD / 2 - 0.1), CH + 0.1, zArm + 1.5], [x + d * (CD / 2 - 0.1), CH + 0.1, ARM_END - 1.5], 1.4, 0.3, { size: [0.24, 0.32], height: 0.1, pal: 'blush' })
  }
  // garland along the guest-side edge of the west run
  F.band([xLeft + 1.5, CH + 0.1, zFront - CD / 2 + 0.1], [xRight - 1.5, CH + 0.1, zFront - CD / 2 + 0.1], 1.4, 0.3, { size: [0.24, 0.32], height: 0.1, pal: 'blush' })
}

export function FoodCounter() {
  const segs = useMemo(() => SEGMENTS.map(([x, z, ry, len]) => ({ x, z, ry, g: counterSegment(len) })), [])
  const dishes = useMemo(() => {
    const it = []
    const keep = FRONT_LANTERNS.map((x) => [x - 2.2, x + 2.2])
    for (const x of stations(xLeft + 4, xRight - 4, 4.6, [[XMID - 8.5, XMID + 8.5], ...keep])) it.push({ p: [x, CH + 0.14, zFront - 0.1] })
    const keepZ = [...ARM_LANTERNS.map((z) => [z - 2.2, z + 2.2]), [(zArm + ARM_END) / 2 - 4.5, (zArm + ARM_END) / 2 + 4.5]]
    for (const [x] of ARMS) for (const z of stations(zArm + 3.5, ARM_END - 4, 4.6, keepZ)) it.push({ p: [x, CH + 0.14, z] })
    return it
  }, [])
  const lanterns = useMemo(() => {
    const it = FRONT_LANTERNS.map((x) => ({ p: [x, CH + 0.14, zFront - 0.2] }))
    for (const [x] of ARMS) for (const z of ARM_LANTERNS) it.push({ p: [x, CH + 0.14, z] })
    return it
  }, [])
  const plates = useMemo(() => [XMID - 10.5, XMID + 10.5].map((x) => ({ p: [x, CH + 0.14, zFront - 0.3] })), [])
  const plateGeo = useMemo(() => ({ plate: merge(Array.from({ length: 10 }, (_, i) => xf(cyl(0.48, 0.42, 0.06, 20), { p: [0, 0.035 + i * 0.065, 0] }))) }), [])
  const palms = useMemo(() => [
    { p: [xLeft + 1.4, 0, zArm - 3] }, { p: [xRight + 3.5, 0, zArm + 3] }, // south palm kept clear of the entrance runner
    { p: [xLeft - 1, 0, zFront + 3.2], s: 0.9 }, { p: [xRight + 1, 0, zFront + 3.2], s: 0.9 },
  ], [])
  return (
    <group name="buffet">
      {segs.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation-y={s.ry}>
          <mesh geometry={s.g.ivory} material={M.ivory} castShadow receiveShadow />
          <mesh geometry={s.g.marble} material={M.marble} castShadow receiveShadow />
          <mesh geometry={s.g.black} material={M.goldDark} />
          <mesh geometry={s.g.fascia} material={M.slatsCounter} />
          <mesh geometry={s.g.trim} material={M.gold} />
          <mesh geometry={s.g.led} material={G.warm} />
        </group>
      ))}
      <Asset geo={chafingGeo()} items={dishes} />
      <Asset geo={lanternGeo(1.5)} items={lanterns} />
      <Asset geo={plateGeo} items={plates} />
      <Asset geo={palmGeo()} items={palms} mats={{ pot: M.pot }} />
      <WarmLight position={[XMID, 12, zFront - 10]} intensity={150} distance={60} />
      {ARMS.map(([x, d]) => (
        <WarmLight key={x} position={[x + d * 8, 12, (zArm + ARM_END) / 2]} intensity={120} distance={55} />
      ))}
    </group>
  )
}
