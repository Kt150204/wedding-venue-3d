import * as THREE from 'three'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { chafingGeo, chiavariGeo, diningTableGeo, lanternGeo, palmGeo } from '../three/assets'
import { box, cyl, merge, rbox, xf } from '../three/util'
import { COUNTER, DINING } from '../config/layout'
import { Asset, WarmLight } from './common'

/* ======================= Dining ======================= */
function diningChairItems() {
  const items = []
  for (const t of DINING) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      const r = 4.15
      // chair front (+Z) must face the table centre
      items.push({ p: [t.x + Math.cos(a) * r, 0, t.z + Math.sin(a) * r], ry: -Math.PI / 2 - a })
    }
  }
  return items
}

export function diningFlora(F) {
  for (const t of DINING) {
    F.dome([t.x, 4.62, t.z], [0.95, 0.85, 0.95], 95, { size: [0.26, 0.38], leaves: 0.45 })
    F.garland(
      Array.from({ length: 13 }, (_, i) => new THREE.Vector3(t.x + Math.cos((i / 12) * Math.PI * 2) * 0.85, 4.6, t.z + Math.sin((i / 12) * Math.PI * 2) * 0.85)),
      40, 0.25, { up: -0.6, pal: 'blush', size: [0.2, 0.28], leaves: 0.6 },
    )
  }
}

export function Dining() {
  const tables = useMemo(() => DINING.map((t) => ({ p: [t.x, 0, t.z] })), [])
  const chairs = useMemo(diningChairItems, [])
  const votives = useMemo(() => {
    const items = []
    for (const t of DINING) for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5
      items.push({ p: [t.x + Math.cos(a) * 1.25, 2.55, t.z + Math.sin(a) * 1.25] })
    }
    return items
  }, [])
  const votiveGeo = useMemo(() => ({ glass: xf(cyl(0.14, 0.12, 0.3, 12), { p: [0, 0.15, 0] }), flame: xf(new THREE.SphereGeometry(0.06, 8, 6), { p: [0, 0.34, 0], s: [1, 1.8, 1] }) }), [])
  return (
    <group name="dining">
      <Asset geo={diningTableGeo()} items={tables} />
      <Asset geo={chiavariGeo()} items={chairs} />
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

/** placements: [x, z, rotY, length] */
const SEGMENTS = (() => {
  const { zFront, xHalf, zArm } = COUNTER
  const armEnd = zFront - CD / 2
  const armLen = armEnd - zArm
  return [
    [0, zFront, Math.PI, xHalf * 2 + CD],
    [-xHalf, (zArm + armEnd) / 2, Math.PI / 2, armLen],
    [xHalf, (zArm + armEnd) / 2, -Math.PI / 2, armLen],
  ]
})()

export function counterFlora(F) {
  const { zFront, xHalf, zArm } = COUNTER
  F.band([-7, CH + 0.12, zFront], [7, CH + 0.12, zFront], 10, 1.6, { height: 0.5, size: [0.34, 0.5] })
  F.dome([0, CH + 0.12, zFront], [3.4, 1.4, 1.0], 120, { size: [0.36, 0.5] })
  for (const sx of [-1, 1]) {
    F.dome([sx * (xHalf + 0.2), 0, zFront - CD / 2 - 1.4], [1.8, 1.7, 1.6], 120)
    F.dome([sx * (xHalf - 3.2), 0, zArm - 1.6], [1.4, 1.4, 1.4], 70)
  }
  // garland along the front edge of the whole U (guest side)
  F.band([-xHalf + 1.5, CH + 0.1, zFront - CD / 2 + 0.1], [xHalf - 1.5, CH + 0.1, zFront - CD / 2 + 0.1], 1.4, 0.3, { size: [0.24, 0.32], height: 0.1, pal: 'blush' })
}

export function FoodCounter() {
  const segs = useMemo(() => SEGMENTS.map(([x, z, ry, len]) => ({ x, z, ry, g: counterSegment(len) })), [])
  const { zFront, xHalf, zArm } = COUNTER
  const dishes = useMemo(() => {
    const it = []
    for (const sx of [-1, 1]) {
      for (const x of [17.5, 22, 26.5, 31]) it.push({ p: [sx * x, CH + 0.14, zFront - 0.1], ry: 0 })
      for (const z of [zArm + 3.5, zArm + 7.5]) it.push({ p: [sx * xHalf, CH + 0.14, z] })
    }
    return it
  }, [zFront, xHalf, zArm])
  const lanterns = useMemo(() => {
    const it = []
    for (const sx of [-1, 1]) {
      for (const x of [11, 36]) it.push({ p: [sx * x, CH + 0.14, zFront - 0.2] })
      it.push({ p: [sx * xHalf, CH + 0.14, zArm + 1.2] })
    }
    return it
  }, [zFront, xHalf, zArm])
  const plates = useMemo(() => {
    const it = []
    for (const sx of [-1, 1]) it.push({ p: [sx * 40, CH + 0.14, zFront - 0.3] }, { p: [sx * 13.5, CH + 0.14, zFront - 0.3] })
    return it
  }, [zFront])
  const plateGeo = useMemo(() => ({ plate: merge(Array.from({ length: 10 }, (_, i) => xf(cyl(0.48, 0.42, 0.06, 20), { p: [0, 0.035 + i * 0.065, 0] }))) }), [])
  const palms = useMemo(() => [{ p: [-xHalf, 0, zArm - 2.6] }, { p: [xHalf, 0, zArm - 2.6] }, { p: [-xHalf - 1, 0, zFront + 3.2], s: 0.9 }, { p: [xHalf + 1, 0, zFront + 3.2], s: 0.9 }], [xHalf, zArm, zFront])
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
      <WarmLight position={[0, 12, zFront - 10]} intensity={150} distance={60} />
    </group>
  )
}
