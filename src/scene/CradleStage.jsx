import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { G, M } from '../three/materials'
import { chandelierGeo, drapeGeo, lanternGeo } from '../three/assets'
import { archXY, box, cyl, merge, rbox, tubeAlong, xf, safeNormals } from '../three/util'
import { CRADLE } from '../config/layout'
import { Asset, FairyLights, WarmLight } from './common'

/* Local frame: origin at the platform centre on the ground; front (+Z) faces the guests. */
const W = CRADLE.width // 24 (local X)
const D = CRADLE.depth // 20 (local Z)
const HP = CRADLE.height // 2.25
const RISE = 0.75
const TREAD = 1.2
const POST_X = 7.5
const POST_Z = [-6.5, 2.0]
const POST_H = 11
const SWING_Z = -2.2

function buildPlatform() {
  const ivory = [xf(box(W, HP, D), { p: [0, HP / 2, 0] })]
  const leds = []
  const gold = [xf(box(W + 0.1, 0.12, 0.14), { p: [0, HP, D / 2 + 0.02] })]
  for (let i = 0; i < 3; i++) {
    const h = HP - (i + 1) * RISE
    if (h <= 0.01) continue
    // front steps
    ivory.push(xf(box(W, h, TREAD), { p: [0, h / 2, D / 2 + i * TREAD + TREAD / 2] }))
    leds.push(xf(box(W, 0.07, 0.07), { p: [0, h - 0.1, D / 2 + (i + 1) * TREAD + 0.03] }))
    // side steps (local -X)
    ivory.push(xf(box(TREAD, h, D + i * TREAD * 2), { p: [-W / 2 - i * TREAD - TREAD / 2, h / 2, i * TREAD] }))
    leds.push(xf(box(0.07, 0.07, D + i * TREAD * 2), { p: [-W / 2 - (i + 1) * TREAD - 0.03, h - 0.1, i * TREAD] }))
  }
  leds.push(xf(box(W, 0.08, 0.08), { p: [0, HP - 0.12, D / 2 + 0.04] }))
  return { ivory: merge(ivory), leds: merge(leds), gold: merge(gold) }
}

function buildCanopy() {
  const gold = []
  for (const x of [-POST_X, POST_X]) for (const z of POST_Z) gold.push(xf(rbox(0.5, POST_H, 0.5, 0.08), { p: [x, HP + POST_H / 2, z] }))
  for (const z of POST_Z) gold.push(xf(rbox(POST_X * 2 + 0.5, 0.45, 0.45, 0.08), { p: [0, HP + POST_H, z] }))
  for (const x of [-POST_X, POST_X]) gold.push(xf(rbox(0.45, 0.45, POST_Z[1] - POST_Z[0], 0.08), { p: [x, HP + POST_H, (POST_Z[0] + POST_Z[1]) / 2] }))
  // swing hanging bar + chains
  gold.push(xf(cyl(0.16, 0.16, 7.4, 12), { p: [0, HP + POST_H - 0.3, SWING_Z], r: [0, 0, Math.PI / 2] }))
  for (const x of [-2.6, 2.6]) for (const dz of [-0.55, 0.55]) gold.push(xf(cyl(0.04, 0.04, 8.9, 5), { p: [x, HP + 6.25, SWING_Z + dz * 0.4] }))
  // front arch
  const arch = archXY(POST_X * 2, HP + POST_H, 2.4, 40, POST_Z[1] + 0.1)
  gold.push(tubeAlong(arch, 0.18, 60, 8))
  // backdrop frame
  gold.push(xf(rbox(20.5, 0.6, 0.6, 0.1), { p: [0, HP + 13, -D / 2 + 0.6] }))
  gold.push(xf(rbox(0.6, 13, 0.6, 0.1), { p: [-10, HP + 6.5, -D / 2 + 0.6] }))
  gold.push(xf(rbox(0.6, 13, 0.6, 0.1), { p: [10, HP + 6.5, -D / 2 + 0.6] }))
  return { gold: merge(gold), arch }
}

/** Ornate gilded swing seat (local, front +Z, origin at seat base centre). */
function buildSwing() {
  const gold = [
    xf(rbox(5.6, 0.55, 2.6, 0.2), { p: [0, 0.3, 0] }),
    xf(rbox(5.9, 0.16, 2.8, 0.06), { p: [0, 0.03, 0] }),
  ]
  // carved back: arched top silhouette
  const s = new THREE.Shape()
  s.moveTo(-2.8, 0)
  s.lineTo(-2.8, 1.6)
  s.bezierCurveTo(-2.6, 2.5, -1.4, 2.2, -0.8, 2.6)
  s.bezierCurveTo(-0.4, 3.0, 0.4, 3.0, 0.8, 2.6)
  s.bezierCurveTo(1.4, 2.2, 2.6, 2.5, 2.8, 1.6)
  s.lineTo(2.8, 0)
  s.lineTo(-2.8, 0)
  const back = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 20 })
  gold.push(xf(back, { p: [0, 0.55, -1.25] }))
  // scroll arms
  for (const x of [-2.75, 2.75]) {
    gold.push(xf(new THREE.TorusGeometry(0.55, 0.16, 8, 20, Math.PI * 1.3), { p: [x, 1.15, 0.35], r: [0, Math.PI / 2, 0] }))
    gold.push(xf(rbox(0.3, 0.7, 2.2, 0.1), { p: [x, 0.85, -0.1] }))
  }
  // upholstery
  const inner = new THREE.Shape()
  inner.moveTo(-2.4, 0)
  inner.lineTo(-2.4, 1.4)
  inner.bezierCurveTo(-2.1, 2.1, -1.2, 1.9, -0.7, 2.25)
  inner.bezierCurveTo(-0.3, 2.6, 0.3, 2.6, 0.7, 2.25)
  inner.bezierCurveTo(1.2, 1.9, 2.1, 2.1, 2.4, 1.4)
  inner.lineTo(2.4, 0)
  const ivory = [
    xf(new THREE.ExtrudeGeometry(inner, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3, curveSegments: 20 }), { p: [0, 0.7, -0.95] }),
    xf(rbox(5.0, 0.38, 2.1, 0.16), { p: [0, 0.74, 0.1] }),
  ]
  const pillows = [
    xf(rbox(1.1, 0.95, 0.35, 0.16), { p: [-1.6, 1.4, -0.55], r: [-0.25, 0.2, 0] }),
    xf(rbox(1.1, 0.95, 0.35, 0.16), { p: [1.6, 1.4, -0.55], r: [-0.25, -0.2, 0] }),
  ]
  return { gold: merge(gold), cushionIvory: merge(ivory), cushionGreen: merge(pillows) }
}

export function cradleFlora(F) {
  F.frame([CRADLE.x, 0, CRADLE.z], CRADLE.rotY, () => {
    const arch = archXY(POST_X * 2 + 1, HP + POST_H + 0.2, 2.6, 30, POST_Z[1] + 0.2)
    F.garland(arch, 520, 1.25, { up: 0.5, size: [0.4, 0.6] })
    // flowers wrapping the front posts (top half) and the swing chains
    for (const x of [-POST_X, POST_X]) {
      F.garland([new THREE.Vector3(x, HP + POST_H, POST_Z[1] + 0.2), new THREE.Vector3(x, HP + 5.5, POST_Z[1] + 0.2)], 90, 0.6, { up: 0 })
      F.dome([x, HP, POST_Z[1] + 0.8], [1.5, 1.6, 1.3], 90)
    }
    for (const x of [-2.6, 2.6]) {
      F.garland([new THREE.Vector3(x, HP + POST_H - 0.5, SWING_Z + 0.25), new THREE.Vector3(x, HP + 2.3, SWING_Z + 0.25)], 55, 0.22, { up: 0, pal: 'blush', size: [0.24, 0.34] })
    }
    // floral strands framing the swing
    for (let i = 0; i < 9; i++) {
      const x = -3.6 + i * 0.9
      if (Math.abs(x) < 3) continue
      F.strand([x, HP + POST_H - 0.4, POST_Z[1]], 3 + (i % 3), { alt: 'rose' })
    }
    // bouquets on the front corners and at the steps
    F.dome([-W / 2 + 1.2, HP, D / 2 - 1.2], [1.6, 1.6, 1.6], 110)
    F.dome([W / 2 - 1.2, HP, D / 2 - 1.2], [1.6, 1.6, 1.6], 110)
    F.dome([W / 2 + 0.5, 0, D / 2 + 2.6], [1.8, 1.8, 1.8], 120)
    F.dome([-W / 2 - 2.6, 0, D / 2 + 2.6], [1.8, 1.8, 1.8], 120)
    // flowers along the backdrop base
    F.band([-9.6, HP, -D / 2 + 1.4], [9.6, HP, -D / 2 + 1.4], 3.5, 1.1, { height: 0.5 })
  })
}

const SWING_AT = [{ p: [0, 0, 0] }]

export function CradleStage() {
  const plat = useMemo(buildPlatform, [])
  const can = useMemo(buildCanopy, [])
  const swing = useMemo(buildSwing, [])
  const drapes = useMemo(
    () => ({
      left: drapeGeo(5.2, POST_H - 0.3, { folds: 6, tie: -1, tieY: 0.38 }),
      right: drapeGeo(5.2, POST_H - 0.3, { folds: 6, tie: 1, tieY: 0.38 }),
      back: drapeGeo(19.4, 12.4, { folds: 18, depth: 0.18 }),
      canopy: (() => {
        const g = new THREE.PlaneGeometry(POST_X * 2 + 0.6, POST_Z[1] - POST_Z[0] + 0.6, 24, 12)
        g.rotateX(-Math.PI / 2)
        const p = g.attributes.position
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i) / (POST_X + 0.3), z = p.getZ(i) / ((POST_Z[1] - POST_Z[0]) / 2 + 0.3)
          p.setY(i, -0.9 * (1 - x * x) * (1 - z * z) + 0.15 * Math.sin(x * 18))
        }
        safeNormals(g)
        return g
      })(),
    }),
    [],
  )
  // warm string lights behind the swing
  const strings = useMemo(() => {
    const pts = []
    for (let i = 0; i < 26; i++) {
      const x = -9.4 + (i * 18.8) / 25
      for (let k = 0; k < 30; k++) pts.push(x, HP + 12.6 - k * 0.42, -D / 2 + 1.05)
    }
    return new Float32Array(pts)
  }, [])
  const swingRef = useRef()
  useFrame((s) => {
    if (swingRef.current) swingRef.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.8) * 0.025
  })

  return (
    <group name="cradle-stage" position={[CRADLE.x, 0, CRADLE.z]} rotation-y={CRADLE.rotY}>
      <mesh geometry={plat.ivory} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={plat.leds} material={G.warm} />
      <mesh geometry={plat.gold} material={M.gold} />
      <mesh position={[0, HP + 0.02, 0]} rotation-x={-Math.PI / 2} material={M.rug} receiveShadow>
        <planeGeometry args={[W - 1.5, D - 1.5]} />
      </mesh>
      <mesh geometry={can.gold} material={M.gold} castShadow />
      <mesh geometry={drapes.canopy} material={M.canopy} position={[0, HP + POST_H + 0.25, (POST_Z[0] + POST_Z[1]) / 2]} castShadow />
      <mesh geometry={drapes.left} material={M.curtain} position={[-POST_X + 2.3, HP, POST_Z[1] + 0.35]} castShadow />
      <mesh geometry={drapes.right} material={M.curtain} position={[POST_X - 2.3, HP, POST_Z[1] + 0.35]} castShadow />
      <mesh geometry={drapes.back} material={M.curtain} position={[0, HP, -D / 2 + 0.45]} />
      <FairyLights positions={strings} size={0.55} />

      {/* swing hangs from the canopy bar and sways gently */}
      <group ref={swingRef} position={[0, HP + POST_H - 0.3, SWING_Z]}>
        <group position={[0, -(POST_H - 0.3) + 1.45, 0]}>
          <Asset geo={swing} items={SWING_AT} />
        </group>
      </group>
      <group position={[0, HP + POST_H - 1.0, 0.2]}>
        <Asset geo={chandelierGeo(0.9)} items={[{ p: [0, -1.4, 0] }]} castShadow={false} />
        <mesh material={M.gold} position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.2, 5]} />
        </mesh>
      </group>
      <Asset geo={lanternGeo(1.8)} items={[{ p: [-W / 2 + 0.9, HP, D / 2 - 3.4] }, { p: [W / 2 - 0.9, HP, D / 2 - 3.4] }]} />
      <WarmLight position={[0, HP + 8, 6]} intensity={120} distance={38} flicker={0.5} />
    </group>
  )
}
