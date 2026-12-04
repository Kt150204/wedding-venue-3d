import * as THREE from 'three'
import { merge, xf } from '../three/util'

/* Silver cradle (palna), client reference design: two carved pillar stands on plinth bases with
   scroll brackets, joined by a scalloped arch with a leaf crest; the cradle box hangs from hooks
   on swivels and V chains. Every surface is embossed silver (floral repoussé), the box has rosette
   panels, corner posts with finials, turned feet, and is lined in quilted lavender velvet.
   Local frame: origin on the floor at the centre, long axis X, front (+Z) toward the guests.
   Built in feet, ≈ 7.1 ft wide and 8.3 ft to the crest (scale it with the group).            */
const SX = 2.95 // stand centre line (±X)
const Y0 = 5.85 // arch springing height
const BOX = { L: 3.3, W: 1.8, H: 1.1, y: 1.95 } // hanging cradle box (bottom at y)

/** Box with UVs in feet, so the embossed pattern keeps its scale on every face. */
function boxFt(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d)
  const uv = g.attributes.uv
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k
    uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1])
  }
  return g
}
const at = (g, x, y, z) => g.translate(x, y, z)
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)
/** Turned finial knob: neck, ball and a small point. */
const finial = (r) => lathe([[0, 0], [r * 0.55, 0], [r * 0.45, r * 0.4], [r, r * 1.1], [r * 0.95, r * 1.6], [r * 0.4, r * 2.1], [r * 0.15, r * 2.5], [0, r * 2.6]])
/** Turned foot (upside-down knob). */
const foot = (r) => lathe([[0, 0], [r * 0.4, 0], [r, r * 0.5], [r * 0.9, r * 1.1], [r * 0.5, r * 1.5], [r * 0.55, r * 1.8], [0, r * 1.8]])

/** Extrude a 2D shape (x across, y up) by depth, centred on z = 0. */
function slab(shape, depth, curve = 16) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: curve })
  return g.translate(0, 0, -depth / 2)
}

/** Centre line of the scalloped arch: three lobes a side rising to a pointed crown. */
const archY = (x) => {
  const t = 1 - Math.min(1, Math.abs(x) / SX)
  return Y0 + 1.5 * (1 - (1 - t) ** 2) + 0.22 * Math.abs(Math.sin(3 * Math.PI * t))
}
function archBand() {
  const n = 120, half = 0.21
  const top = [], bot = []
  for (let i = 0; i <= n; i++) {
    const x = -SX + (2 * SX * i) / n
    const dx = 0.01, dy = archY(x + dx) - archY(x - dx)
    const l = Math.hypot(2 * dx, dy)
    const nx = -dy / l, ny = (2 * dx) / l
    top.push(new THREE.Vector2(x + nx * half, archY(x) + ny * half))
    bot.push(new THREE.Vector2(x - nx * half, archY(x) - ny * half))
  }
  const s = new THREE.Shape([...top, ...bot.reverse()])
  return slab(s, 0.22)
}
function crest() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.42, 0.1, 0.5, 0.48, 0.22, 0.62)
  s.bezierCurveTo(0.42, 0.5, 0.3, 0.3, 0.12, 0.42)
  s.bezierCurveTo(0.22, 0.7, 0.12, 0.88, 0, 1.0)
  s.bezierCurveTo(-0.12, 0.88, -0.22, 0.7, -0.12, 0.42)
  s.bezierCurveTo(-0.3, 0.3, -0.42, 0.5, -0.22, 0.62)
  s.bezierCurveTo(-0.5, 0.48, -0.42, 0.1, 0, 0)
  return at(slab(s, 0.18), 0, archY(0) + 0.12, 0)
}
/** S-scroll console (bracket) against a pillar: u runs outward from the pillar face, v up. */
function bracketShape() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.lineTo(0, 1.15)
  s.bezierCurveTo(0.36, 1.2, 0.56, 0.95, 0.42, 0.72)
  s.bezierCurveTo(0.3, 0.55, 0.5, 0.3, 0.64, 0.2)
  s.quadraticCurveTo(0.7, 0, 0.5, 0)
  s.lineTo(0, 0)
  return s
}

export function buildSilverCradle() {
  const silver = [], quilt = [], chain = []
  const bShape = bracketShape()
  for (const sx of [-1, 1]) {
    const x = sx * SX
    // stepped plinth base, long front to back
    silver.push(at(boxFt(1.25, 0.14, 2.6), x, 0.07, 0))
    silver.push(at(boxFt(1.1, 0.5, 2.4), x, 0.39, 0))
    silver.push(at(boxFt(1.2, 0.12, 2.5), x, 0.7, 0))
    // pillar: carved pedestal, tall shaft, capital with bolster rolls, top post and finial
    silver.push(at(boxFt(0.82, 1.05, 0.95), x, 0.76 + 0.525, 0))
    silver.push(at(boxFt(0.64, 3.6, 0.7), x, 1.81 + 1.8, 0))
    silver.push(at(boxFt(0.78, 0.18, 0.84), x, 5.5, 0))
    silver.push(at(boxFt(0.96, 0.26, 0.9), x, 5.72, 0))
    silver.push(xf(new THREE.CylinderGeometry(0.16, 0.16, 1.0, 16), { p: [x + sx * 0.1, 5.72, 0], r: [Math.PI / 2, 0, 0] }))
    silver.push(at(boxFt(0.5, 0.55, 0.5), x, 6.12, 0))
    silver.push(at(finial(0.2), x, 6.4, 0))
    // scroll brackets in front of and behind the pedestal, with volutes
    for (const sz of [-1, 1]) {
      const g = slab(bShape, 0.34)
      g.rotateY(-sz * Math.PI / 2)
      silver.push(at(g, x, 0.76, sz * 0.475))
      for (const [u, v, r] of [[0.33, 1.0, 0.13], [0.56, 0.18, 0.1]]) {
        silver.push(xf(new THREE.TorusGeometry(r, 0.045, 6, 18), { p: [x, 0.76 + v, sz * (0.475 + u)], r: [0, Math.PI / 2, 0] }))
      }
    }
    // hook and swivel under the arch, then V chains to the box corners
    const hx = sx * 2.15, hy = archY(hx) - 0.24
    chain.push(xf(new THREE.TorusGeometry(0.09, 0.025, 6, 16), { p: [hx, hy, 0] }))
    chain.push(xf(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 8), { p: [hx, hy - 0.26, 0] }))
    chain.push(xf(new THREE.TorusGeometry(0.06, 0.02, 6, 12), { p: [hx, hy - 0.46, 0], r: [0, Math.PI / 2, 0] }))
    const j = new THREE.Vector3(hx, hy - 0.5, 0)
    for (const sz of [-1, 1]) {
      const c = new THREE.Vector3(sx * (BOX.L / 2 - 0.12), BOX.y + BOX.H + 0.05, sz * (BOX.W / 2 - 0.1))
      const d = c.clone().sub(j)
      const rod = new THREE.CylinderGeometry(0.022, 0.022, d.length(), 6)
      rod.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))
      chain.push(at(rod, (j.x + c.x) / 2, (j.y + c.y) / 2, (j.z + c.z) / 2))
    }
  }
  // the arch and its crest
  silver.push(archBand(), crest())
  // hanging box: walls, base, mouldings, corner posts with finials and turned feet
  const { L, W, H, y } = BOX, t = 0.12
  silver.push(at(boxFt(L, H, t), 0, y + H / 2, W / 2 - t / 2), at(boxFt(L, H, t), 0, y + H / 2, -W / 2 + t / 2))
  silver.push(at(boxFt(t, H, W - 2 * t), L / 2 - t / 2, y + H / 2, 0), at(boxFt(t, H, W - 2 * t), -L / 2 + t / 2, y + H / 2, 0))
  silver.push(at(boxFt(L, 0.14, W), 0, y + 0.07, 0))
  for (const yy of [y + H + 0.05, y + 0.08]) {
    silver.push(at(boxFt(L + 0.12, 0.1, 0.16), 0, yy, W / 2), at(boxFt(L + 0.12, 0.1, 0.16), 0, yy, -W / 2))
    silver.push(at(boxFt(0.16, 0.1, W + 0.12), L / 2, yy, 0), at(boxFt(0.16, 0.1, W + 0.12), -L / 2, yy, 0))
  }
  for (const cx of [-L / 2, L / 2]) for (const cz of [-W / 2, W / 2]) {
    silver.push(at(boxFt(0.2, H + 0.3, 0.2), cx, y + H / 2 + 0.05, cz))
    silver.push(at(finial(0.11), cx, y + H + 0.2, cz))
    silver.push(xf(foot(0.13), { p: [cx, y - 0.05, cz], r: [Math.PI, 0, 0] }))
  }
  // quilted lavender lining (inner faces) and a soft mattress
  const panel = (w, h) => {
    const g = new THREE.PlaneGeometry(w, h)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h)
    return g
  }
  const li = y + 0.14 + (H - 0.14) / 2, lh = H - 0.14
  quilt.push(xf(panel(L - 2 * t, lh), { p: [0, li, W / 2 - t - 0.005], r: [0, Math.PI, 0] }))
  quilt.push(xf(panel(L - 2 * t, lh), { p: [0, li, -W / 2 + t + 0.005] }))
  quilt.push(xf(panel(W - 2 * t, lh), { p: [L / 2 - t - 0.005, li, 0], r: [0, -Math.PI / 2, 0] }))
  quilt.push(xf(panel(W - 2 * t, lh), { p: [-L / 2 + t + 0.005, li, 0], r: [0, Math.PI / 2, 0] }))
  quilt.push(at(boxFt(L - 2 * t - 0.02, 0.28, W - 2 * t - 0.02), 0, y + 0.14 + 0.14, 0))
  return { silverCarved: merge(silver), lavenderQuilt: merge(quilt), silver: merge(chain) }
}
