import * as THREE from 'three'
import { useMemo } from 'react'
import { M } from '../three/materials'
import { caneChairGeo } from '../three/assets'
import { bendZ, box, cyl, merge, rng, safeNormals, xf } from '../three/util'
import { CRADLE } from '../config/layout'
import { Asset, WarmLight } from './common'
import { buildSilverCradle } from './SilverCradle'

/* Cradle stage — client reference: a mint painted stage printed with pink lotuses, a
   Pichwai-style painted jungle backdrop, two green poles crowned with hoops of hanging
   jasmine, greenery and amaranth strings (and a rail of strings between them), the
   embossed silver cradle (palna) front and centre, four cane chairs behind it, gold vases of tall grass and flower beds along the foot of the backdrop.
   Local frame: origin at the platform centre on the ground; front (+Z) faces the main stage. */
const W = CRADLE.width // 24 (local X)
const D = CRADLE.depth // 20 (local Z)
const HP = CRADLE.height // 2.25
const RISE = 0.75
const TREAD = 1.2
const BW = 23 // backdrop width
const BH = 12.5 // backdrop height above the platform
const BZ = -D / 2 + 1.2 // backdrop centre line
const BEND = 1.2 / (BW / 2) ** 2 // ends curve 1.2 ft toward the guests
const POLE_X = 9.6
const POLE_Z = -5.4
const POLE_H = 15.5
const HOOP_R = 1.7
const RAIL_Y = HP + 12.8
const CHAIRS = [-3.3, -1.1, 1.1, 3.3].map((x) => ({ p: [x, HP, -3.0] }))
const VASES = [-6.4, 6.4].map((x) => [x, 3.0])
const PALNA = { z: 2.6, scale: 0.85 } // ≈ 6 ft wide, 7 ft to the crest

/** A flat strip with its U in feet (printed border runs). */
function strip(len, h) {
  const g = new THREE.PlaneGeometry(len, h)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len)
  return g
}

function buildPlatform() {
  const paint = [xf(box(W, HP, D), { p: [0, HP / 2, 0] })]
  const border = [
    xf(strip(W, RISE), { p: [0, HP - RISE / 2, D / 2 + 0.01] }),
    xf(strip(D, RISE), { p: [-W / 2 - 0.01, HP - RISE / 2, 0], r: [0, -Math.PI / 2, 0] }),
    xf(strip(D, RISE), { p: [W / 2 + 0.01, HP - RISE / 2, 0], r: [0, Math.PI / 2, 0] }),
  ]
  for (let i = 0; i < 3; i++) {
    const h = HP - (i + 1) * RISE
    if (h <= 0.01) continue
    paint.push(xf(box(W, h, TREAD), { p: [0, h / 2, D / 2 + i * TREAD + TREAD / 2] }))
    paint.push(xf(box(TREAD, h, D + i * TREAD * 2), { p: [-W / 2 - i * TREAD - TREAD / 2, h / 2, i * TREAD] }))
    const lo = Math.max(0, h - RISE)
    border.push(xf(strip(W, h - lo), { p: [0, (h + lo) / 2, D / 2 + (i + 1) * TREAD + 0.01] }))
    border.push(xf(strip(D + i * TREAD * 2, h - lo), { p: [-W / 2 - (i + 1) * TREAD - 0.01, (h + lo) / 2, i * TREAD], r: [0, -Math.PI / 2, 0] }))
  }
  // printed floor, UVs in feet
  const floor = new THREE.PlaneGeometry(W - 0.1, D - 0.1)
  floor.rotateX(-Math.PI / 2)
  const uv = floor.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W, uv.getY(i) * D)
  floor.translate(0, HP + 0.015, 0)
  return { paint: merge(paint), border: merge(border), floor }
}

function buildBackdrop() {
  const front = bendZ(new THREE.PlaneGeometry(BW, BH, 48, 1), BEND)
  front.translate(0, HP + BH / 2, BZ)
  const back = new THREE.PlaneGeometry(BW, BH, 48, 1)
  back.rotateY(Math.PI)
  bendZ(back, BEND)
  back.translate(0, HP + BH / 2, BZ - 0.08)
  // slim mint edge posts and a top cap
  const ends = [-1, 1].map((s) => xf(box(0.3, BH + 0.2, 0.4), { p: [s * BW / 2, HP + BH / 2, BZ + BEND * (BW / 2) ** 2 - 0.04] }))
  return { pichwai: front, back: merge([back, ...ends]) }
}

function buildPoles() {
  const pole = []
  for (const s of [-1, 1]) {
    const x = s * POLE_X
    pole.push(xf(cyl(0.16, 0.2, POLE_H, 12), { p: [x, HP + POLE_H / 2, POLE_Z] }))
    pole.push(xf(new THREE.TorusGeometry(HOOP_R, 0.07, 8, 40), { p: [x, HP + POLE_H - 0.3, POLE_Z], r: [Math.PI / 2, 0, 0] }))
    pole.push(xf(new THREE.TorusGeometry(HOOP_R * 0.6, 0.05, 8, 32), { p: [x, HP + POLE_H - 1.1, POLE_Z], r: [Math.PI / 2, 0, 0] }))
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4
      pole.push(xf(cyl(0.035, 0.035, HOOP_R, 5), { p: [x + Math.cos(a) * HOOP_R / 2, HP + POLE_H - 0.3, POLE_Z + Math.sin(a) * HOOP_R / 2], r: [0, -a, Math.PI / 2] }))
    }
  }
  pole.push(xf(cyl(0.09, 0.09, POLE_X * 2, 10), { p: [0, RAIL_Y, POLE_Z], r: [0, 0, Math.PI / 2] }))
  // printed planter boxes around the pole bases
  const planters = [-1, 1].map((s) => xf(box(3.0, 2.2, 3.0), { p: [s * POLE_X, HP + 1.1, POLE_Z] }))
  return { poleGreen: merge(pole), planters: merge(planters) }
}

/** Gold vases with tall, arching grass blades. */
function buildVases() {
  const r = rng(77)
  const vase = new THREE.LatheGeometry(
    [[0, 0], [0.42, 0], [0.5, 0.15], [0.62, 0.6], [0.55, 1.1], [0.32, 1.45], [0.4, 1.65], [0.36, 1.7]].map(([x, y]) => new THREE.Vector2(x, y)),
    24,
  )
  const gold = [], pos = []
  for (const [vx, vz] of VASES) {
    gold.push(xf(vase.clone(), { p: [vx, HP, vz] }))
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2
      const lean = 0.15 + r() * 0.5
      const h = 3.6 + r() * 3.2
      const w = 0.05 + r() * 0.04
      const bx = vx + Math.cos(a) * 0.15, bz = vz + Math.sin(a) * 0.15, by = HP + 1.6
      const dx = Math.cos(a), dz = Math.sin(a)
      const px = -dz, pz = dx // blade width direction
      const P = (t, half) => [bx + dx * lean * h * t * t + px * half, by + h * t, bz + dz * lean * h * t * t + pz * half]
      const pts = [P(0, -w), P(0, w), P(0.5, -w * 0.8), P(0.5, w * 0.8), P(1, 0)]
      pos.push(...pts[0], ...pts[1], ...pts[2], ...pts[1], ...pts[3], ...pts[2], ...pts[2], ...pts[3], ...pts[4])
    }
  }
  const grass = new THREE.BufferGeometry()
  grass.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  safeNormals(grass)
  return { gold: merge(gold), grass }
}

export function cradleFlora(F) {
  const r = rng(91)
  const pickPal = () => {
    const v = r()
    return v < 0.5 ? 'jasmine' : v < 0.72 ? 'greens' : v < 0.88 ? 'amaranth' : 'pampas'
  }
  F.frame([CRADLE.x, 0, CRADLE.z], CRADLE.rotY, () => {
    for (const s of [-1, 1]) {
      const x = s * POLE_X
      // hanging strings from both hoops
      for (const [rad, y, n, l0] of [[HOOP_R, HP + POLE_H - 0.35, 34, 4.5], [HOOP_R * 0.6, HP + POLE_H - 1.15, 18, 3]]) {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + r() * 0.1
          const pal = pickPal()
          F.strand([x + Math.cos(a) * rad, y, POLE_Z + Math.sin(a) * rad], l0 + r() * 4.5, {
            pal, size: pal === 'amaranth' ? 0.26 : 0.21, spacing: pal === 'greens' ? 0.22 : 0.26,
          })
        }
      }
      // greenery and pampas crowning the hoop, a vine down the top of the pole
      F.garland(Array.from({ length: 25 }, (_, i) => new THREE.Vector3(x + Math.cos((i / 24) * Math.PI * 2) * HOOP_R, HP + POLE_H - 0.25, POLE_Z + Math.sin((i / 24) * Math.PI * 2) * HOOP_R)), 160, 0.3, { pal: 'greens', size: [0.22, 0.32], leaves: 1.0, up: 0.6 })
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        F.dome([x + Math.cos(a) * HOOP_R, HP + POLE_H - 0.2, POLE_Z + Math.sin(a) * HOOP_R], [0.35, 0.6, 0.35], 18, { pal: 'pampas', size: [0.2, 0.3], leaves: 0 })
      }
      F.garland([new THREE.Vector3(x, HP + POLE_H - 0.5, POLE_Z), new THREE.Vector3(x + 0.1, HP + POLE_H - 4.5, POLE_Z), new THREE.Vector3(x, HP + 3, POLE_Z)], 80, 0.25, { pal: 'greens', size: [0.2, 0.28], leaves: 1.2, up: 0 })
      // planter box bedding
      F.dome([x, HP + 2.2, POLE_Z], [1.6, 1.0, 1.6], 70, { pal: 'garden', size: [0.26, 0.38], leaves: 1.4 })
    }
    // rail of strings between the poles, in front of the backdrop
    const n = 40
    for (let i = 0; i < n; i++) {
      const x = -POLE_X + 1.9 + (i * (POLE_X * 2 - 3.8)) / (n - 1)
      const pal = pickPal()
      F.strand([x, RAIL_Y - 0.1, POLE_Z + (r() - 0.5) * 0.4], 2 + r() * 5 * (0.4 + 0.6 * Math.cos((x / POLE_X) * 1.2) ** 2), { pal, size: pal === 'amaranth' ? 0.25 : 0.2 })
    }
    F.garland([new THREE.Vector3(-POLE_X, RAIL_Y + 0.1, POLE_Z), new THREE.Vector3(POLE_X, RAIL_Y + 0.1, POLE_Z)], 260, 0.4, { pal: 'greens', size: [0.24, 0.34], leaves: 1.2, up: 0.2 })
    // flower beds along the foot of the backdrop and round the vases
    F.band([-BW / 2 + 1.2, HP, BZ + 1.6], [BW / 2 - 1.2, HP, BZ + 1.6], 9, 2.2, { pal: 'garden', size: [0.26, 0.4], leaves: 1.3, height: 0.9 })
    for (const x of [-7.5, -4.5, 4.5, 7.5]) F.dome([x, HP, BZ + 2.2], [1.3, 1.5, 1.0], 60, { pal: 'garden', size: [0.26, 0.38], leaves: 1.5 })
    for (const [vx, vz] of VASES) {
      F.dome([vx, HP + 1.55, vz], [0.45, 0.25, 0.45], 16, { pal: 'blush', size: [0.2, 0.28], leaves: 1 })
      F.dome([vx, HP, vz], [1.3, 0.7, 1.1], 40, { pal: 'garden', size: [0.24, 0.34], leaves: 1.4 })
    }
    // front corners and the steps
    F.dome([-W / 2 + 1.3, HP, D / 2 - 1.3], [1.6, 1.3, 1.4], 80, { pal: 'garden', leaves: 1.2 })
    F.dome([W / 2 - 1.3, HP, D / 2 - 1.3], [1.6, 1.3, 1.4], 80, { pal: 'garden', leaves: 1.2 })
    F.dome([W / 2 + 0.5, 0, D / 2 + 2.6], [1.8, 1.4, 1.8], 100, { pal: 'garden', leaves: 1.2 })
    F.dome([-W / 2 - 2.6, 0, D / 2 + 2.6], [1.8, 1.4, 1.8], 100, { pal: 'garden', leaves: 1.2 })
  })
}

export function CradleStage() {
  const plat = useMemo(buildPlatform, [])
  const back = useMemo(buildBackdrop, [])
  const poles = useMemo(buildPoles, [])
  const vases = useMemo(buildVases, [])
  const palna = useMemo(buildSilverCradle, [])
  const planterMat = useMemo(() => {
    const m = M.lotusBorder.clone()
    m.map = M.lotusBorder.map.clone()
    m.map.repeat.set(0.4, 1)
    m.map.needsUpdate = true
    return m
  }, [])
  return (
    <group name="cradle-stage" position={[CRADLE.x, 0, CRADLE.z]} rotation-y={CRADLE.rotY}>
      <mesh geometry={plat.paint} material={M.mintPaint} castShadow receiveShadow />
      <mesh geometry={plat.border} material={M.lotusBorder} />
      <mesh geometry={plat.floor} material={M.lotusFloor} receiveShadow />
      <mesh geometry={back.pichwai} material={M.pichwai} castShadow receiveShadow />
      <mesh geometry={back.back} material={M.mintPaint} castShadow />
      <mesh geometry={poles.poleGreen} material={M.poleGreen} castShadow />
      <mesh geometry={poles.planters} material={planterMat} castShadow receiveShadow />
      <mesh geometry={vases.gold} material={M.gold} castShadow />
      <mesh geometry={vases.grass} material={M.grass} castShadow />
      <Asset geo={caneChairGeo()} items={CHAIRS} />
      <group name="silver-cradle" position={[0, HP, PALNA.z]} scale={PALNA.scale}>
        <mesh geometry={palna.silverCarved} material={M.silverCarved} castShadow receiveShadow />
        <mesh geometry={palna.lavenderQuilt} material={M.lavenderQuilt} receiveShadow />
        <mesh geometry={palna.silver} material={M.silver} castShadow />
      </group>
      <WarmLight position={[0, HP + 9, 6]} intensity={110} distance={36} />
      <WarmLight position={[0, HP + 1.5, BZ + 3]} intensity={45} distance={16} />
    </group>
  )
}
