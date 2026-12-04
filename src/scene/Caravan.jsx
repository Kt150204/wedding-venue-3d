import * as THREE from 'three'
import { useMemo } from 'react'
import { M } from '../three/materials'
import { lanternGeo, palmGeo } from '../three/assets'
import { box, cyl, merge, rbox, xf } from '../three/util'
import { CARAVAN, LAWN } from '../config/layout'
import { Asset, WarmLight } from './common'

/* Luxury vanity caravan parked on the paving just behind the main stage (outside the
   east hedge). Local frame: length along X, cab at +X, door side facing the lawn (+Z). */
const L = CARAVAN.length // 36
const Wd = CARAVAN.width // 8.5
const H = CARAVAN.height // 12 overall
const CLR = 1.7 // body clearance
const BH = H - CLR - 0.9 // body height (roof units above)
const DOOR_X = -5
const SIDE = Wd / 2

function buildCaravan() {
  const body = [xf(rbox(L, BH, Wd, 0.9, 3), { p: [0, CLR + BH / 2, 0] })]
  // roof AC units and a raised skylight
  const roof = [
    xf(rbox(3.2, 0.8, 2.6, 0.2), { p: [-9, CLR + BH + 0.4, 0] }),
    xf(rbox(3.2, 0.8, 2.6, 0.2), { p: [6, CLR + BH + 0.4, 0] }),
  ]
  const glass = []
  // windscreen and side windows (both sides)
  glass.push(xf(box(0.12, 3.4, Wd - 1.2), { p: [L / 2 + 0.01, CLR + BH * 0.66, 0], r: [0, 0, 0.12] }))
  for (const s of [-1, 1]) {
    for (const x of s > 0 ? [-14, -9.5, 2, 7.5, 13.5] : [-14, -8, -2, 4, 10, 14]) {
      if (s > 0 && Math.abs(x - DOOR_X) < 2.5) continue
      glass.push(xf(rbox(x > 12 ? 3 : 3.8, 2.3, 0.14, 0.12), { p: [x, CLR + BH * 0.66, s * (SIDE + 0.01)] }))
    }
  }
  // door with frosted panel
  const door = xf(rbox(3.0, BH - 1.6, 0.16, 0.1), { p: [DOOR_X, CLR + (BH - 1.6) / 2 + 0.3, SIDE + 0.02] })
  glass.push(xf(rbox(1.4, 2.2, 0.08, 0.08), { p: [DOOR_X, CLR + BH * 0.62, SIDE + 0.12] }))
  // champagne-gold sweep lines and handle
  const gold = []
  for (const s of [-1, 1]) {
    gold.push(xf(box(L - 1.6, 0.22, 0.06), { p: [0, CLR + 1.3, s * (SIDE + 0.02)] }))
    gold.push(xf(box(L - 1.6, 0.1, 0.06), { p: [0, CLR + 1.7, s * (SIDE + 0.02)] }))
    gold.push(xf(box(L - 2.4, 0.08, 0.06), { p: [0, CLR + BH - 0.9, s * (SIDE + 0.02)] }))
  }
  gold.push(xf(cyl(0.05, 0.05, 1.6, 8), { p: [DOOR_X + 1.1, CLR + 3.2, SIDE + 0.2] }))
  // fold-out steps with a gold rail
  const steps = []
  for (let i = 0; i < 3; i++) steps.push(xf(box(3.2, 0.12, 1.1), { p: [DOOR_X, CLR - 0.5 - i * 0.55, SIDE + 0.6 + i * 1.0] }))
  for (const s of [-1, 1]) gold.push(xf(cyl(0.05, 0.05, 3.6, 8), { p: [DOOR_X + s * 1.7, CLR + 0.2, SIDE + 1.6], r: [0.75, 0, 0] }))
  // wheels: tandem rear axle and front axle
  const tyres = [], hubs = []
  for (const x of [-10.5, -6.8, 12.6]) for (const s of [-1, 1]) {
    tyres.push(xf(cyl(1.35, 1.35, 1.0, 24), { p: [x, 1.35, s * (SIDE - 0.65)], r: [Math.PI / 2, 0, 0] }))
    hubs.push(xf(cyl(0.65, 0.65, 0.06, 20), { p: [x, 1.35, s * (SIDE - 0.13)], r: [Math.PI / 2, 0, 0] }))
  }
  const skirt = xf(box(L - 2, 0.9, Wd - 0.6), { p: [0, CLR - 0.2, 0] })
  // retractable awning over the door
  const awning = xf(box(13, 0.12, 5.2), { p: [DOOR_X + 1, CLR + BH - 0.2, SIDE + 2.6], r: [-0.12, 0, 0] })
  const awningPoles = [-1, 1].map((s) => xf(cyl(0.06, 0.06, CLR + BH - 1.0, 8), { p: [DOOR_X + 1 + s * 6.2, (CLR + BH - 1.0) / 2, SIDE + 5.0] }))
  return {
    caravan: merge([...body, ...roof, door]),
    contextGlass: merge(glass),
    gold: merge(gold),
    silver: merge([...hubs, ...awningPoles]),
    tyre: merge([...tyres, skirt]),
    goldDark: merge(steps),
    canopy: awning,
  }
}

export function Caravan() {
  const geo = useMemo(buildCaravan, [])
  // carpet from the caravan steps toward the back of the stage (stops at the hedge)
  const carpet = useMemo(() => {
    const z0 = CARAVAN.z + SIDE + 3.6, z1 = LAWN.zE - 1.2
    const len = z1 - z0
    const g = new THREE.PlaneGeometry(4, len)
    g.rotateX(-Math.PI / 2)
    g.translate(CARAVAN.x + DOOR_X, 0.03, (z0 + z1) / 2)
    const m = M.runner.clone()
    m.map = M.runner.map.clone()
    m.map.repeat.set(1, len / 4)
    m.map.needsUpdate = true
    return [g, m]
  }, [])
  const palms = useMemo(() => [-1, 1].map((s) => ({ p: [CARAVAN.x + DOOR_X + s * 3.6, 0, CARAVAN.z + SIDE + 4.2], s: 0.75 })), [])
  const lanterns = useMemo(() => [-1, 1].map((s) => ({ p: [CARAVAN.x + DOOR_X + s * 2.6, 0, LAWN.zE - 2.4] })), [])
  return (
    <group name="caravan">
      <group position={[CARAVAN.x, 0, CARAVAN.z]} rotation-y={CARAVAN.rotY}>
        <Asset geo={geo} items={[{ p: [0, 0, 0] }]} />
      </group>
      <mesh geometry={carpet[0]} material={carpet[1]} receiveShadow />
      <Asset geo={palmGeo()} items={palms} mats={{ pot: M.pot }} />
      <Asset geo={lanternGeo(1.6)} items={lanterns} />
      <WarmLight position={[CARAVAN.x + DOOR_X, 9, CARAVAN.z + SIDE + 4]} intensity={40} distance={18} />
    </group>
  )
}
