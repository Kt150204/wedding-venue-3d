import * as THREE from 'three'
import { useMemo } from 'react'
import { M } from '../three/materials'
import { lanternGeo } from '../three/assets'
import { box, cyl, merge, rbox, xf } from '../three/util'
import { flexBackdropTexture, pleatSkirtTexture } from '../three/textures'
import { CABANA, CABANAS } from '../config/layout'
import { Asset, WarmLight } from './common'

/* ======================= Activity stalls by the entrance (client reference) =======================
   A printed flex backdrop (sunburst print, framed signboard with the activity name) in a pink frame,
   held up by legs at the back, with a long table in front: white top cloth over a box-pleated pink and
   lavender skirt, set with the activity's things. No balloons (client feedback).
   Local frame: origin on the ground at the centre, +Z faces the guests.                              */
export const STALLS = CABANAS.filter((c) => c.style === 'stall')

const FW = 10, FH = 8, FY = 0.3 // flex print size and bottom height
const FZ = -2.6 // flex face plane
const FB = 0.3 // frame border
const TL = 8, TD = 2.6, TH = 2.6 // table length, depth, height
const TZ = 0.6 // table centre
const TOP = TH + 0.08 // table top surface

/** Box-pleated strip, facing +Z, from y 0 to h, centred on x. */
function pleats(len, h, pitch = 0.42, depth = 0.07) {
  const n = Math.max(2, Math.round(len / pitch)) * 6
  const g = new THREE.PlaneGeometry(len, h, n, 1)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    p.setZ(i, depth * Math.abs(Math.sin((Math.PI * (x + len / 2)) / pitch)))
    uv.setX(i, (x + len / 2) / pitch)
  }
  g.translate(0, h / 2, 0)
  g.computeVertexNormals()
  return g
}

function buildFrame() {
  const pink = [
    xf(box(FW + 2 * FB, FB, 0.34), { p: [0, FY - FB / 2, FZ - 0.1] }),
    xf(box(FW + 2 * FB, FB, 0.34), { p: [0, FY + FH + FB / 2, FZ - 0.1] }),
    xf(box(FB, FH, 0.34), { p: [-FW / 2 - FB / 2, FY + FH / 2, FZ - 0.1] }),
    xf(box(FB, FH, 0.34), { p: [FW / 2 + FB / 2, FY + FH / 2, FZ - 0.1] }),
  ]
  // back legs (A-frame struts) and ground feet
  const metal = []
  for (const x of [-FW / 2 + 0.6, FW / 2 - 0.6]) {
    const a = new THREE.Vector3(x, FY + FH * 0.72, FZ - 0.3), b = new THREE.Vector3(x, 0.05, FZ - 2.6)
    const d = b.clone().sub(a)
    const s = cyl(0.06, 0.06, d.length(), 8)
    s.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))
    metal.push(s.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2))
    metal.push(xf(box(0.14, 0.08, 3.0), { p: [x, 0.04, FZ - 1.3] }))
  }
  return { pink: merge(pink), metal: merge(metal) }
}

function buildTable() {
  const top = xf(rbox(TL + 0.3, 0.12, TD + 0.3, 0.04), { p: [0, TH + 0.02, TZ] })
  const skirt = merge([
    xf(pleats(TL, TH - 0.04), { p: [0, 0, TZ + TD / 2 + 0.06] }),
    xf(pleats(TD, TH - 0.04), { p: [TL / 2 + 0.06, 0, TZ], r: [0, Math.PI / 2, 0] }),
    xf(pleats(TD, TH - 0.04), { p: [-TL / 2 - 0.06, 0, TZ], r: [0, -Math.PI / 2, 0] }),
    xf(pleats(TL, TH - 0.04), { p: [0, 0, TZ - TD / 2 - 0.06], r: [0, Math.PI, 0] }),
  ])
  return { top, skirt }
}

const MAT = {
  magenta: new THREE.MeshStandardMaterial({ color: '#c2185b', roughness: 0.6 }),
  marigold: new THREE.MeshStandardMaterial({ color: '#f0a020', roughness: 0.6 }),
  teal: new THREE.MeshStandardMaterial({ color: '#14a3a0', roughness: 0.6 }),
  lilac: new THREE.MeshStandardMaterial({ color: '#a78bfa', roughness: 0.6 }),
  henna: new THREE.MeshStandardMaterial({ color: '#4b2c14', roughness: 0.7 }),
  ruby: new THREE.MeshStandardMaterial({ color: '#c0112f', roughness: 0.3, metalness: 0.2 }),
  emerald: new THREE.MeshStandardMaterial({ color: '#16805a', roughness: 0.3, metalness: 0.2 }),
  royal: new THREE.MeshStandardMaterial({ color: '#2a4fc4', roughness: 0.3, metalness: 0.2 }),
  white: new THREE.MeshStandardMaterial({ color: '#fbfbf8', roughness: 0.7 }),
  metal: new THREE.MeshStandardMaterial({ color: '#d9d9de', roughness: 0.35, metalness: 0.7 }),
  pink: new THREE.MeshStandardMaterial({ color: '#ec3f86', roughness: 0.5 }),
}
const geoFor = (o) => Object.entries(o).filter(([, v]) => v.length).map(([k, v]) => [k, merge(v)])

/** Round stool with a cushion. */
const stool = (o, mat, x, z) => {
  o[mat].push(xf(cyl(0.55, 0.6, 1.45, 24), { p: [x, 0.73, z] }))
  o[mat].push(xf(new THREE.SphereGeometry(0.55, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), { p: [x, 1.45, z], s: [1, 0.25, 1] }))
  o.gold.push(xf(new THREE.TorusGeometry(0.56, 0.03, 6, 28), { p: [x, 1.45, z], r: [Math.PI / 2, 0, 0] }))
}

function buildMehndiSet() {
  const o = { gold: [], magenta: [], marigold: [], teal: [], lilac: [], henna: [], ruby: [], emerald: [], royal: [], white: [] }
  // trays of henna cones at both ends
  for (const tx of [-2.9, 2.9]) {
    o.gold.push(xf(cyl(0.62, 0.58, 0.05, 28), { p: [tx, TOP + 0.03, TZ] }))
    for (let i = 0; i < 7; i++) {
      const cone = new THREE.ConeGeometry(0.07, 0.6, 10)
      cone.rotateZ(-Math.PI / 2)
      o.henna.push(xf(cone, { p: [tx - 0.05, TOP + 0.1, TZ - 0.36 + i * 0.12], r: [0, (i - 3) * 0.05, 0] }))
    }
  }
  // bowls of kundan stones
  ;['ruby', 'emerald', 'royal', 'ruby', 'emerald'].forEach((k, j) => {
    const bx = -1.3 + j * 0.65, bz = TZ - 0.5
    o.gold.push(xf(new THREE.SphereGeometry(0.17, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), { p: [bx, TOP + 0.17, bz] }))
    for (let g = 0; g < 7; g++) o[k].push(xf(new THREE.OctahedronGeometry(0.045), { p: [bx + Math.cos(g * 2.4) * 0.08, TOP + 0.15 + (g % 2) * 0.03, bz + Math.sin(g * 2.4) * 0.08] }))
  })
  // hand-rest cushions for the guests
  for (const [x, m] of [[-0.9, 'magenta'], [0.9, 'marigold']]) o[m].push(xf(new THREE.CapsuleGeometry(0.22, 0.7, 6, 14), { p: [x, TOP + 0.22, TZ + 0.65], r: [0, 0, Math.PI / 2] }))
  // design cards on a small stand at the end of the table
  o.gold.push(xf(box(0.9, 0.05, 0.3), { p: [3.4, TOP + 0.03, TZ - 0.95] }))
  o.white.push(xf(box(0.8, 0.6, 0.03), { p: [3.4, TOP + 0.34, TZ - 0.95], r: [-0.18, 0, 0] }))
  // artist stools behind the table, guest stools in front
  stool(o, 'teal', -1.9, TZ - TD / 2 - 0.9)
  stool(o, 'teal', 1.9, TZ - TD / 2 - 0.9)
  stool(o, 'magenta', -1.9, TZ + TD / 2 + 1.0)
  stool(o, 'marigold', 1.9, TZ + TD / 2 + 1.0)
  return geoFor(o)
}

function buildThaliSet() {
  const o = { gold: [], magenta: [], marigold: [], teal: [], lilac: [], ruby: [], emerald: [], royal: [], white: [], metal: [] }
  const cols = ['magenta', 'teal', 'marigold', 'lilac', 'royal']
  // thalis with dome covers, finished and in progress
  ;[-3.0, -1.5, 0, 1.5, 3.0].forEach((x, i) => {
    const z = TZ + (i % 2 ? 0.35 : -0.3)
    o.gold.push(xf(cyl(0.52, 0.48, 0.05, 32), { p: [x, TOP + 0.03, z] }))
    if (i % 2 === 0) {
      o[cols[i]].push(xf(new THREE.SphereGeometry(0.46, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), { p: [x, TOP + 0.06, z], s: [1, 0.6, 1] }))
      o.gold.push(xf(new THREE.TorusGeometry(0.46, 0.03, 6, 32), { p: [x, TOP + 0.07, z], r: [Math.PI / 2, 0, 0] }))
      o.gold.push(xf(new THREE.SphereGeometry(0.07, 12, 8), { p: [x, TOP + 0.36, z] }))
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2
        o.white.push(xf(new THREE.SphereGeometry(0.035, 6, 4), { p: [x + Math.cos(a) * 0.38, TOP + 0.2, z + Math.sin(a) * 0.38] }))
      }
    } else {
      // fabric cover being decorated, with sequins
      o[cols[i]].push(xf(box(0.8, 0.02, 0.8), { p: [x, TOP + 0.07, z], r: [0, 0.4, 0] }))
      for (let k = 0; k < 8; k++) o.gold.push(xf(cyl(0.04, 0.04, 0.02, 8), { p: [x + Math.cos(k * 0.785) * 0.26, TOP + 0.09, z + Math.sin(k * 0.785) * 0.26] }))
    }
  })
  // trims: ribbon spools and bead dishes along the back of the table
  for (let k = 0; k < 6; k++) o[cols[k % 5]].push(xf(cyl(0.12, 0.12, 0.16, 16), { p: [-0.45 + k * 0.18, TOP + 0.13, TZ - 0.95], r: [0, 0, Math.PI / 2] }))
  for (const [x, c] of [[-2.2, 'ruby'], [2.2, 'emerald'], [-0.9, 'royal'], [1.2, 'marigold']]) {
    o.metal.push(xf(cyl(0.2, 0.15, 0.06, 18), { p: [x, TOP + 0.03, TZ - 0.95] }))
    for (let g = 0; g < 8; g++) o[c].push(xf(new THREE.OctahedronGeometry(0.04), { p: [x + Math.cos(g * 2.4) * 0.1, TOP + 0.08, TZ - 0.95 + Math.sin(g * 2.4) * 0.1] }))
  }
  return geoFor(o)
}

const LANTERNS = [{ p: [-FW / 2 - 0.4, 0, TZ + TD / 2 + 1.4] }, { p: [FW / 2 + 0.4, 0, TZ + TD / 2 + 1.4] }]

export function ActivityStalls() {
  const frame = useMemo(buildFrame, [])
  const table = useMemo(buildTable, [])
  const sets = useMemo(() => ({ mehndi: buildMehndiSet(), thali: buildThaliSet() }), [])
  const m = useMemo(() => {
    const skirtMap = pleatSkirtTexture()
    return {
      skirt: new THREE.MeshStandardMaterial({ map: skirtMap, roughness: 0.75, side: THREE.DoubleSide }),
      flex: Object.fromEntries(STALLS.map((c) => {
        const map = flexBackdropTexture(c.kind, c.lines, c.sub)
        return [c.id, new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.12, roughness: 0.8 })]
      })),
    }
  }, [])
  return STALLS.map((c) => (
    <group key={c.id} name={c.id} position={[c.x, 0, c.z]} rotation-y={CABANA.rotY}>
      {/* flex print on a white backing board, in the pink frame */}
      <mesh position={[0, FY + FH / 2, FZ - 0.12]} material={[MAT.white, MAT.white, MAT.white, MAT.white, m.flex[c.id], MAT.white]} castShadow receiveShadow>
        <boxGeometry args={[FW, FH, 0.22]} />
      </mesh>
      <mesh geometry={frame.pink} material={MAT.pink} castShadow />
      <mesh geometry={frame.metal} material={MAT.metal} castShadow />
      <mesh geometry={table.top} material={MAT.white} castShadow receiveShadow />
      <mesh geometry={table.skirt} material={m.skirt} castShadow receiveShadow />
      {sets[c.kind].map(([k, g]) => (
        <mesh key={k} geometry={g} material={k === 'gold' ? M.gold : MAT[k]} castShadow />
      ))}
      <Asset geo={lanternGeo(1.6)} items={LANTERNS} />
      <WarmLight position={[0, 7, 5]} intensity={45} distance={20} flicker={0.3} />
    </group>
  ))
}
