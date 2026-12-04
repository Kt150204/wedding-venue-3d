import * as THREE from 'three'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { lanternGeo } from '../three/assets'
import { jaaliTexture, persianRugTexture, tablaBoardTexture } from '../three/textures'
import { box, cyl, merge, rng, safeNormals, tubeAlong, xf } from '../three/util'
import { TABLA } from '../config/layout'
import { Asset, WarmLight } from './common'

/* "Play the Tabla" station beside the cradle stage (client reference): a white board with a
   drum skin to strike, two vintage lamp posts, a white rug, tablas on white jaali pedestals,
   brass urns, pampas and tall grass, white lanterns, candles in glass and small spotlights.
   Local frame: origin at the rug centre-back on the ground, front (+Z) faces the guests.      */
const BW = 8, BH = 10, BZ = -3 // board
const POST_X = 6.3, POST_Z = -3.2, POST_H = 9.6
const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)

const mats = {
  rust: new THREE.MeshStandardMaterial({ color: '#a8452c', metalness: 0.45, roughness: 0.45 }),
  white: new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.6 }),
  velvet: new THREE.MeshStandardMaterial({ color: '#8a1212', roughness: 0.95 }),
  drumWood: new THREE.MeshStandardMaterial({ color: '#6b3a1f', roughness: 0.5 }),
  copper: new THREE.MeshStandardMaterial({ color: '#d89a6a', metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }),
  skin: new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 0.7 }),
  pampas: new THREE.MeshStandardMaterial({ color: '#ecdfc4', roughness: 0.95 }),
  brass: new THREE.MeshStandardMaterial({ color: '#b08a3e', metalness: 0.85, roughness: 0.38 }),
  darkUrn: new THREE.MeshStandardMaterial({ color: '#3a3328', metalness: 0.6, roughness: 0.45 }),
}

function buildBoard() {
  const body = xf(box(BW, BH, 0.3), { p: [0, BH / 2 + 0.15, BZ] })
  const face = new THREE.PlaneGeometry(BW - 0.02, BH - 0.02)
  face.translate(0, BH / 2 + 0.15, BZ + 0.16)
  // drum skin set into the board, with a wooden rim
  const DY = 5.6 // drum centre, between the title and the tagline
  const skin = xf(cyl(1, 1, 0.08, 40), { p: [0, DY, BZ + 0.2], r: [Math.PI / 2, 0, 0], s: [1, 1, 1.15] })
  const rim = xf(new THREE.TorusGeometry(1.05, 0.1, 10, 48), { p: [0, DY, BZ + 0.22], s: [1, 1.15, 1] })
  return { body, face, skin, rim }
}

function buildPosts() {
  const rust = [], copper = [], bulbs = []
  for (const s of [-1, 1]) {
    const x = s * POST_X
    rust.push(xf(cyl(0.14, 0.16, POST_H, 14), { p: [x, POST_H / 2, POST_Z] }))
    rust.push(lathe([[0, 0], [0.55, 0], [0.5, 0.2], [0.25, 0.5], [0.18, 1.2], [0, 1.2]], 18).translate(x, 0, POST_Z))
    // ornate bracket arms with scrolls
    for (const d of [-1, 1]) {
      rust.push(xf(cyl(0.05, 0.05, 1.5, 6), { p: [x + d * 0.75, 7.0, POST_Z], r: [0, 0, Math.PI / 2] }))
      rust.push(xf(new THREE.TorusGeometry(0.32, 0.04, 6, 18, Math.PI * 1.5), { p: [x + d * 0.85, 6.7, POST_Z], r: [0, 0, d > 0 ? 0 : Math.PI] }))
    }
    // gooseneck over the top, lamp hanging on the outer side
    const hx = x + s * 1.35
    rust.push(tubeAlong([new THREE.Vector3(x, POST_H - 0.1, POST_Z), new THREE.Vector3(x, POST_H + 0.6, POST_Z), new THREE.Vector3(x + s * 0.7, POST_H + 1.1, POST_Z), new THREE.Vector3(hx, POST_H + 0.6, POST_Z), new THREE.Vector3(hx, POST_H + 0.1, POST_Z)], 0.07, 30, 6))
    // scalloped shade and globe
    const shade = []
    for (let i = 0; i <= 12; i++) {
      const t = i / 12
      shade.push([0.05 + t * 0.85, -t * 0.35])
    }
    const sh = lathe(shade.map(([r, y]) => [r, y]), 40)
    const p = sh.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i))
      const rr = Math.hypot(p.getX(i), p.getZ(i))
      if (rr > 0.6) p.setY(i, p.getY(i) + 0.06 * Math.cos(a * 12))
    }
    safeNormals(sh)
    copper.push(sh.translate(hx, POST_H + 0.1, POST_Z))
    bulbs.push(xf(new THREE.SphereGeometry(0.42, 20, 14), { p: [hx, POST_H - 0.55, POST_Z] }))
  }
  return { rust: merge(rust), copper: merge(copper), bulb: merge(bulbs) }
}

/** Tablas: bayan (brass bowl, dark skin) and dayan (wooden drum, pale skin with a black centre). */
function buildProps() {
  const brass = [], wood = [], skin = [], black = [], jaali = [], glass = [], candle = [], flame = [], darkUrn = [], grass = [], pampas = []
  // jaali pedestals
  jaali.push(xf(box(1.5, 3.4, 1.5), { p: [-3.0, 1.7, -1.7] }))
  jaali.push(xf(box(1.3, 2.2, 1.3), { p: [-1.45, 1.1, -0.8] }))
  // bayan on the tall pedestal, tipped toward the guests
  const bowl = lathe([[0, 0], [0.35, 0], [0.62, 0.25], [0.68, 0.6], [0.55, 0.95], [0.5, 1.0]], 28)
  const ring = xf(new THREE.TorusGeometry(0.42, 0.09, 8, 28), { r: [Math.PI / 2, 0, 0] })
  const bTop = xf(cyl(0.5, 0.5, 0.03, 28), { p: [0, 1.0, 0] })
  const bEye = xf(cyl(0.2, 0.2, 0.035, 20), { p: [0, 1.01, 0] })
  const place = (g, p, r) => xf(g, { r, p })
  brass.push(place(bowl.clone(), [-3.0, 3.85, -1.7], [0.6, 0.3, 0]), place(ring.clone(), [-3.0, 3.6, -1.7], [0.6, 0.3, 0]))
  skin.push(place(bTop.clone(), [-3.0, 3.85, -1.7], [0.6, 0.3, 0]))
  black.push(place(bEye.clone(), [-3.0, 3.85, -1.7], [0.6, 0.3, 0]))
  // dayan on the short pedestal
  const drum = lathe([[0, 0], [0.38, 0], [0.45, 0.4], [0.42, 0.85], [0.36, 1.05]], 24)
  const dTop = xf(cyl(0.36, 0.36, 0.03, 24), { p: [0, 1.05, 0] })
  const dEye = xf(cyl(0.13, 0.13, 0.035, 18), { p: [0, 1.06, 0] })
  const straps = []
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    straps.push(xf(box(0.04, 1.0, 0.03), { p: [Math.cos(a) * 0.44, 0.52, Math.sin(a) * 0.44], r: [0, -a, 0] }))
  }
  const ring2 = xf(new THREE.TorusGeometry(0.38, 0.1, 8, 24), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0] })
  const dp = [-1.45, 2.55, -0.8], dr = [0.75, -0.4, 0]
  wood.push(place(drum, dp, dr))
  skin.push(place(dTop, dp, dr), place(merge(straps), dp, dr), place(ring2, dp, dr))
  black.push(place(dEye, dp, dr))
  // big brass urn and a dark urn on the wooden chest
  brass.push(lathe([[0, 0], [0.7, 0], [0.9, 0.3], [1.35, 1.3], [1.3, 2.2], [0.75, 2.8], [0.6, 3.0], [0.8, 3.3], [0.75, 3.4]], 32).translate(2.6, 0, -1.9))
  darkUrn.push(lathe([[0, 0], [0.45, 0], [0.75, 0.5], [0.85, 1.1], [0.6, 1.6], [0.7, 1.8]], 28).translate(-5.4, 1.45, -1.6))
  wood.push(xf(box(2.4, 1.45, 1.4), { p: [-5.4, 0.725, -1.6] }))
  for (const y of [0.4, 0.8, 1.15]) brass.push(xf(box(2.42, 0.05, 0.05), { p: [-5.4, y, -0.88] }))
  for (const x of [-6.1, -4.7]) for (const y of [0.6, 1.0]) brass.push(xf(new THREE.SphereGeometry(0.06, 8, 6), { p: [x, y, -0.86] }))
  // small brass vase front left
  brass.push(lathe([[0, 0], [0.3, 0], [0.38, 0.4], [0.2, 1.1], [0.32, 1.5]], 20).translate(-4.6, 0, 1.0))
  // brass pot of pampas, front right, with tall grass behind
  brass.push(lathe([[0, 0], [0.7, 0], [1.1, 0.4], [1.2, 0.9], [1.05, 1.3], [1.1, 1.4]], 30).translate(4.4, 0, 0.3))
  const r = rng(29)
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, lean = 0.2 + r() * 0.35, h = 2.6 + r() * 1.8
    const bx = 4.4 + Math.cos(a) * 0.3, bz = 0.3 + Math.sin(a) * 0.3
    const tip = [bx + Math.cos(a) * lean * h, 1.3 + h, bz + Math.sin(a) * lean * h]
    grass.push(tubeAlong([new THREE.Vector3(bx, 1.3, bz), new THREE.Vector3((bx + tip[0]) / 2, 1.3 + h * 0.55, (bz + tip[2]) / 2), new THREE.Vector3(...tip)], 0.025, 6, 3))
    const d = new THREE.Vector3(tip[0] - bx, h, tip[2] - bz).normalize()
    const plume = new THREE.SphereGeometry(1, 8, 6)
    plume.scale(0.17, 0.75, 0.17)
    plume.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d))
    pampas.push(plume.translate(...tip))
  }
  // tall straight grass rising from behind the brass urn
  const pos = []
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2, h = 4.5 + r() * 2.2, w = 0.04
    const bx = 3.6 + Math.cos(a) * 0.4, bz = -2.3 + Math.sin(a) * 0.3, lx = Math.cos(a) * 0.5, lz = Math.sin(a) * 0.3
    pos.push(bx - w, 0.5, bz, bx + w, 0.5, bz, bx + lx, 0.5 + h, bz + lz)
  }
  const blades = new THREE.BufferGeometry()
  blades.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  safeNormals(blades)
  // pillar candles in glass
  for (const [x, z, h] of [[-2.5, 1.7, 0.7], [-1.9, 2.0, 0.5], [1.4, 1.6, 0.75], [2.1, 1.95, 0.5]]) {
    glass.push(xf(cyl(0.26, 0.26, h + 0.35, 20, true), { p: [x, (h + 0.35) / 2, z] }))
    candle.push(xf(cyl(0.2, 0.2, h, 16), { p: [x, h / 2, z] }))
    flame.push(xf(new THREE.SphereGeometry(0.05, 8, 6), { p: [x, h + 0.08, z], s: [1, 2, 1] }))
  }
  // floral vase (glass) front centre-left
  glass.push(xf(cyl(0.35, 0.28, 1.4, 20, true), { p: [-0.6, 0.7, 0.3] }))
  // small spotlights aimed at the board
  const spots = []
  for (const [x, z] of [[-3.8, 2.7], [0.3, 2.3], [3.3, 2.8]]) {
    spots.push(xf(cyl(0.2, 0.22, 0.55, 16), { p: [x, 0.5, z], r: [-0.9, 0, 0] }))
    spots.push(xf(box(0.5, 0.06, 0.06), { p: [x, 0.25, z] }))
    spots.push(xf(cyl(0.03, 0.03, 0.35, 6), { p: [x, 0.17, z] }))
  }
  black.push(...spots)
  return {
    brass: merge(brass), drumWood: merge(wood), skin: merge(skin), black: merge(black), jaali: merge(jaali),
    glass: merge(glass), candle: merge(candle), flame: merge(flame), darkUrn: merge(darkUrn), grass: merge([...grass, blades]), pampas: merge(pampas),
  }
}

export function tablaFlora(F) {
  F.frame([TABLA.x, 0, TABLA.z], TABLA.rotY, () => {
    const r = rng(53)
    // orange-and-red arrangement in the dark urn, with amaranth spilling down
    F.dome([-5.4, 3.1, -1.6], [1.4, 1.3, 1.1], 150, { pal: 'sunset', size: [0.3, 0.46], leaves: 0.8, half: false })
    for (let i = 0; i < 7; i++) F.strand([-4.7 + r() * 0.5, 3.2, -1.2 + r() * 0.5], 1.8 + r() * 1.2, { pal: 'amaranth', size: 0.24, spacing: 0.18 })
    // arrangement in the glass vase and the small brass vase
    F.dome([-0.6, 1.55, 0.3], [1.0, 1.1, 0.9], 110, { pal: 'sunset', size: [0.28, 0.42], leaves: 1.0, half: false })
    for (let i = 0; i < 4; i++) F.strand([-0.2 + r() * 0.6, 2.9 + r() * 0.5, 0.3 + r() * 0.3], 1.0, { pal: 'amaranth', size: 0.2, spacing: 0.17 })
    F.dome([-4.6, 1.6, 1.0], [0.5, 0.6, 0.5], 26, { pal: 'sunset', size: [0.22, 0.32], leaves: 0.8, half: false })
    // greenery at the foot of the props
    F.dome([3.0, 0.1, 0.6], [0.9, 0.5, 0.7], 30, { pal: 'greens', size: [0.24, 0.32], leaves: 1.5 })
    F.dome([4.4, 1.3, 0.3], [0.9, 0.35, 0.9], 30, { pal: 'greens', size: [0.22, 0.3], leaves: 2 })
  })
}

export function TablaStation() {
  const board = useMemo(buildBoard, [])
  const posts = useMemo(buildPosts, [])
  const props = useMemo(buildProps, [])
  const m = useMemo(() => {
    const jaali = new THREE.MeshStandardMaterial({ map: jaaliTexture(), roughness: 0.6 })
    return {
      face: new THREE.MeshStandardMaterial({ map: tablaBoardTexture(), roughness: 0.75 }),
      rug: new THREE.MeshStandardMaterial({ map: persianRugTexture(), roughness: 0.95 }),
      jaali,
    }
  }, [])
  const lanterns = useMemo(() => [{ p: [-2.2, 0, 0.9] }, { p: [1.7, 0, 0.7] }], [])
  return (
    <group name="tabla-station" position={[TABLA.x, 0, TABLA.z]} rotation-y={TABLA.rotY}>
      <mesh geometry={board.body} material={mats.white} castShadow receiveShadow />
      <mesh geometry={board.face} material={m.face} />
      <mesh geometry={board.skin} material={mats.velvet} />
      <mesh geometry={board.rim} material={mats.drumWood} castShadow />
      <mesh geometry={posts.rust} material={mats.rust} castShadow />
      <mesh geometry={posts.copper} material={mats.copper} castShadow />
      <mesh geometry={posts.bulb} material={G.bulb} />
      <mesh position={[0, 0.03, 1.3]} rotation-x={-Math.PI / 2} material={m.rug} receiveShadow>
        <planeGeometry args={[12, 9]} />
      </mesh>
      <mesh geometry={props.jaali} material={m.jaali} castShadow receiveShadow />
      <mesh geometry={props.brass} material={mats.brass} castShadow />
      <mesh geometry={props.drumWood} material={M.wood} castShadow />
      <mesh geometry={props.skin} material={mats.skin} castShadow />
      <mesh geometry={props.black} material={M.black} castShadow />
      <mesh geometry={props.darkUrn} material={mats.darkUrn} castShadow />
      <mesh geometry={props.grass} material={M.grass} castShadow />
      <mesh geometry={props.pampas} material={mats.pampas} castShadow />
      <mesh geometry={props.glass} material={M.glass} />
      <mesh geometry={props.candle} material={M.cushionIvory} />
      <mesh geometry={props.flame} material={G.flame} />
      <Asset geo={lanternGeo(2.2)} items={lanterns} />
      <WarmLight position={[0, 6, 5]} intensity={70} distance={20} flicker={0.4} />
      {[-1, 1].map((s) => (
        <WarmLight key={s} position={[s * (POST_X + 1.35), POST_H - 0.6, POST_Z + 0.4]} intensity={18} distance={10} />
      ))}
    </group>
  )
}
