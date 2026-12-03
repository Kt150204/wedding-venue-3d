import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { G, M, glow, registerGlow } from '../three/materials'
import { chandelierGeo, drapeGeo, lanternGeo, sideTableGeo, sofaGeo, speakerGeo, trussGeo } from '../three/assets'
import { archXY, box, merge, rbox, tubeAlong, xf, safeNormals } from '../three/util'
import { CABANA, CABANAS, DJ } from '../config/layout'
import { Asset, WarmLight } from './common'

/* ======================= Cabana ======================= */
const CW = CABANA.width // 13 (local X, front width)
const CD = CABANA.depth // 12 (local Z)
const PH = 10 // post height
const PX = CW / 2 - 0.4
const PZ = CD / 2 - 0.4
const BASE = 0.5

function buildCabana() {
  const gold = []
  for (const x of [-PX, PX]) for (const z of [-PZ, PZ]) gold.push(xf(rbox(0.45, PH, 0.45, 0.08), { p: [x, BASE + PH / 2, z] }))
  for (const z of [-PZ, PZ]) gold.push(xf(rbox(PX * 2 + 0.45, 0.4, 0.4, 0.08), { p: [0, BASE + PH, z] }))
  for (const x of [-PX, PX]) gold.push(xf(rbox(0.4, 0.4, PZ * 2, 0.08), { p: [x, BASE + PH, 0] }))
  const crown = archXY(PX * 2, BASE + PH, 2.2, 36, PZ + 0.05)
  gold.push(tubeAlong(crown, 0.16, 50, 8))
  const deck = merge([xf(box(CW, BASE, CD), { p: [0, BASE / 2, 0] })])
  const trim = merge([xf(box(CW + 0.06, 0.1, 0.1), { p: [0, BASE, CD / 2] })])
  const canopy = new THREE.PlaneGeometry(PX * 2 + 0.6, PZ * 2 + 0.6, 20, 20)
  canopy.rotateX(-Math.PI / 2)
  const cp = canopy.attributes.position
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i) / (PX + 0.3), z = cp.getZ(i) / (PZ + 0.3)
    cp.setY(i, 1.6 * (1 - Math.max(Math.abs(x), Math.abs(z))) - 0.25 * Math.cos(x * 9) * (1 - Math.abs(z)))
  }
  safeNormals(canopy)
  return {
    gold: merge(gold),
    deck,
    trim,
    canopy,
    left: drapeGeo(4.2, PH - 0.2, { folds: 5, tie: -1, tieY: 0.36 }),
    right: drapeGeo(4.2, PH - 0.2, { folds: 5, tie: 1, tieY: 0.36 }),
    back: drapeGeo(PX * 2, PH - 0.2, { folds: 10, depth: 0.16 }),
    side: drapeGeo(PZ * 2, PH - 0.2, { folds: 9, depth: 0.16 }),
  }
}

export function cabanaFlora(F) {
  for (const c of CABANAS) {
    F.frame([c.x, 0, c.z], CABANA.rotY, () => {
      F.garland(archXY(PX * 2 + 0.8, BASE + PH + 0.2, 2.3, 30, PZ + 0.1), 380, 1.15, { up: 0.55, size: [0.38, 0.56] })
      F.garland([new THREE.Vector3(-PX - 0.3, BASE + PH, PZ), new THREE.Vector3(-PX - 0.3, BASE + PH - 3.5, PZ)], 40, 0.6, { up: 0 })
      F.garland([new THREE.Vector3(PX + 0.3, BASE + PH, PZ), new THREE.Vector3(PX + 0.3, BASE + PH - 3.5, PZ)], 40, 0.6, { up: 0 })
      F.dome([-PX - 0.4, 0, PZ + 1.0], [1.4, 1.5, 1.2], 80)
      F.dome([PX + 0.4, 0, PZ + 1.0], [1.4, 1.5, 1.2], 80)
      F.dome([0, BASE + 1.75, 1.2], [0.55, 0.5, 0.55], 30, { size: [0.22, 0.3] })
    })
  }
}

export function Cabanas() {
  const g = useMemo(buildCabana, [])
  return CABANAS.map((c) => (
    <group key={c.id} name={c.id} position={[c.x, 0, c.z]} rotation-y={CABANA.rotY}>
      <mesh geometry={g.deck} material={M.ivoryGloss} castShadow receiveShadow />
      <mesh geometry={g.trim} material={G.warm} />
      <mesh position={[0, BASE + 0.02, 0.3]} rotation-x={-Math.PI / 2} material={M.rug} receiveShadow>
        <planeGeometry args={[CW - 1.6, CD - 2]} />
      </mesh>
      <mesh geometry={g.gold} material={M.gold} castShadow />
      <mesh geometry={g.canopy} material={M.canopy} position={[0, BASE + PH + 0.2, 0]} castShadow />
      <mesh geometry={g.left} material={M.curtain} position={[-PX + 1.7, BASE, PZ - 0.1]} castShadow />
      <mesh geometry={g.right} material={M.curtain} position={[PX - 1.7, BASE, PZ - 0.1]} castShadow />
      <mesh geometry={g.back} material={M.curtain} position={[0, BASE, -PZ + 0.1]} castShadow />
      <mesh geometry={g.side} material={M.curtainSheer} position={[-PX + 0.1, BASE, 0]} rotation-y={Math.PI / 2} />
      <mesh geometry={g.side} material={M.curtainSheer} position={[PX - 0.1, BASE, 0]} rotation-y={-Math.PI / 2} />
      <Asset geo={sofaGeo()} items={CABANA_SOFA} />
      <Asset geo={sideTableGeo()} items={CABANA_TABLE} />
      <Asset geo={chandelierGeo(0.75)} items={CABANA_CHANDELIER} castShadow={false} />
      <Asset geo={lanternGeo(1.8)} items={CABANA_LANTERNS} />
      <WarmLight position={[0, 7.5, 1]} intensity={70} distance={26} flicker={0.4} />
    </group>
  ))
}
const CABANA_SOFA = [{ p: [0, BASE, -2.6] }]
const CABANA_TABLE = [{ p: [0, BASE, 1.2], s: [1.1, 0.8, 1.1] }]
const CABANA_CHANDELIER = [{ p: [0, BASE + 7.6, 0] }]
const CABANA_LANTERNS = [{ p: [-PX - 0.6, 0, PZ + 2.4] }, { p: [PX + 0.6, 0, PZ + 2.4] }]

/* ======================= DJ console ======================= */
const TH = 11 // truss height

function buildDJ() {
  const tower = trussGeo(TH, 1)
  const beam = trussGeo(13.2, 1)
  beam.rotateZ(Math.PI / 2)
  const truss = merge([xf(tower.clone(), { p: [-6, 1, -1.8] }), xf(tower.clone(), { p: [6, 1, -1.8] }), xf(beam, { p: [6.6, 1 + TH + 0.5, -1.8] })])
  const black = merge([
    xf(rbox(DJ.width, 1, DJ.depth, 0.08), { p: [0, 0.5, 0] }),
    xf(rbox(6, 3.0, 2.3, 0.08), { p: [0, 2.5, 0.8] }),
    xf(rbox(1.3, 0.4, 1.3, 0.06), { p: [-1.9, 4.2, 0.6] }),
    xf(rbox(1.3, 0.4, 1.3, 0.06), { p: [1.9, 4.2, 0.6] }),
    xf(rbox(1.3, 0.35, 1.2, 0.06), { p: [0, 4.18, 0.6] }),
    xf(box(1.2, 0.05, 0.8), { p: [0, 4.4, -0.1], r: [-0.4, 0, 0] }),
  ])
  const glowFront = merge([xf(box(5.6, 2.2, 0.05), { p: [0, 2.6, 1.98] }), xf(box(DJ.width, 0.08, 0.08), { p: [0, 1.0, DJ.depth / 2] })])
  const decks = merge([
    xf(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), { p: [-1.9, 4.43, 0.6] }),
    xf(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), { p: [1.9, 4.43, 0.6] }),
  ])
  return { truss, black, glowFront, decks }
}

const BEAM_COLORS = ['#b46cff', '#ff5ad1', '#6f7bff', '#c86bff']
function MovingHeads() {
  const heads = useRef([])
  const beamMat = useMemo(
    () =>
      BEAM_COLORS.map(
        (c) =>
          registerGlow(new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            uniforms: { uColor: { value: new THREE.Color(c) }, uGlow: { value: 1 } },
            vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
            fragmentShader: 'uniform vec3 uColor; uniform float uGlow; varying vec2 vUv; void main(){ float a = pow(vUv.y, 1.6) * 0.33 * uGlow; gl_FragColor = vec4(uColor * a, a); }',
          }), [1, 1, 1], 0.22),
      ),
    [],
  )
  const beamGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.15, 2.4, 14, 20, 1, true)
    g.translate(0, -7, 0)
    return g
  }, [])
  const headGeo = useMemo(() => merge([xf(rbox(0.7, 0.9, 0.7, 0.15)), xf(box(1.0, 0.15, 0.2), { p: [0, 0.6, 0] })]), [])
  const lensMats = useMemo(() => BEAM_COLORS.map((c) => { const k = new THREE.Color(c); return glow(k.r * 4, k.g * 4, k.b * 4, { day: 0.6 }) }), [])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    heads.current.forEach((h, i) => {
      if (!h) return
      h.rotation.z = Math.sin(t * 0.7 + i * 1.3) * 0.45
      h.rotation.x = -0.4 + Math.sin(t * 0.5 + i) * 0.25
    })
  })
  const xs = [-3.9, -1.3, 1.3, 3.9]
  return xs.map((x, i) => (
    <group key={i} position={[x, TH + 0.35, -1.8]} ref={(el) => (heads.current[i] = el)}>
      <mesh geometry={headGeo} material={M.black} />
      <mesh position={[0, -0.47, 0]} material={lensMats[i]}>
        <circleGeometry args={[0.26, 16]} />
      </mesh>
      <mesh geometry={beamGeo} material={beamMat[i]} position={[0, -0.5, 0]} userData={{ noExport: true }} name="beam" />
    </group>
  ))
}

export function DJBooth() {
  const g = useMemo(buildDJ, [])
  const purple = G.purple
  const speakers = useMemo(() => ({ sub: speakerGeo(2, 2.2, 2, 1), top: speakerGeo(1.5, 2.6, 1.4, 2) }), [])
  return (
    <group name="dj" position={[DJ.x, 0, DJ.z]} rotation-y={DJ.rotY}>
      <mesh geometry={g.black} material={M.blackGloss} castShadow receiveShadow />
      <mesh geometry={g.truss} material={M.truss} castShadow />
      <mesh geometry={g.glowFront} material={purple} />
      <mesh geometry={g.decks} material={M.silver} />
      <Asset geo={speakers.sub} items={SUBS} mats={{ black: M.black }} />
      <Asset geo={speakers.top} items={TOPS} mats={{ black: M.black }} />
      <MovingHeads />
      <WarmLight position={[0, 8, 4]} intensity={60} distance={24} color="#b77bff" />
    </group>
  )
}
const SUBS = [{ p: [-4.6, 1, 0.6] }, { p: [4.6, 1, 0.6] }]
const TOPS = [{ p: [-4.6, 3.2, 0.6] }, { p: [4.6, 3.2, 0.6] }]
