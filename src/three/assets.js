import * as THREE from 'three'
import { bendZ, box, cyl, merge, rbox, rng, xf, safeNormals } from './util'

/* ------------------------------------------------------------------
   Reusable procedural furniture & decor.  Every builder returns
   { materialKey: BufferGeometry } merged per material, oriented with
   its front facing +Z and its base on y = 0 (units: feet).
------------------------------------------------------------------- */
const memo = new Map()
const once = (k, fn) => {
  if (!memo.has(k)) memo.set(k, fn())
  return memo.get(k)
}
const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)

/* ---------------- Lounge sofa (3-seater, 7.5 ft) ---------------- */
export const sofaGeo = () =>
  once('sofa', () => {
    const fabric = merge([
      xf(rbox(7.4, 0.95, 3.0, 0.3, 3), { p: [0, 0.78, 0] }),
      xf(bendZ(rbox(7.6, 1.95, 0.75, 0.35, 3), 0.012), { p: [0, 1.95, -1.15] }),
      xf(rbox(0.82, 1.25, 3.05, 0.38, 3), { p: [-3.45, 1.45, 0.02] }),
      xf(rbox(0.82, 1.25, 3.05, 0.38, 3), { p: [3.45, 1.45, 0.02] }),
    ])
    const seat = merge([
      xf(rbox(3.0, 0.42, 2.35, 0.18, 3), { p: [-1.52, 1.43, 0.22] }),
      xf(rbox(3.0, 0.42, 2.35, 0.18, 3), { p: [1.52, 1.43, 0.22] }),
      xf(rbox(2.0, 1.2, 0.45, 0.2, 3), { p: [0, 2.15, -0.62], r: [-0.22, 0, 0] }),
    ])
    const green = merge([
      xf(rbox(1.4, 1.2, 0.42, 0.2, 3), { p: [-2.35, 2.12, -0.5], r: [-0.25, 0.25, 0] }),
      xf(rbox(1.4, 1.2, 0.42, 0.2, 3), { p: [2.35, 2.12, -0.5], r: [-0.25, -0.25, 0] }),
    ])
    const legs = []
    for (const x of [-3.5, 3.5]) for (const z of [-1.3, 1.3]) legs.push(xf(cyl(0.1, 0.07, 0.34, 10), { p: [x, 0.17, z] }))
    legs.push(xf(box(7.2, 0.07, 0.07), { p: [0, 0.34, 1.5] }))
    return { fabric, cushionIvory: seat, cushionGreen: green, gold: merge(legs) }
  })

/* ---------------- Ceremony chair with cover & gold sash ---------------- */
export const coverChairGeo = () =>
  once('coverChair', () => {
    const skirt = new THREE.CylinderGeometry(0.78, 0.92, 1.5, 4, 3, false)
    skirt.rotateY(Math.PI / 4)
    xf(skirt, { p: [0, 0.75, 0], s: [1.05, 1, 1.05] })
    const cover = merge([
      skirt,
      xf(rbox(1.52, 0.18, 1.5, 0.08), { p: [0, 1.55, 0] }),
      xf(rbox(1.46, 1.95, 0.3, 0.14, 3), { p: [0, 2.5, -0.62], r: [-0.06, 0, 0] }),
    ])
    const loop = (x, rz) => xf(new THREE.TorusGeometry(0.2, 0.06, 6, 14), { p: [x, 2.05, -0.86], r: [0, 0, rz], s: [1.2, 0.8, 0.6] })
    const sash = merge([
      xf(rbox(1.56, 0.38, 0.38, 0.06), { p: [0, 2.05, -0.62], r: [-0.06, 0, 0] }),
      loop(-0.24, 0.2),
      loop(0.24, -0.2),
      xf(new THREE.SphereGeometry(0.1, 8, 6), { p: [0, 2.05, -0.86] }),
      xf(box(0.14, 0.75, 0.04), { p: [-0.1, 1.62, -0.86], r: [0, 0, 0.18] }),
      xf(box(0.14, 0.75, 0.04), { p: [0.12, 1.62, -0.86], r: [0, 0, -0.18] }),
    ])
    return { cover, sash }
  })

/* ---------------- Gold chiavari chair (dining) ---------------- */
export const chiavariGeo = () =>
  once('chiavari', () => {
    const parts = []
    for (const x of [-0.58, 0.58]) {
      parts.push(xf(cyl(0.045, 0.05, 1.5, 8), { p: [x, 0.75, 0.52] }))
      parts.push(xf(cyl(0.045, 0.05, 3.05, 8), { p: [x, 1.52, -0.56], r: [-0.05, 0, 0] }))
      parts.push(xf(cyl(0.028, 0.028, 1.08, 6), { p: [x, 0.55, -0.02], r: [Math.PI / 2, 0, 0] }))
    }
    for (const z of [-0.54, 0.52]) parts.push(xf(cyl(0.028, 0.028, 1.16, 6), { p: [0, 0.55, z], r: [0, 0, Math.PI / 2] }))
    parts.push(xf(rbox(1.3, 0.1, 1.24, 0.04), { p: [0, 1.46, 0] }))
    for (const y of [2.95, 2.45, 1.95]) parts.push(xf(rbox(1.22, 0.1, 0.08, 0.03), { p: [0, y, -0.62] }))
    for (const x of [-0.3, -0.1, 0.1, 0.3]) parts.push(xf(cyl(0.022, 0.022, 1.4, 6), { p: [x, 2.25, -0.62] }))
    const cushion = xf(rbox(1.22, 0.16, 1.15, 0.06), { p: [0, 1.58, 0.02] })
    return { gold: merge(parts), cushion }
  })

/* ---------------- Small round side table ---------------- */
export const sideTableGeo = () =>
  once('sideTable', () => ({
    gold: merge([
      xf(cyl(0.8, 0.8, 0.08, 28), { p: [0, 2.15, 0] }),
      lathe([[0, 0], [0.55, 0], [0.55, 0.06], [0.2, 0.15], [0.08, 0.5], [0.12, 1.1], [0.06, 1.7], [0.18, 2.1], [0, 2.12]], 20),
    ]),
  }))

/* ---------------- Round dining table (6 ft) ---------------- */
export const diningTableGeo = () =>
  once('diningTable', () => {
    const cloth = lathe([[0, 2.55], [2.95, 2.55], [3.05, 2.5], [3.12, 2.2], [3.22, 1.0], [3.35, 0.02], [0, 0.02]], 48)
    const chargers = [], plates = [], glasses = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      const x = Math.cos(a) * 2.35, z = Math.sin(a) * 2.35
      chargers.push(xf(cyl(0.52, 0.52, 0.03, 24), { p: [x, 2.57, z] }))
      plates.push(xf(cyl(0.4, 0.34, 0.05, 20), { p: [x, 2.61, z] }))
      const gx = Math.cos(a + 0.28) * 1.85, gz = Math.sin(a + 0.28) * 1.85
      glasses.push(xf(lathe([[0, 0], [0.12, 0], [0.02, 0.05], [0.02, 0.32], [0.14, 0.42], [0.16, 0.62], [0.15, 0.7]], 10), { p: [gx, 2.56, gz] }))
    }
    const stand = lathe([[0, 0], [0.55, 0], [0.5, 0.08], [0.14, 0.25], [0.08, 1.2], [0.12, 1.9], [0.75, 2.05], [0.78, 2.12], [0, 2.12]], 20)
    xf(stand, { p: [0, 2.55, 0] })
    return { cloth, gold: merge([...chargers, stand]), plate: merge(plates), glass: merge(glasses) }
  })

/* ---------------- Chafing dish ---------------- */
export const chafingGeo = () =>
  once('chafing', () => {
    const silver = merge([
      xf(cyl(0.95, 0.85, 0.42, 28), { p: [0, 0.75, 0] }),
      xf(lathe([[0, 0.62], [0.55, 0.58], [0.85, 0.38], [0.98, 0.04], [0.98, 0], [0, 0]], 28), { p: [0, 0.96, 0] }),
    ])
    const gold = merge([
      xf(new THREE.TorusGeometry(0.95, 0.05, 6, 32), { p: [0, 0.55, 0], r: [Math.PI / 2, 0, 0] }),
      ...[0, 1, 2, 3].map((i) => xf(cyl(0.04, 0.04, 0.55, 6), { p: [Math.cos(i * 1.57 + 0.78) * 0.9, 0.28, Math.sin(i * 1.57 + 0.78) * 0.9] })),
      xf(new THREE.SphereGeometry(0.12, 12, 8), { p: [0, 1.66, 0] }),
      xf(new THREE.TorusGeometry(0.15, 0.035, 6, 14), { p: [0, 1.78, 0] }),
    ])
    return { silver, gold }
  })

/* ---------------- Lantern (gold frame, glowing glass) ---------------- */
export const lanternGeo = (h = 1.6) =>
  once('lantern' + h, () => {
    const s = h / 1.6
    const gold = merge([
      xf(rbox(0.75, 0.12, 0.75, 0.04), { p: [0, 0.06, 0], s }),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => xf(cyl(0.035, 0.035, 1.05, 6), { p: [x * 0.31 * s, 0.65 * s, z * 0.31 * s], s }))),
      xf(new THREE.ConeGeometry(0.5, 0.36, 4), { p: [0, 1.36 * s, 0], r: [0, Math.PI / 4, 0], s }),
      xf(new THREE.TorusGeometry(0.12, 0.03, 6, 12), { p: [0, 1.62 * s, 0], s }),
    ])
    const glass = xf(box(0.56, 0.95, 0.56), { p: [0, 0.62 * s, 0], s })
    return { gold, glow: glass }
  })

/* ---------------- Candle pillar (ivory column + flame) ---------------- */
export const candlePillarGeo = (h) =>
  once('candlePillar' + h, () => {
    const cream = lathe(
      [[0, 0], [0.75, 0], [0.75, 0.25], [0.6, 0.35], [0.52, 0.5], [0.48, h - 0.6], [0.6, h - 0.45], [0.72, h - 0.3], [0.72, h - 0.15], [0, h - 0.15]],
      24,
    )
    const gold = merge([
      xf(new THREE.TorusGeometry(0.55, 0.05, 6, 24), { p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0] }),
      xf(new THREE.TorusGeometry(0.55, 0.05, 6, 24), { p: [0, h - 0.5, 0], r: [Math.PI / 2, 0, 0] }),
      xf(cyl(0.55, 0.45, 0.18, 20), { p: [0, h - 0.05, 0] }),
      xf(cyl(0.22, 0.22, 0.5, 14), { p: [0, h + 0.25, 0] }), // candle
    ])
    const flame = xf(new THREE.SphereGeometry(0.16, 10, 8), { p: [0, h + 0.68, 0], s: [1, 2, 1] })
    return { cream, gold, flame }
  })

/* ---------------- Classical column ---------------- */
export const columnGeo = (h, r = 0.55) =>
  once('column' + h + '_' + r, () => {
    const cream = lathe(
      [[0, 0], [r * 1.5, 0], [r * 1.5, 0.35], [r * 1.25, 0.5], [r * 1.1, 0.65], [r, 0.8], [r * 0.92, h - 0.9], [r * 1.05, h - 0.75], [r * 1.35, h - 0.45], [r * 1.5, h - 0.3], [r * 1.5, h], [0, h]],
      24,
    )
    const gold = merge([
      xf(new THREE.TorusGeometry(r * 1.12, 0.07, 6, 24), { p: [0, 0.6, 0], r: [Math.PI / 2, 0, 0] }),
      xf(new THREE.TorusGeometry(r * 1.0, 0.07, 6, 24), { p: [0, h - 0.8, 0], r: [Math.PI / 2, 0, 0] }),
    ])
    return { cream, gold }
  })

/* ---------------- Chandelier ---------------- */
export const chandelierGeo = (scale = 1) =>
  once('chandelier' + scale, () => {
    const s = scale
    const gold = [
      xf(new THREE.TorusGeometry(1.25, 0.06, 8, 40), { r: [Math.PI / 2, 0, 0], s }),
      xf(new THREE.TorusGeometry(0.8, 0.05, 8, 32), { p: [0, 0.55 * s, 0], r: [Math.PI / 2, 0, 0], s }),
      xf(cyl(0.05, 0.05, 2.2, 6), { p: [0, 1.0 * s, 0], s }),
      xf(lathe([[0, -0.5], [0.25, -0.35], [0.12, 0], [0.18, 0.2], [0, 0.35]], 14), { s }),
    ]
    const bulbs = [], crystals = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      gold.push(xf(cyl(0.03, 0.03, 1.25, 5), { p: [Math.cos(a) * 0.62 * s, 0.02, Math.sin(a) * 0.62 * s], r: [0, -a, Math.PI / 2], s }))
      gold.push(xf(cyl(0.08, 0.06, 0.2, 8), { p: [Math.cos(a) * 1.25 * s, 0.12 * s, Math.sin(a) * 1.25 * s], s }))
      bulbs.push(xf(new THREE.SphereGeometry(0.1, 8, 6), { p: [Math.cos(a) * 1.25 * s, 0.32 * s, Math.sin(a) * 1.25 * s], s: [s, s * 1.6, s] }))
      for (let k = 0; k < 2; k++) {
        const b = a + (k + 0.5) * (Math.PI / 8)
        crystals.push(xf(new THREE.OctahedronGeometry(0.09), { p: [Math.cos(b) * 1.2 * s, -0.35 * s - k * 0.2 * s, Math.sin(b) * 1.2 * s], s: [s, s * 1.8, s] }))
      }
      const b2 = a + 0.2
      bulbs.push(xf(new THREE.SphereGeometry(0.07, 8, 6), { p: [Math.cos(b2) * 0.8 * s, 0.75 * s, Math.sin(b2) * 0.8 * s], s }))
    }
    for (let i = 0; i < 14; i++) crystals.push(xf(new THREE.OctahedronGeometry(0.08), { p: [Math.cos(i) * 0.25 * s, (-0.6 - (i % 4) * 0.18) * s, Math.sin(i) * 0.25 * s], s: [s, s * 2, s] }))
    return { gold: merge(gold), bulb: merge(bulbs), crystal: merge(crystals) }
  })

/* ---------------- Potted palm ---------------- */
export const palmGeo = () =>
  once('palm', () => {
    const pot = lathe([[0, 0], [0.9, 0], [1.2, 0.3], [1.35, 1.4], [1.45, 1.6], [1.2, 1.6], [0, 1.5]], 24)
    const trunk = merge([xf(cyl(0.18, 0.3, 4.4, 10), { p: [0, 3.6, 0] })])
    const leafShape = new THREE.Shape()
    leafShape.moveTo(0, -0.05)
    leafShape.quadraticCurveTo(2.4, 0.55, 4.6, 0)
    leafShape.quadraticCurveTo(2.4, -0.55, 0, 0.05)
    const fronds = []
    const r = rng(4)
    for (let i = 0; i < 11; i++) {
      const g = new THREE.ShapeGeometry(leafShape, 8)
      const p = g.attributes.position
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k)
        p.setZ(k, -p.getY(k))
        p.setY(k, 0.5 * x - 0.16 * x * x + Math.abs(p.getZ(k)) * 0.4)
      }
      safeNormals(g)
      fronds.push(xf(g, { p: [0, 5.7, 0], r: [0, (i / 11) * Math.PI * 2 + r() * 0.3, 0.1 * r()] }))
    }
    return { pot, trunk, palm: merge(fronds) }
  })

/* ---------------- Background tree ---------------- */
export const treeGeo = () =>
  once('tree', () => {
    const r = rng(17)
    const trunk = merge([
      xf(cyl(0.6, 1.1, 14, 8), { p: [0, 7, 0] }),
      xf(cyl(0.3, 0.5, 7, 6), { p: [2.2, 14, 0.5], r: [0, 0, -0.5] }),
      xf(cyl(0.3, 0.5, 7, 6), { p: [-2, 14.5, -0.6], r: [0.2, 0, 0.55] }),
    ])
    const blobs = []
    for (let i = 0; i < 11; i++) {
      const g = new THREE.IcosahedronGeometry(1, 2)
      const p = g.attributes.position
      const nrm = g.attributes.normal
      for (let k = 0; k < p.count; k++) {
        const v = new THREE.Vector3().fromBufferAttribute(p, k)
        const d = 1 + 0.12 * Math.sin(v.x * 6 + i) * Math.cos(v.y * 5 + i * 2) + 0.06 * Math.sin(v.z * 11 + i)
        nrm.setXYZ(k, v.x, v.y, v.z) // radial normals = soft, leafy volume
        v.multiplyScalar(d)
        p.setXYZ(k, v.x, v.y, v.z)
      }
      const a = (i / 11) * Math.PI * 2
      const rad = i === 0 ? 0 : 3.5 + r() * 2.5
      const s = 4.2 + r() * 2.6
      blobs.push(xf(g, { p: [Math.cos(a) * rad, 18.5 + r() * 6 - (i === 0 ? -3 : 0), Math.sin(a) * rad], s: [s, s * 0.82, s] }))
    }
    const foliage = merge(blobs)
    return { trunk, foliage }
  })

/* ---------------- Speaker cabinet ---------------- */
export const speakerGeo = (w, h, d, cones) =>
  once(`spk${w}${h}${d}${cones}`, () => {
    const body = xf(rbox(w, h, d, 0.06), { p: [0, h / 2, 0] })
    const conesG = []
    for (let i = 0; i < cones; i++) {
      const cy = h * ((i + 0.5) / cones)
      const rad = Math.min(w, h / cones) * 0.38
      conesG.push(xf(new THREE.CylinderGeometry(rad, rad * 0.8, 0.06, 24), { p: [0, cy, d / 2 + 0.01], r: [Math.PI / 2, 0, 0] }))
    }
    return { black: body, cone: merge(conesG) }
  })

/* ---------------- Box truss (vertical, along +Y) ---------------- */
export function trussGeo(length, size = 1, rod = 0.06) {
  const parts = []
  const h = size / 2
  for (const [x, z] of [[-h, -h], [h, -h], [h, h], [-h, h]]) parts.push(xf(cyl(rod, rod, length, 6), { p: [x, length / 2, z] }))
  const n = Math.max(1, Math.round(length / size))
  const seg = length / n
  const diag = Math.hypot(size, seg)
  const ang = Math.atan2(size, seg)
  const faces = [
    { p: [0, 0, -h], r: (s) => [0, 0, s * ang] },
    { p: [0, 0, h], r: (s) => [0, 0, s * ang] },
    { p: [-h, 0, 0], r: (s) => [s * ang, 0, 0] },
    { p: [h, 0, 0], r: (s) => [s * ang, 0, 0] },
  ]
  for (let i = 0; i < n; i++) {
    for (const f of faces) {
      parts.push(xf(cyl(rod * 0.6, rod * 0.6, diag, 4), { p: [f.p[0], seg * (i + 0.5), f.p[2]], r: f.r(i % 2 ? 1 : -1) }))
    }
  }
  return merge(parts)
}

/* ---------------- Curtain drape ---------------- */
/**
 * A pleated curtain hanging from y=height down to 0, spanning x ∈ [-w/2, w/2].
 * tie: -1 / 1 pulls the curtain toward that side at tieY (tied-back drape), 0 = straight.
 */
export function drapeGeo(w, height, { folds = 7, depth = 0.22, tie = 0, tieY = 0.4, pinch = 0.8, segX = 48, segY = 28 } = {}) {
  const g = new THREE.PlaneGeometry(w, height, segX, segY)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x0 = p.getX(i)
    const y0 = p.getY(i) + height / 2 // 0..height
    const u = (x0 + w / 2) / w // 0..1
    const v = y0 / height // 0 bottom .. 1 top
    let x = x0
    let z = Math.sin(u * folds * Math.PI * 2) * depth * (0.7 + 0.3 * (1 - v))
    if (tie) {
      const sideX = (tie * w) / 2
      const d = Math.abs(v - tieY)
      const f = Math.exp(-(d * d) / 0.02) * pinch + (v < tieY ? 0.55 * pinch * (1 - v / tieY) * 0.35 : 0)
      const k = Math.min(0.92, f + (v < tieY ? (tieY - v) * 0.4 : 0))
      const fall = v < tieY + 0.25 ? 1 : Math.max(0, 1 - (v - tieY - 0.25) / Math.max(0.05, 0.75 - tieY)) ** 1.5
      x = THREE.MathUtils.lerp(x, sideX - tie * 0.25, k * fall)
      z *= 1 - 0.5 * k
    }
    p.setXYZ(i, x, y0, z)
  }
  safeNormals(g)
  return g
}
