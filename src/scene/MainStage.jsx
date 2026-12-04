import * as THREE from 'three'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { featherTexture, ledForestTexture } from '../three/textures'
import { candlePillarGeo, columnGeo } from '../three/assets'
import { box, cyl, merge, rbox, tubeAlong, xf } from '../three/util'
import { STAGE } from '../config/layout'
import { Asset, WarmLight } from './common'

/* Local frame: origin = centre of the back edge of the stage, +Z toward guests. */
const H = STAGE.height // 3 ft
const R = 50.9 // radius of the curved front (sagitta 5 ft over a 44 ft chord)
const CZ = 38.9 // circle centre in shape space (= -zLocal)
const A0 = Math.atan2(-7 - CZ, 22)
const A1 = Math.atan2(-7 - CZ, -22)
const RISE = 0.75
const TREAD = 1.2
const STEP_H = (i) => H - (i + 1) * RISE // 2.25, 1.5, 0.75

const toLocal = (r, a, y) => new THREE.Vector3(r * Math.cos(a), y, -(CZ + r * Math.sin(a)))
const arcPts = (r, y, a0 = A0, a1 = A1, n = 64) => {
  const pts = []
  for (let i = 0; i <= n; i++) pts.push(toLocal(r, a0 + ((a1 - a0) * i) / n, y))
  return pts
}

function extrudeUp(shape, depth) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 72 })
  g.rotateX(-Math.PI / 2)
  return g
}

function buildPlatform() {
  const s = new THREE.Shape()
  s.moveTo(-30, 0)
  s.lineTo(30, 0)
  s.lineTo(30, -7)
  s.lineTo(22, -7)
  s.absarc(0, CZ, R, A0, A1, true)
  s.lineTo(-30, -7)
  s.lineTo(-30, 0)
  const platform = extrudeUp(s, H)

  const steps = []
  for (let i = 0; i < 3; i++) {
    const rin = R + i * TREAD - 0.04
    const rout = R + (i + 1) * TREAD
    const ext = 0.022 * (i + 1)
    const st = new THREE.Shape()
    st.absarc(0, CZ, rout, A0 + ext, A1 - ext, true)
    st.absarc(0, CZ, rin, A1 - ext, A0 + ext, false)
    steps.push(extrudeUp(st, STEP_H(i)))
    for (const sx of [-1, 1]) {
      const g = new THREE.BoxGeometry(7.2, STEP_H(i) - 0.006, TREAD + 0.04)
      steps.push(xf(g, { p: [sx * 26.6, (STEP_H(i) - 0.006) / 2, 7 + i * TREAD + TREAD / 2 - 0.02] }))
    }
  }

  // LED strips under each nosing + gold nosing trims
  const leds = []
  const trims = []
  // platform front edge
  const pEdge = [new THREE.Vector3(-30, H - 0.14, 7.05), ...arcPts(R + 0.05, H - 0.14).reverse(), new THREE.Vector3(30, H - 0.14, 7.05)]
  leds.push(tubeAlong(sortX(pEdge), 0.06, 220, 5))
  trims.push(tubeAlong(sortX([new THREE.Vector3(-30, H, 7.02), ...arcPts(R + 0.02, H), new THREE.Vector3(30, H, 7.02)]), 0.07, 220, 6))
  for (let i = 0; i < 3; i++) {
    const r = R + (i + 1) * TREAD
    const y = STEP_H(i)
    const arc = arcPts(r + 0.05, y - 0.12, A0 + 0.022 * (i + 1), A1 - 0.022 * (i + 1))
    leds.push(tubeAlong(sortX(arc), 0.05, 160, 5))
    trims.push(tubeAlong(sortX(arcPts(r + 0.02, y, A0 + 0.022 * (i + 1), A1 - 0.022 * (i + 1))), 0.06, 160, 6))
    for (const sx of [-1, 1]) {
      const z = 7 + (i + 1) * TREAD + 0.04
      leds.push(tubeAlong([new THREE.Vector3(sx * 23, y - 0.12, z), new THREE.Vector3(sx * 30.2, y - 0.12, z)], 0.05, 2, 5))
    }
  }
  return { platform, steps: merge(steps), leds: merge(leds), trims: merge(trims) }
}
const sortX = (pts) => pts.slice().sort((a, b) => a.x - b.x)

function buildBackdrop() {
  const ivory = [
    xf(box(27.6, 19.5, 0.6), { p: [0, H + 9.75, 0.2] }),
    xf(box(16.4, 14.8, 0.6), { p: [-21.8, H + 7.4, 0.2] }),
    xf(box(16.4, 14.8, 0.6), { p: [21.8, H + 7.4, 0.2] }),
  ]
  const gold = [
    xf(rbox(28.4, 1.1, 1.3, 0.15), { p: [0, H + 19.0, 0.7] }),
    xf(rbox(29.2, 0.45, 1.6, 0.1), { p: [0, H + 19.7, 0.7] }),
    xf(rbox(0.9, 18.6, 1.1, 0.12), { p: [-13.6, H + 9.3, 0.7] }),
    xf(rbox(0.9, 18.6, 1.1, 0.12), { p: [13.6, H + 9.3, 0.7] }),
    xf(rbox(16.6, 0.7, 0.9, 0.1), { p: [-21.8, H + 14.5, 0.6] }),
    xf(rbox(16.6, 0.7, 0.9, 0.1), { p: [21.8, H + 14.5, 0.6] }),
    xf(rbox(60.6, 0.35, 0.8, 0.08), { p: [0, H + 0.2, 1.0] }),
  ]
  // LED screen bezels
  for (const sx of [-1, 1]) {
    const cx = sx * 21.8, cy = H + 7.6
    gold.push(xf(rbox(14.8, 0.45, 0.5, 0.08), { p: [cx, cy + 4.2, 0.95] }))
    gold.push(xf(rbox(14.8, 0.45, 0.5, 0.08), { p: [cx, cy - 4.2, 0.95] }))
    gold.push(xf(rbox(0.45, 8.8, 0.5, 0.08), { p: [cx - 7.2, cy, 0.95] }))
    gold.push(xf(rbox(0.45, 8.8, 0.5, 0.08), { p: [cx + 7.2, cy, 0.95] }))
  }
  // flute (Krishna's bansuri) with gold bands and a tassel
  const fluteRot = [0, 0, Math.PI / 2 - 0.13]
  const flute = xf(cyl(0.32, 0.32, 15, 24), { p: [0, H + 8.6, 1.9], r: fluteRot })
  const bands = []
  const dir = new THREE.Vector3(Math.cos(-0.13), Math.sin(-0.13), 0)
  for (const t of [-6.8, -6.2, -2.9, 3.4, 6.2, 6.8]) {
    const c = new THREE.Vector3(0, H + 8.6, 1.9).addScaledVector(dir, t)
    bands.push(xf(new THREE.TorusGeometry(0.33, 0.07, 8, 24), { p: c.toArray(), r: [0, Math.PI / 2, -0.13] }))
  }
  const holes = []
  for (const t of [-1.6, -0.6, 0.4, 1.4, 2.4, 4.6]) {
    const c = new THREE.Vector3(0, H + 8.6, 1.9).addScaledVector(dir, t).add(new THREE.Vector3(0, 0.05, 0.3))
    holes.push(xf(cyl(0.09, 0.09, 0.05, 10), { p: c.toArray(), r: [Math.PI / 2, 0, 0] }))
  }
  const left = new THREE.Vector3(0, H + 8.6, 1.9).addScaledVector(dir, -6.5)
  const tassel = [
    xf(cyl(0.03, 0.03, 1.8, 5), { p: [left.x, left.y - 0.9, left.z] }),
    xf(new THREE.SphereGeometry(0.22, 12, 8), { p: [left.x, left.y - 1.9, left.z] }),
    xf(new THREE.ConeGeometry(0.4, 1.4, 16, 1, true), { p: [left.x, left.y - 2.7, left.z] }),
  ]
  return {
    ivory: merge(ivory),
    gold: merge([...gold, ...bands, ...tassel]),
    flute: merge([flute]),
    holes: merge(holes),
  }
}

/** Curved colonnade wing (one side). s = -1 left, +1 right */
function wingPath(s) {
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 31.6, 0, 0.9), new THREE.Vector3(s * 40.5, 0, 0.6), new THREE.Vector3(s * 44, 0, 8))
  return c
}
/* Stage floor under each colonnade wing (client feedback): the main platform continues out to the
   wing so the colonnade stands on the stage. Outline (local x, z): from the platform's side edge,
   round the outside of the wing curve with a margin, then a straight front edge back to the
   platform's front corner (30, 7). */
const WING_MARGIN = 1.3
export function wingFloorOutline(s) {
  const c = wingPath(s)
  const pts = [new THREE.Vector2(s * 30, -0.4)]
  const n = 24
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const p = c.getPointAt(t), d = c.getTangentAt(t)
    // outward normal (away from the stage centre / guests)
    const nx = d.z * s, nz = -d.x * s
    pts.push(new THREE.Vector2(p.x + nx * WING_MARGIN, p.z + nz * WING_MARGIN))
  }
  const end = c.getPointAt(1), d = c.getTangentAt(1)
  const nx = d.z * s, nz = -d.x * s
  pts.push(new THREE.Vector2(end.x + nx * WING_MARGIN + d.x * 1.6, end.z + nz * WING_MARGIN + d.z * 1.6))
  pts.push(new THREE.Vector2(end.x - nx * 1.7 + d.x * 1.6, end.z - nz * 1.7 + d.z * 1.6))
  pts.push(new THREE.Vector2(s * 30, 7))
  return pts // (x, z)
}
function buildWingFloors() {
  const floors = [], leds = [], trims = []
  for (const s of [-1, 1]) {
    const o = wingFloorOutline(s)
    const shape = new THREE.Shape(o.map((v) => new THREE.Vector2(v.x, -v.y)))
    floors.push(extrudeUp(shape, H))
    // LED + gold nosing along the exposed edges (everything except the seam with the platform)
    const curve = o.slice(1, o.length - 3)
    const runs = [curve, ...[0, 1, 2].map((k) => [o[o.length - 4 + k], o[o.length - 3 + k]])]
    for (const run of runs) {
      const seg = run.length > 2 ? 100 : 2
      trims.push(tubeAlong(run.map((v) => new THREE.Vector3(v.x, H, v.y)), 0.07, seg, 6))
      leds.push(tubeAlong(run.map((v) => new THREE.Vector3(v.x, H - 0.14, v.y)), 0.06, seg, 5))
    }
  }
  return { floors, leds: merge(leds), trims: merge(trims) } // floors kept apart: merging drops the cap/side material groups
}

function buildWings() {
  const plinth = [], cornice = [], bars = [], columnsAt = [], candles = []
  const PL = 0.45 // low curved plinth on the stage floor
  for (const s of [-1, 1]) {
    const c = wingPath(s)
    const n = 18
    for (let i = 0; i < n; i++) {
      const a = c.getPointAt(i / n), b = c.getPointAt((i + 1) / n)
      const mid = a.clone().add(b).multiplyScalar(0.5)
      const len = a.distanceTo(b) + 0.06
      const ang = Math.atan2(b.z - a.z, b.x - a.x)
      plinth.push(xf(box(len, PL, 1.9), { p: [mid.x, H + PL / 2, mid.z], r: [0, -ang, 0] }))
      cornice.push(xf(box(len, 0.55, 1.4), { p: [mid.x, H + 9.4, mid.z], r: [0, -ang, 0] }))
      cornice.push(xf(box(len, 0.25, 1.7), { p: [mid.x, H + 9.75, mid.z], r: [0, -ang, 0] }))
    }
    const nb = 34
    for (let i = 1; i < nb; i++) {
      const p = c.getPointAt(i / nb)
      bars.push(xf(cyl(0.07, 0.07, 8.7, 6), { p: [p.x, H + 4.8, p.z] }))
    }
    for (const t of [0, 1]) {
      const p = c.getPointAt(t)
      columnsAt.push({ p: [p.x, H, p.z] })
      candles.push({ p: [p.x, H + 12.4, p.z] })
    }
  }
  return { ivory: merge(plinth), cream: merge(cornice), gold: merge(bars), columnsAt, candles }
}

export function stageFlora(F) {
  F.frame([0, 0, STAGE.z], 0, () => {
    // garland lining the back of the stage floor
    F.band([-29.5, H, 2.3], [29.5, H, 2.3], 4.2, 1.5, { size: [0.36, 0.52], height: 0.6 })
    // bouquets
    for (const sx of [-1, 1]) {
      F.dome([sx * 32.8, 0, 10.2], [2.4, 2.4, 2.2], 210, { size: [0.42, 0.62] })
      F.dome([sx * 23.2, STEP_H(1), 9.6], [1.7, 1.6, 1.7], 120, { size: [0.36, 0.52] })
      F.dome([sx * 13.6, H, 3.0], [1.5, 1.3, 1.2], 80)
      F.dome([sx * 29.3, H, 3.1], [1.5, 1.2, 1.3], 70)
      F.dome([sx * 47.2, 0, 11.6], [2.4, 2.4, 2.4], 200, { size: [0.42, 0.62] })
      F.dome([sx * 42.4, H, 8.9], [1.3, 1.4, 1.2], 70)
      F.dome([sx * 32.4, H, 2.9], [1.5, 1.5, 1.3], 80)
      // floral skirt along the front edge of the wing floor
      const o = wingFloorOutline(sx)
      const a = o[o.length - 2], b = o[o.length - 1]
      F.band([b.x + sx * 1.2, 0, b.y + 0.55], [a.x - sx * 0.6, 0, a.y + 0.55], 3.2, 1.0, { size: [0.34, 0.5], height: 0.7 })
      const c = wingPath(sx)
      const pts = []
      for (let i = 0; i <= 12; i++) {
        const p = c.getPointAt(i / 12)
        pts.push(new THREE.Vector3(p.x, H + 0.4, p.z + 0.4))
      }
      F.garland(pts, 140, 0.9, { up: 0.6 })
    }
    // floral crown along the top of the centre frame
    F.garland([new THREE.Vector3(-14, H + 20.2, 0.9), new THREE.Vector3(0, H + 20.5, 0.9), new THREE.Vector3(14, H + 20.2, 0.9)], 160, 0.8, { up: 0.5 })
  })
}

export function MainStage() {
  const p = useMemo(buildPlatform, [])
  const b = useMemo(buildBackdrop, [])
  const w = useMemo(buildWings, [])
  const wf = useMemo(buildWingFloors, [])
  const mats = useMemo(() => {
    const screen = G.screen
    screen.map = ledForestTexture()
    screen.needsUpdate = true
    const ft = featherTexture()
    const feather = new THREE.MeshStandardMaterial({
      map: ft, alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2, emissiveMap: ft, emissive: '#ffffff', emissiveIntensity: 0.22,
    })
    const flute = new THREE.MeshStandardMaterial({ color: '#d9b25a', metalness: 0.8, roughness: 0.3 })
    const holes = new THREE.MeshStandardMaterial({ color: '#3b1d0c', roughness: 0.8 })
    const strings = M.strings.clone()
    strings.map = M.strings.map.clone()
    strings.map.repeat.set(2.2, 1)
    strings.map.needsUpdate = true
    strings.emissiveMap = strings.map
    const slats = M.slats.clone()
    slats.map = M.slats.map.clone()
    slats.map.repeat.set(9, 1)
    slats.map.needsUpdate = true
    slats.emissiveMap = slats.map
    return { screen, feather, flute, holes, strings, slats }
  }, [])
  const candlesShort = [{ p: [-14.8, H, 3.6] }, { p: [14.8, H, 3.6] }]
  const candlesTall = [{ p: [-29.4, H, 1.6] }, { p: [29.4, H, 1.6] }]
  const wingFlames = useMemo(() => ({ gold: merge([xf(cyl(0.3, 0.3, 0.7, 14), { p: [0, 0.35, 0] })]), flame: xf(new THREE.SphereGeometry(0.2, 10, 8), { p: [0, 0.95, 0], s: [1, 2.1, 1] }) }), [])

  return (
    <group name="main-stage" position={[0, 0, STAGE.z]}>
      <mesh geometry={p.platform} material={[M.floor, M.ivory]} castShadow receiveShadow />
      <mesh geometry={p.steps} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={p.trims} material={M.gold} />
      <mesh geometry={p.leds} material={G.warm} />

      {/* backdrop */}
      <mesh geometry={b.ivory} material={M.ivory} castShadow receiveShadow />
      <mesh geometry={b.gold} material={M.gold} castShadow />
      <mesh position={[0, H + 9.3, 0.55]} material={mats.strings}>
        <planeGeometry args={[26.3, 18.4]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <mesh position={[sx * 21.8, H + 7.2, 0.52]} material={mats.slats}>
            <planeGeometry args={[16, 14]} />
          </mesh>
          <mesh position={[sx * 21.8, H + 7.6, 0.9]} material={mats.screen}>
            <planeGeometry args={[14, 8]} />
          </mesh>
        </group>
      ))}
      {/* Krishna motif: twin peacock feathers behind a golden flute */}
      <mesh position={[-2.1, H + 11.0, 1.15]} rotation-z={0.3} material={mats.feather} castShadow>
        <planeGeometry args={[3.8, 13]} />
      </mesh>
      <mesh position={[2.1, H + 11.0, 1.25]} rotation-z={-0.3} material={mats.feather} castShadow>
        <planeGeometry args={[3.8, 13]} />
      </mesh>
      <mesh geometry={b.flute} material={mats.flute} castShadow />
      <mesh geometry={b.holes} material={mats.holes} />

      <Asset geo={candlePillarGeo(5)} items={candlesShort} />
      <Asset geo={candlePillarGeo(12)} items={candlesTall} />

      {/* colonnade wings, standing on the stage floor */}
      {wf.floors.map((f, i) => (
        <mesh key={i} geometry={f} material={[M.floor, M.ivory]} castShadow receiveShadow />
      ))}
      <mesh geometry={wf.trims} material={M.gold} />
      <mesh geometry={wf.leds} material={G.warm} />
      <mesh geometry={w.ivory} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={w.cream} material={M.cream} castShadow />
      <mesh geometry={w.gold} material={M.gold} castShadow />
      <Asset geo={columnGeo(12, 0.6)} items={w.columnsAt} />
      <Asset geo={wingFlames} items={w.candles} />

      <WarmLight position={[0, 16, 18]} intensity={260} distance={70} />
      <WarmLight position={[-22, 10, 12]} intensity={110} distance={40} flicker={1} />
      <WarmLight position={[22, 10, 12]} intensity={110} distance={40} flicker={1} />
    </group>
  )
}
