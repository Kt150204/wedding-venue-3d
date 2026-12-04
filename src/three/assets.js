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

/* ---------------- Curved lounge sofa (client reference) ----------------
   Kidney / crescent sofa in cream bouclé: one continuous curved seat, a thick
   rounded back that wraps around both ends into drum-shaped arms, four
   matching throw pillows and small gold bun feet.  ≈ 8.5 ft wide × 3.4 ft deep.
   Plan geometry: arcs around a centre C = (0, CZ) in front of the sofa.        */
const SOFA_R = 6.2 // outer back radius
const SOFA_TH = 0.66 // half sweep angle (rad)
const SOFA_RI = 3.3 // seat front radius
const SOFA_CZ = 4.6 // arc centre (back of sofa at z ≈ -1.6)
const sofaPt = (r, a) => [r * Math.sin(a), SOFA_CZ - r * Math.cos(a)] // world [x, z]

/** Closed "bean" outline (annular sector with round ends) as a THREE.Shape in extrude space (x, -z). */
function beanShape(r0, r1, a, n = 24, capN = 10) {
  const pts = []
  const m = (r0 + r1) / 2, cr = (r1 - r0) / 2
  for (let i = 0; i <= n; i++) pts.push(sofaPt(r1, -a + (2 * a * i) / n))
  for (const s of [1, -1]) {
    const ea = s * a
    const [mx, mz] = sofaPt(m, ea)
    const rad = [Math.sin(ea), -Math.cos(ea)] // outward
    const tan = [s * Math.cos(ea), s * Math.sin(ea)] // away from the middle
    for (let j = 1; j < capN; j++) {
      const ps = (Math.PI * j) / capN
      const k = s > 0 ? 1 : -1
      pts.push([mx + cr * (k * Math.cos(ps) * rad[0] + Math.sin(ps) * tan[0]), mz + cr * (k * Math.cos(ps) * rad[1] + Math.sin(ps) * tan[1])])
    }
    if (s > 0) for (let i = 0; i <= n; i++) pts.push(sofaPt(r0, a - (2 * a * i) / n))
  }
  return new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))
}
/** Extrude a plan shape upward between y0 and y1 with a soft upholstered bevel. */
function puffy(shape, y0, y1, b) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, y1 - y0 - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, y0 + b, 0)
  return g
}
/** Sweep a rounded-rectangle (superellipse) section along a plan path; heights vary per point; domed ends. */
function sweepBolster(path, halfW, yBottom, tops, M = 14) {
  const rings = []
  const n = path.length
  for (let k = 0; k < n; k++) {
    const a = path[Math.max(0, k - 1)], b = path[Math.min(n - 1, k + 1)]
    const t = new THREE.Vector2(b[0] - a[0], b[1] - a[1]).normalize()
    rings.push({ p: path[k], t, nrm: [-t.y, t.x], top: tops[k], s: 1, off: 0 })
  }
  // domed caps
  const cap = (end, dir) => {
    const out = []
    for (let i = 1; i <= 5; i++) {
      const g = (i / 5) * (Math.PI / 2)
      out.push({ ...end, s: Math.cos(g), off: dir * halfW * Math.sin(g) * 0.95 })
    }
    return out
  }
  const all = [...cap(rings[0], -1).reverse(), ...rings, ...cap(rings[n - 1], 1)]
  const pos = [], uv = [], idx = []
  let dist = 0
  all.forEach((r, k) => {
    if (k) dist += Math.hypot(r.p[0] - all[k - 1].p[0], r.p[1] - all[k - 1].p[1]) + Math.abs(r.off - all[k - 1].off)
    const yc = (yBottom + r.top) / 2, h = (r.top - yBottom) / 2
    const px = r.p[0] + r.t.x * r.off, pz = r.p[1] + r.t.y * r.off
    for (let j = 0; j <= M; j++) {
      const be = (j / M) * Math.PI * 2
      const c = Math.cos(be), s = Math.sin(be)
      const cx = Math.sign(c) * Math.abs(c) ** 0.7 * halfW * r.s
      const cy = Math.sign(s) * Math.abs(s) ** 0.7 * h * r.s
      pos.push(px + r.nrm[0] * cx, yc + cy, pz + r.nrm[1] * cx)
      uv.push(dist, (j / M) * 3.2)
    }
  })
  for (let k = 0; k < all.length - 1; k++)
    for (let j = 0; j < M; j++) {
      const a = k * (M + 1) + j, b = a + M + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return safeNormals(g)
}
/** Soft square throw pillow (front faces +Z), pinched thinner at the corners. */
function pillowGeo(w = 1.5) {
  const g = new THREE.SphereGeometry(1, 14, 10)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    x = Math.sign(x) * Math.abs(x) ** 0.4
    y = Math.sign(y) * Math.abs(y) ** 0.4
    const pinch = 1 - 0.55 * Math.max(Math.abs(x), Math.abs(y)) ** 3
    p.setXYZ(i, (x * w) / 2, (y * w) / 2, z * 0.3 * pinch)
  }
  g.deleteAttribute('normal')
  return safeNormals(g)
}

export const sofaGeo = () =>
  once('sofa', () => {
    const R = SOFA_R, TH = SOFA_TH, RI = SOFA_RI
    const RO = R - 0.15 // base outline radius
    const base = puffy(beanShape(RI + 0.2, RO - 0.2, TH), 0.22, 1.2, 0.2)
    const seat = puffy(beanShape(RI + 0.15, R - 0.65, TH - 0.03), 1.1, 1.6, 0.17)
    // back + arms: one bolster that follows the back arc and wraps round both end caps to the front
    const HW = 0.42
    const m = (RI + RO) / 2, cr = (RO - RI) / 2 - HW
    const path = [], tops = []
    const capPts = (s) => {
      const ea = s * TH
      const [mx, mz] = sofaPt(m, ea)
      const rad = [Math.sin(ea), -Math.cos(ea)], tan = [s * Math.cos(ea), s * Math.sin(ea)]
      const out = []
      for (let j = 0; j <= 10; j++) {
        const ps = (Math.PI * 0.86 * j) / 10
        out.push([mx + cr * (Math.cos(ps) * rad[0] + Math.sin(ps) * tan[0]), mz + cr * (Math.cos(ps) * rad[1] + Math.sin(ps) * tan[1]), j / 10])
      }
      return out
    }
    const left = capPts(-1).reverse()
    for (const [x, z, f] of left) { path.push([x, z]); tops.push(2.75 - 0.6 * f ** 1.3) }
    for (let i = 1; i < 26; i++) {
      const a = -TH + (2 * TH * i) / 26
      path.push(sofaPt(RO - HW, a))
      const e = Math.min(1, (TH - Math.abs(a)) / 0.18) // ease the back height into the arms
      tops.push(2.75 - 0.03 * (1 - e))
    }
    for (const [x, z, f] of capPts(1)) { path.push([x, z]); tops.push(2.75 - 0.6 * f ** 1.3) }
    const bolster = sweepBolster(path, HW, 0.3, tops)

    const pillows = []
    for (const s of [-1, 1]) {
      for (const [da, yaw, h] of [[0.06, 0.32, 2.3], [0.36, 0.1, 2.33]]) {
        const a = s * (TH - da)
        const [x, z] = sofaPt(RO - HW * 2 - 0.32, a)
        const g = pillowGeo(1.45)
        g.rotateX(-0.3)
        g.rotateY(-a - s * yaw)
        g.translate(x, h, z)
        pillows.push(g)
      }
    }
    const feet = []
    for (const [r, a] of [[RO - 0.55, TH - 0.12], [RO - 0.55, -(TH - 0.12)], [RI + 0.55, TH - 0.05], [RI + 0.55, -(TH - 0.05)], [RO - 0.55, 0]]) {
      const [x, z] = sofaPt(r, a)
      feet.push(xf(cyl(0.13, 0.1, 0.26, 12), { p: [x, 0.13, z] }))
    }
    return { boucle: merge([base, seat, bolster]), boucleLight: merge(pillows), gold: merge(feet) }
  })

/* ---------------- Oval-back ceremony chair (client reference) ----------------
   Louis-style chair in limed oak: fluted tapered legs under carved rosette blocks,
   a moulded apron, a plump cream velvet seat and an oval medallion back upholstered
   in cream velvet with embroidery on both faces ('tree' or 'peacock').             */
const OVAL = { rx: 0.6, ry: 0.86, y: 3.05, z: -0.66 }
function ovalPanel(face) {
  const sh = new THREE.Shape()
  sh.absellipse(0, 0, OVAL.rx, OVAL.ry, 0, Math.PI * 2)
  const g = new THREE.ShapeGeometry(sh, 40)
  // slight cushion bulge and 0..1 UVs across the oval
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    const e = 1 - (x / OVAL.rx) ** 2 - (y / OVAL.ry) ** 2
    p.setZ(i, 0.07 * Math.sqrt(Math.max(0, e)))
    uv.setXY(i, face > 0 ? (x + OVAL.rx) / (2 * OVAL.rx) : (OVAL.rx - x) / (2 * OVAL.rx), (y + OVAL.ry) / (2 * OVAL.ry))
  }
  if (face < 0) g.rotateY(Math.PI)
  g.computeVertexNormals()
  return g.translate(0, OVAL.y, OVAL.z + face * 0.04)
}
export const ovalChairGeo = (kind = 'tree') =>
  once('ovalChair-' + kind, () => {
    const oak = []
    const leg = lathe([[0, 0], [0.06, 0], [0.085, 0.08], [0.065, 0.16], [0.07, 0.22], [0.1, 0.3], [0.115, 1.0], [0.13, 1.05], [0.13, 1.12], [0, 1.12]], 8)
    for (const x of [-0.66, 0.66]) for (const z of [0.6, -0.6]) {
      oak.push(leg.clone().translate(x, 0, z))
      oak.push(xf(box(0.27, 0.3, 0.27), { p: [x, 1.27, z] }))
      if (z > 0) oak.push(xf(new THREE.TorusGeometry(0.07, 0.025, 4, 10), { p: [x, 1.27, z + 0.14] }), xf(new THREE.SphereGeometry(0.04, 6, 4), { p: [x, 1.27, z + 0.14] }))
    }
    // moulded apron (two mouldings per side)
    for (const y of [1.2, 1.34]) {
      oak.push(xf(box(1.08, 0.1, 0.1), { p: [0, y, 0.62] }), xf(box(1.08, 0.1, 0.1), { p: [0, y, -0.62] }))
      oak.push(xf(box(0.1, 0.1, 1.0), { p: [-0.68, y, 0] }), xf(box(0.1, 0.1, 1.0), { p: [0.68, y, 0] }))
    }
    // back uprights curving into the oval frame
    for (const s of [-1, 1]) {
      oak.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.6, 1.4, -0.62), new THREE.Vector3(s * 0.56, 1.8, -0.66), new THREE.Vector3(s * 0.42, 2.2, OVAL.z), new THREE.Vector3(s * 0.3, OVAL.y - OVAL.ry + 0.05, OVAL.z)]), 8, 0.06, 5, false))
    }
    // oval frame with an inner bead
    const ring = (rx, ry, r) => {
      const pts = []
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2
        pts.push(new THREE.Vector3(Math.cos(a) * rx, OVAL.y + Math.sin(a) * ry, OVAL.z))
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 40, r, 5, true)
    }
    oak.push(ring(OVAL.rx + 0.08, OVAL.ry + 0.08, 0.075), ring(OVAL.rx + 0.01, OVAL.ry + 0.01, 0.025))
    // plump velvet seat with piping, and the back's velvet rim
    const seat = xf(rbox(1.52, 0.34, 1.42, 0.15, 2), { p: [0, 1.55, 0.02] })
    const pos = seat.attributes.position
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 1.6) pos.setY(i, pos.getY(i) + 0.06 * (1 - (pos.getX(i) / 0.76) ** 2) * (1 - (pos.getZ(i) / 0.71) ** 2))
    seat.computeVertexNormals()
    const piping = xf(box(1.56, 0.05, 1.46), { p: [0, 1.4, 0.02] })
    const rim = xf(new THREE.CylinderGeometry(1, 1, 0.08, 28, 1, true), { p: [0, OVAL.y, OVAL.z], r: [Math.PI / 2, 0, 0], s: [OVAL.rx, 1, OVAL.ry] })
    const key = kind === 'tree' ? 'embroideryTree' : 'embroideryPeacock'
    return { oak: merge(oak), velvetCream: merge([seat, piping, rim]), [key]: merge([ovalPanel(1), ovalPanel(-1)]) }
  })

/* ---------------- Fan-back dining chair (client reference) ----------------
   Polished gold frame with cabriole legs, a round hoop back holding a fanned
   sunburst, and a white leather seat.                                         */
const tube = (pts, r, seg = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), seg, r, 5, false)
export const RING_CHAIR = { hoopR: 0.78, hoopY: 2.92, hoopZ: -0.7 }
export const fanChairGeo = () =>
  once('fanChair', () => {
    const { hoopR, hoopY, hoopZ } = RING_CHAIR
    const gold = []
    for (const s of [-1, 1]) {
      // cabriole front legs and swept-back rear legs
      gold.push(tube([[s * 0.6, 1.42, 0.55], [s * 0.6, 1.0, 0.62], [s * 0.6, 0.5, 0.58], [s * 0.66, 0.04, 0.72]], 0.055))
      gold.push(tube([[s * 0.6, 1.42, -0.56], [s * 0.62, 0.8, -0.66], [s * 0.66, 0.04, -0.86]], 0.055))
      // uprights rising into the hoop
      gold.push(tube([[s * 0.6, 1.42, -0.58], [s * 0.64, 1.85, -0.64], [s * 0.74, 2.35, hoopZ], [s * hoopR, hoopY, hoopZ]], 0.05))
    }
    // seat frame
    gold.push(xf(rbox(1.42, 0.12, 1.32, 0.05), { p: [0, 1.44, 0] }))
    // hoop back
    gold.push(xf(new THREE.TorusGeometry(hoopR, 0.065, 6, 32), { p: [0, hoopY, hoopZ], s: [1, 1, 0.6] }))
    gold.push(xf(new THREE.TorusGeometry(hoopR - 0.11, 0.025, 4, 32), { p: [0, hoopY, hoopZ] }))
    // fanned sunburst blades from a pivot low in the hoop
    const py = hoopY - hoopR + 0.2
    for (let i = 0; i < 9; i++) {
      const a = -1.05 + (i * 2.1) / 8
      const len = 0.52 - Math.abs(a) * 0.08
      const blade = xf(new THREE.SphereGeometry(1, 6, 5), { s: [0.085, len, 0.03] })
      xf(blade, { r: [0, 0, a] })
      gold.push(xf(blade, { p: [-Math.sin(a) * (len + 0.04), py + Math.cos(a) * (len + 0.04), hoopZ] }))
    }
    gold.push(xf(new THREE.TorusGeometry(0.2, 0.03, 4, 12, Math.PI), { p: [0, py, hoopZ] }))
    gold.push(xf(new THREE.SphereGeometry(0.07, 6, 5), { p: [0, py, hoopZ] }))
    const leather = xf(rbox(1.34, 0.2, 1.24, 0.08), { p: [0, 1.59, 0.02] })
    return { gold: merge(gold), leather }
  })

/* ---------------- Small round side table ---------------- */
export const sideTableGeo = () =>
  once('sideTable', () => ({
    gold: merge([
      xf(cyl(0.8, 0.8, 0.08, 28), { p: [0, 2.15, 0] }),
      lathe([[0, 0], [0.55, 0], [0.55, 0.06], [0.2, 0.15], [0.08, 0.5], [0.12, 1.1], [0.06, 1.7], [0.18, 2.1], [0, 2.12]], 20),
    ]),
  }))

/* ---------------- Ring dining table (client reference) ----------------
   ≈ 9 ft white ring top with a 3.6 ft open centre (filled with flowers), polished
   gold rims and baluster legs; 12 place settings.                               */
export const RING_TABLE = { R: 4.5, r: 1.8, H: 2.5, seats: 12 }
export const ringTableGeo = () =>
  once('ringTable', () => {
    const { R, r, H, seats } = RING_TABLE
    const top = new THREE.RingGeometry(r, R, 64, 1)
    top.rotateX(-Math.PI / 2)
    top.translate(0, H, 0)
    const under = new THREE.RingGeometry(r, R, 64, 1)
    under.rotateX(Math.PI / 2)
    under.translate(0, H - 0.3, 0)
    // gold rims: outer band faces out, inner band faces into the hole
    const outer = lathe([[R, H - 0.3], [R + 0.05, H - 0.27], [R + 0.05, H - 0.02], [R, H + 0.01]], 64)
    const inner = lathe([[r, H + 0.01], [r - 0.05, H - 0.02], [r - 0.05, H - 0.27], [r, H - 0.3]], 48)
    const leg = [[0, 0], [0.15, 0], [0.17, 0.08], [0.1, 0.2], [0.08, 0.7], [0.2, 0.85], [0.23, 1.0], [0.2, 1.15], [0.1, 1.3], [0.08, 1.9], [0.15, 2.05], [0.15, 2.2], [0, 2.2]]
    const legs = []
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      legs.push(xf(lathe(leg, 16), { p: [Math.cos(a) * (R - 0.6), 0, Math.sin(a) * (R - 0.6)] }))
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      legs.push(xf(lathe(leg, 16), { p: [Math.cos(a) * (r + 0.4), 0, Math.sin(a) * (r + 0.4)] }))
    }
    const chargers = [], plates = [], glasses = []
    for (let i = 0; i < seats; i++) {
      const a = (i / seats) * Math.PI * 2
      const x = Math.cos(a) * (R - 0.75), z = Math.sin(a) * (R - 0.75)
      chargers.push(xf(cyl(0.5, 0.5, 0.03, 24), { p: [x, H + 0.02, z] }))
      plates.push(xf(cyl(0.38, 0.32, 0.05, 20), { p: [x, H + 0.06, z] }))
      const gx = Math.cos(a + 0.2) * (R - 1.55), gz = Math.sin(a + 0.2) * (R - 1.55)
      glasses.push(xf(lathe([[0, 0], [0.12, 0], [0.02, 0.05], [0.02, 0.32], [0.14, 0.42], [0.16, 0.62], [0.15, 0.7]], 10), { p: [gx, H, gz] }))
    }
    // gold urn in the open centre that holds the floral mound
    const urn = lathe([[0, 0], [0.7, 0], [0.62, 0.1], [0.3, 0.3], [0.25, 1.2], [0.9, 1.7], [1.1, 1.9], [0, 1.9]], 24)
    return { tableTop: merge([top, under]), gold: merge([outer, inner, ...legs, ...chargers, urn]), plate: merge(plates), glass: merge(glasses) }
  })

/* ---------------- Cane chair (cradle stage, client reference) ---------------- */
export const caneChairGeo = () =>
  once('caneChair', () => {
    const frame = []
    for (const s of [-1, 1]) {
      frame.push(xf(cyl(0.06, 0.05, 1.45, 8), { p: [s * 0.62, 0.72, 0.55], r: [0.05, 0, s * -0.03] }))
      frame.push(xf(cyl(0.06, 0.05, 1.45, 8), { p: [s * 0.62, 0.72, -0.5], r: [-0.08, 0, s * -0.03] }))
    }
    frame.push(xf(rbox(1.4, 0.14, 1.3, 0.05), { p: [0, 1.46, 0] }))
    // oval back frame
    const oval = []
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2
      oval.push(new THREE.Vector3(Math.cos(a) * 0.66, 2.55 + Math.sin(a) * 0.95, -0.6))
    }
    frame.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(oval, true), 60, 0.07, 8, true))
    for (const s of [-1, 1]) frame.push(xf(cyl(0.05, 0.05, 0.4, 8), { p: [s * 0.45, 1.6, -0.6] }))
    const ellipse = new THREE.Shape()
    ellipse.absellipse(0, 0, 0.62, 0.9, 0, Math.PI * 2)
    const panel = new THREE.ShapeGeometry(ellipse, 32)
    xf(panel, { p: [0, 2.55, -0.6] })
    const cushion = xf(rbox(1.3, 0.22, 1.2, 0.1), { p: [0, 1.62, 0.02] })
    return { caneFrame: merge(frame), caneWeave: panel, cushion }
  })

/** A straight rod (cylinder) between two points. */
function rod(a, b, r, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b)
  const d = B.clone().sub(A)
  const g = cyl(r, r, d.length(), seg)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
  const m = A.add(B).multiplyScalar(0.5)
  return g.translate(m.x, m.y, m.z)
}

/* ---------------- Square plate station (6 × 6 ft) ----------------
   Linen-dressed square table in the middle of the dining area holding stacks of
   plates around a raised floral centrepiece (no seating).                        */
export const squareTableGeo = () =>
  once('squareTable', () => {
    const W = 6
    const cloth = merge([
      xf(rbox(W, 0.1, W, 0.04), { p: [0, 2.5, 0] }),
      // pleated skirt: slightly flared box shell
      xf(new THREE.CylinderGeometry(W * 0.707, W * 0.74, 2.45, 4, 1, true).rotateY(Math.PI / 4), { p: [0, 1.25, 0] }),
    ])
    const plates = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const r = i % 2 ? 2.15 : 1.95 // corners sit a touch further out
      for (let k = 0; k < 12; k++) plates.push(xf(cyl(0.48, 0.42, 0.055, 20), { p: [Math.cos(a) * r, 2.585 + k * 0.06, Math.sin(a) * r] }))
    }
    const stand = lathe([[0, 0], [0.55, 0], [0.5, 0.08], [0.14, 0.25], [0.08, 1.2], [0.12, 1.9], [0.75, 2.05], [0.78, 2.12], [0, 2.12]], 20)
    xf(stand, { p: [0, 2.55, 0] })
    const trim = merge([-1, 1].flatMap((s) => [xf(box(W + 0.04, 0.06, 0.06), { p: [0, 2.47, s * (W / 2 + 0.01)] }), xf(box(0.06, 0.06, W + 0.04), { p: [s * (W / 2 + 0.01), 2.47, 0] })]))
    return { cloth, gold: merge([stand, trim]), plate: merge(plates) }
  })

/* ---------------- Standing cocktail tables (catalogue: 2 ft top × 3.5 ft high) ----------------
   "Gold Black": black glass top on gold rods that pinch through a mid collar onto a gold disc base.
   "Golden Pipes": white marble top on a hyperboloid of straight gold wire rods.                    */
export const cocktailBlackGeo = () =>
  once('cocktailBlack', () => {
    const H = 3.5, R = 1.0
    const gold = [
      xf(cyl(0.78, 0.82, 0.06, 32), { p: [0, 0.03, 0] }),
      xf(new THREE.TorusGeometry(0.2, 0.05, 8, 20), { p: [0, H * 0.48, 0], r: [Math.PI / 2, 0, 0] }),
      xf(cyl(0.21, 0.21, 0.22, 16), { p: [0, H * 0.48, 0] }),
      xf(new THREE.TorusGeometry(R, 0.035, 6, 40), { p: [0, H - 0.04, 0], r: [Math.PI / 2, 0, 0] }),
      xf(new THREE.TorusGeometry(0.62, 0.03, 6, 32), { p: [0, H - 0.1, 0], r: [Math.PI / 2, 0, 0] }),
    ]
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const lo = [Math.cos(a) * 0.6, 0.06, Math.sin(a) * 0.6]
      const mid = [Math.cos(a) * 0.19, H * 0.48, Math.sin(a) * 0.19]
      const hi = [Math.cos(a) * 0.62, H - 0.1, Math.sin(a) * 0.62]
      gold.push(rod(lo, mid, 0.03), rod(mid, hi, 0.03))
    }
    const top = xf(cyl(R, R, 0.06, 40), { p: [0, H - 0.03, 0] })
    return { gold: merge(gold), blackGloss: top }
  })
export const cocktailPipesGeo = () =>
  once('cocktailPipes', () => {
    const H = 3.5, R = 1.0, rr = 0.72, N = 16, twist = 2.3
    const gold = [
      xf(new THREE.TorusGeometry(rr, 0.04, 6, 36), { p: [0, 0.04, 0], r: [Math.PI / 2, 0, 0] }),
      xf(new THREE.TorusGeometry(rr, 0.035, 6, 36), { p: [0, H - 0.12, 0], r: [Math.PI / 2, 0, 0] }),
      xf(new THREE.TorusGeometry(R + 0.01, 0.03, 6, 40), { p: [0, H - 0.04, 0], r: [Math.PI / 2, 0, 0] }),
    ]
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2
      gold.push(rod([Math.cos(a) * rr, 0.04, Math.sin(a) * rr], [Math.cos(a + twist) * rr, H - 0.12, Math.sin(a + twist) * rr], 0.018, 5))
    }
    const top = xf(cyl(R, R, 0.08, 40), { p: [0, H - 0.04, 0] })
    return { gold: merge(gold), marble: top }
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
