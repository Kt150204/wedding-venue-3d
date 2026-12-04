import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { G, M, glow, registerGlow } from '../three/materials'
import { chandelierGeo, drapeGeo, lanternGeo, sideTableGeo, sofaGeo, speakerGeo, treeGeo, trussGeo } from '../three/assets'
import { archXY, box, cyl, merge, rbox, rng, tubeAlong, xf, safeNormals } from '../three/util'
import { bannerTexture, mehndiTexture } from '../three/textures'
import { CABANA, CABANAS, DJ, DJS, FEATURE_TREES } from '../config/layout'
import { Asset, FairyLights, WarmLight } from './common'

/* ======================= Cabana ======================= */
const CW = CABANA.width // 13 (local X, front width)
const CD = CABANA.depth // 12 (local Z)
const CABS = CABANAS.filter((c) => c.style !== 'stall') // the entrance pair are open stalls (ActivityStall.jsx)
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
  for (const c of CABS) {
    F.frame([c.x, 0, c.z], CABANA.rotY, () => {
      F.garland(archXY(PX * 2 + 0.8, BASE + PH + 0.2, 2.3, 30, PZ + 0.1), 380, 1.15, { up: 0.55, size: [0.38, 0.56] })
      F.garland([new THREE.Vector3(-PX - 0.3, BASE + PH, PZ), new THREE.Vector3(-PX - 0.3, BASE + PH - 3.5, PZ)], 40, 0.6, { up: 0 })
      F.garland([new THREE.Vector3(PX + 0.3, BASE + PH, PZ), new THREE.Vector3(PX + 0.3, BASE + PH - 3.5, PZ)], 40, 0.6, { up: 0 })
      F.dome([-PX - 0.4, 0, PZ + 1.0], [1.4, 1.5, 1.2], 80)
      F.dome([PX + 0.4, 0, PZ + 1.0], [1.4, 1.5, 1.2], 80)
      // posies at the ends of the name board
      F.dome([-3.75, BOARD_Y - 0.55, PZ + 0.45], [0.55, 0.5, 0.4], 26, { size: [0.22, 0.32], half: false })
      F.dome([3.75, BOARD_Y - 0.55, PZ + 0.45], [0.55, 0.5, 0.4], 26, { size: [0.22, 0.32], half: false })
    })
  }
}

/* ---------- Activity fit-outs (local cabana frame: +Z = open front, floor at BASE) ---------- */
const FAB = {
  magenta: new THREE.MeshStandardMaterial({ color: '#b8155a', roughness: 0.6 }),
  marigold: new THREE.MeshStandardMaterial({ color: '#e39a1a', roughness: 0.6 }),
  emerald: new THREE.MeshStandardMaterial({ color: '#16704a', roughness: 0.45, metalness: 0.15 }),
  royal: new THREE.MeshStandardMaterial({ color: '#2a3c94', roughness: 0.45, metalness: 0.15 }),
  ruby: new THREE.MeshStandardMaterial({ color: '#a8122f', roughness: 0.3, metalness: 0.2 }),
  henna: new THREE.MeshStandardMaterial({ color: '#4b2c14', roughness: 0.7 }),
}
const BOARD_Y = BASE + PH - 1.25
const pouf = (out, gold, mat, x, z) => {
  out[mat].push(xf(cyl(0.78, 0.84, 1.2, 28), { p: [x, BASE + 0.72, z] }))
  out[mat].push(xf(new THREE.SphereGeometry(0.78, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2), { p: [x, BASE + 1.32, z], s: [1, 0.22, 1] }))
  gold.push(xf(cyl(0.86, 0.86, 0.12, 28), { p: [x, BASE + 0.06, z] }))
  gold.push(xf(new THREE.TorusGeometry(0.79, 0.035, 6, 32), { p: [x, BASE + 1.32, z], r: [Math.PI / 2, 0, 0] }))
}
const easel = () => [
  xf(cyl(0.05, 0.05, 5.2, 6), { p: [-0.75, 2.6, 0], r: [0.12, 0, 0.12] }),
  xf(cyl(0.05, 0.05, 5.2, 6), { p: [0.75, 2.6, 0], r: [0.12, 0, -0.12] }),
  xf(cyl(0.05, 0.05, 5.2, 6), { p: [0, 2.6, -0.65], r: [-0.2, 0, 0] }),
  xf(box(2.3, 0.1, 0.28), { p: [0, 1.75, 0.32] }),
]
const asGeo = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v.length).map(([k, v]) => [k, merge(v)]))

function buildMehndi() {
  const o = { gold: [], magenta: [], marigold: [], henna: [], ruby: [], emerald: [], royal: [] }
  // artist stools either side of the tray table, facing the guest sofa
  pouf(o, o.gold, 'magenta', -2.5, 0.9)
  pouf(o, o.gold, 'marigold', 2.5, 0.9)
  // tray of henna cones and bowls of kundan stones on the side table (top at BASE + 1.72)
  const top = BASE + 1.74
  o.gold.push(xf(cyl(0.78, 0.74, 0.05, 32), { p: [0, top, 1.3] }))
  o.gold.push(xf(new THREE.TorusGeometry(0.76, 0.035, 6, 36), { p: [0, top + 0.04, 1.3], r: [Math.PI / 2, 0, 0] }))
  for (let i = 0; i < 9; i++) {
    const a = -0.9 + i * 0.22
    const cone = new THREE.ConeGeometry(0.07, 0.62, 10)
    cone.rotateZ(-Math.PI / 2)
    o.henna.push(xf(cone, { p: [Math.cos(a) * 0.08 - 0.05, top + 0.1, 1.3 + Math.sin(a) * 0.5], r: [0, -a * 0.25, 0] }))
  }
  const gems = ['ruby', 'emerald', 'royal']
  gems.forEach((k, j) => {
    const bx = 0.45, bz = 1.3 - 0.42 + j * 0.42
    o.gold.push(xf(new THREE.SphereGeometry(0.16, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), { p: [bx, top + 0.18, bz] }))
    for (let g = 0; g < 7; g++) o[k].push(xf(new THREE.OctahedronGeometry(0.045), { p: [bx + Math.cos(g * 2.4) * 0.08, top + 0.16 + (g % 2) * 0.03, bz + Math.sin(g * 2.4) * 0.08] }))
  })
  // design board on an easel at the front corner, turned toward the guests
  const board = { gold: easel() }
  return { set: asGeo(o), board: asGeo(board) }
}

function buildThali() {
  const o = { gold: [], cloth: [], magenta: [], marigold: [], emerald: [], royal: [], ruby: [], silver: [] }
  // cloth-draped craft table
  const TZ = -0.9, TY = BASE + 2.5
  o.cloth.push(xf(box(6.4, 2.48, 2.8), { p: [0, BASE + 1.24, TZ] }))
  o.magenta.push(xf(box(6.5, 0.03, 1.0), { p: [0, TY + 0.01, TZ] }))
  o.magenta.push(xf(box(1.0, 2.2, 0.03), { p: [0, BASE + 1.4, TZ + 1.41] }))
  o.gold.push(xf(box(6.5, 0.1, 0.06), { p: [0, TY - 0.15, TZ + 1.42] }))
  // thalis: plates with decorated dome covers and covers in progress
  const cols = ['magenta', 'emerald', 'marigold', 'royal']
  ;[-2.3, -0.8, 0.8, 2.3].forEach((x, i) => {
    const z = TZ + (i % 2 ? 0.45 : -0.35)
    o.gold.push(xf(cyl(0.55, 0.5, 0.05, 32), { p: [x, TY + 0.04, z] }))
    if (i % 2 === 0) {
      o[cols[i]].push(xf(new THREE.SphereGeometry(0.5, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), { p: [x, TY + 0.07, z], s: [1, 0.55, 1] }))
      o.gold.push(xf(new THREE.TorusGeometry(0.5, 0.035, 6, 32), { p: [x, TY + 0.08, z], r: [Math.PI / 2, 0, 0] }))
      o.gold.push(xf(new THREE.TorusGeometry(0.36, 0.02, 6, 28), { p: [x, TY + 0.22, z], r: [Math.PI / 2, 0, 0] }))
      o.gold.push(xf(new THREE.SphereGeometry(0.08, 12, 8), { p: [x, TY + 0.36, z] }))
    } else {
      // fabric square being decorated, with mirror/sequin dots
      o[cols[i]].push(xf(box(0.82, 0.02, 0.82), { p: [x, TY + 0.08, z], r: [0, 0.4, 0] }))
      for (let k = 0; k < 8; k++) o.gold.push(xf(cyl(0.04, 0.04, 0.02, 8), { p: [x + Math.cos(k * 0.785) * 0.28, TY + 0.1, z + Math.sin(k * 0.785) * 0.28] }))
    }
  })
  // trims: ribbon spools and bead dishes
  for (let k = 0; k < 5; k++) o[cols[k % 4]].push(xf(cyl(0.12, 0.12, 0.16, 16), { p: [-0.25 + k * 0.13, TY + 0.13, TZ - 1.05], r: [0, 0, Math.PI / 2] }))
  for (const [x, c] of [[-3.0, 'ruby'], [3.0, 'emerald']]) {
    o.silver.push(xf(cyl(0.22, 0.17, 0.06, 18), { p: [x, TY + 0.03, TZ - 0.95] }))
    for (let g = 0; g < 8; g++) o[c].push(xf(new THREE.OctahedronGeometry(0.04), { p: [x + Math.cos(g * 2.4) * 0.11, TY + 0.08, TZ - 0.95 + Math.sin(g * 2.4) * 0.11] }))
  }
  // poufs round the table
  pouf(o, o.gold, 'marigold', -1.7, TZ - 2.25)
  pouf(o, o.gold, 'magenta', 1.7, TZ - 2.25)
  pouf(o, o.gold, 'emerald', -1.7, TZ + 2.3)
  pouf(o, o.gold, 'royal', 1.7, TZ + 2.3)
  // three-tier display stand of finished covers (back corner)
  const SX = 4.6, SZ = -3.9
  o.gold.push(xf(cyl(0.06, 0.06, 4.6, 10), { p: [SX, BASE + 2.3, SZ] }), xf(cyl(0.55, 0.65, 0.1, 24), { p: [SX, BASE + 0.05, SZ] }))
  ;[[1.6, 0.85, 'ruby'], [3.0, 0.72, 'marigold'], [4.3, 0.6, 'emerald']].forEach(([y, r, c]) => {
    o.gold.push(xf(cyl(r, r, 0.06, 28), { p: [SX, BASE + y, SZ] }))
    o[c].push(xf(new THREE.SphereGeometry(r * 0.8, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), { p: [SX, BASE + y + 0.03, SZ], s: [1, 0.55, 1] }))
    o.gold.push(xf(new THREE.TorusGeometry(r * 0.8, 0.03, 6, 28), { p: [SX, BASE + y + 0.05, SZ], r: [Math.PI / 2, 0, 0] }))
  })
  return { set: asGeo(o) }
}

export function Cabanas() {
  const g = useMemo(buildCabana, [])
  const fit = useMemo(() => ({ mehndi: buildMehndi(), thali: buildThali() }), [])
  const signs = useMemo(
    () => Object.fromEntries(CABS.map((c) => {
      const map = bannerTexture(c.title, c.sub)
      return [c.id, new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.18, roughness: 0.6 })]
    })),
    [],
  )
  const designBoard = useMemo(() => new THREE.MeshStandardMaterial({ map: mehndiTexture(), roughness: 0.7 }), [])
  return CABS.map((c) => (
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
      {/* name board hanging from the front beam */}
      <mesh position={[0, BOARD_Y, PZ + 0.3]} material={[M.gold, M.gold, M.gold, M.gold, signs[c.id], M.gold]} castShadow>
        <boxGeometry args={[7.4, 1.95, 0.12]} />
      </mesh>
      <mesh material={M.gold} position={[0, BOARD_Y + 1.12, PZ + 0.3]}>
        <boxGeometry args={[7.6, 0.12, 0.2]} />
      </mesh>
      {c.kind === 'mehndi' && (
        <>
          <Asset geo={sofaGeo()} items={CABANA_SOFA} />
          <Asset geo={sideTableGeo()} items={CABANA_TABLE} />
          <Asset geo={fit.mehndi.set} items={ORIGIN} mats={FAB} />
          <group position={[-PX + 1.2, BASE, PZ - 1.2]} rotation-y={0.55}>
            <Asset geo={fit.mehndi.board} items={ORIGIN} />
            <mesh position={[0, 3.2, 0.42]} rotation-x={-0.12} material={designBoard} castShadow>
              <boxGeometry args={[2.2, 2.75, 0.08]} />
            </mesh>
          </group>
        </>
      )}
      {c.kind === 'thali' && <Asset geo={fit.thali.set} items={ORIGIN} mats={FAB} />}
      <Asset geo={chandelierGeo(0.75)} items={CABANA_CHANDELIER} castShadow={false} />
      <Asset geo={lanternGeo(1.8)} items={CABANA_LANTERNS} />
      <WarmLight position={[0, 7.5, 1]} intensity={70} distance={26} flicker={0.4} />
    </group>
  ))
}
const CABANA_SOFA = [{ p: [0, BASE, -2.6] }]
const CABANA_TABLE = [{ p: [0, BASE, 1.3], s: [1.1, 0.8, 1.1] }]
const ORIGIN = [{ p: [0, 0, 0] }]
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
  return DJS.map((d) => (
    <group key={d.id} name={d.id} position={[d.x, 0, d.z]} rotation-y={d.rotY}>
      <mesh geometry={g.black} material={M.blackGloss} castShadow receiveShadow />
      <mesh geometry={g.truss} material={M.truss} castShadow />
      <mesh geometry={g.glowFront} material={purple} />
      <mesh geometry={g.decks} material={M.silver} />
      <Asset geo={speakers.sub} items={SUBS} mats={{ black: M.black }} />
      <Asset geo={speakers.top} items={TOPS} mats={{ black: M.black }} />
      <MovingHeads />
      <WarmLight position={[0, 8, 4]} intensity={60} distance={24} color="#b77bff" />
    </group>
  ))
}
const SUBS = [{ p: [-4.6, 1, 0.6] }, { p: [4.6, 1, 0.6] }]
const TOPS = [{ p: [-4.6, 3.2, 0.6] }, { p: [4.6, 3.2, 0.6] }]

/* ======================= Tree highlights =======================
   Lit feature trees (client sketch): canopy sprinkled with fairy lights, curtains of
   hanging light strings and lanterns, in a round planter with a floral skirt.          */
const TREE_S = 0.82
function buildFeatureTree(seed, ry) {
  const r = rng(seed)
  const pts = []
  // canopy sparkle: on the outer surface of the actual foliage, nudged out along the (radial) normals
  const fol = treeGeo().foliage
  const pos = fol.attributes.position, nrm = fol.attributes.normal
  const c = Math.cos(ry), sn = Math.sin(ry)
  for (let i = 0; i < 5000; i++) {
    const k = Math.floor(r() * pos.count)
    const x = (pos.getX(k) + nrm.getX(k) * 0.45) * TREE_S, y = (pos.getY(k) + nrm.getY(k) * 0.45) * TREE_S, z = (pos.getZ(k) + nrm.getZ(k) * 0.45) * TREE_S
    pts.push(x * c + z * sn, y, -x * sn + z * c)
  }
  // hanging light curtains under the canopy
  for (let i = 0; i < 60; i++) {
    const a = r() * Math.PI * 2, rad = 2.2 + r() * 6
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad
    const top = 15.5 * TREE_S, len = 3 + r() * 4.5
    for (let y = top; y > top - len; y -= 0.32) pts.push(x, y, z)
  }
  // spiral round the trunk
  for (let t = 0; t < 1; t += 0.004) {
    const a = t * Math.PI * 2 * 9
    const rad = (1.12 - t * 0.5) * TREE_S + 0.08
    pts.push(Math.cos(a) * rad, 1.7 + t * 11 * TREE_S, Math.sin(a) * rad)
  }
  const lanterns = [], strings = []
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r() * 0.4, rad = 3.6 + r() * 2.4
    const y = 7.2 + r() * 2.6, top = 15 * TREE_S
    lanterns.push({ p: [Math.cos(a) * rad, y, Math.sin(a) * rad] })
    strings.push(xf(cyl(0.02, 0.02, top - y - 1.2, 4), { p: [Math.cos(a) * rad, (top + y + 1.2) / 2, Math.sin(a) * rad] }))
  }
  return { lights: new Float32Array(pts), lanterns, gold: merge(strings) }
}
const PLANTER = {
  ivoryGloss: new THREE.LatheGeometry([[0, 0], [2.6, 0], [2.7, 0.1], [2.75, 1.3], [2.6, 1.35], [0, 1.35]].map(([x, y]) => new THREE.Vector2(x, y)), 40),
  gold: xf(new THREE.TorusGeometry(2.72, 0.07, 6, 48), { p: [0, 1.34, 0], r: [Math.PI / 2, 0, 0] }),
}

export function featureTreeFlora(F) {
  for (const t of FEATURE_TREES) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      F.dome([t.x + Math.cos(a) * 2.2, 1.3, t.z + Math.sin(a) * 2.2], [0.8, 0.55, 0.8], 22, { size: [0.26, 0.38], leaves: 0.5 })
    }
  }
}

export function FeatureTrees() {
  const trees = useMemo(() => FEATURE_TREES.map((t, i) => ({ ...t, g: buildFeatureTree(31 + i, i * 2.1) })), [])
  const treeItems = useMemo(() => FEATURE_TREES.map((t, i) => ({ p: [t.x, 0, t.z], ry: i * 2.1, s: TREE_S })), [])
  const planters = useMemo(() => FEATURE_TREES.map((t) => ({ p: [t.x, 0, t.z] })), [])
  return (
    <group name="tree-highlights">
      <Asset geo={treeGeo()} items={treeItems} />
      <Asset geo={PLANTER} items={planters} />
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <FairyLights positions={t.g.lights} size={1.3} name={'tree-lights-' + i} />
          <mesh geometry={t.g.gold} material={M.gold} />
          <Asset geo={lanternGeo(1.2)} items={t.g.lanterns} castShadow={false} />
          <WarmLight position={[0, 9, 0]} intensity={50} distance={22} flicker={0.3} />
        </group>
      ))}
    </group>
  )
}
