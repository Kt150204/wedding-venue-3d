import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Environment, Lightformer, Stars } from '@react-three/drei'
import { useStore } from '../store'
import { M, setEmissiveLevel, setGlowLevel } from '../three/materials'
import { grassTexture } from '../three/textures'
import { lanternGeo, treeGeo } from '../three/assets'
import { cyl, merge, rng, xf } from '../three/util'
import { WEST_GAP, KITCHEN, LAWN, LAWN_CENTER, LAWN_POLY, PATHWAY, RUNNER, lawnWestZ } from '../config/layout'
import { Asset, FairyLights, Inst } from './common'

/* ================= Sky, sun, fog, reflections ================= */
/* Gradient sky dome (day & night) — NaN-safe and cheap on mobile GPUs. */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    uTop: { value: new THREE.Color('#5d93cf') },
    uHorizon: { value: new THREE.Color('#dfe9ee') },
    uGlow: { value: new THREE.Color('#ffe2b0') },
    uSun: { value: new THREE.Vector3(0.6, 0.42, 0.62).normalize() },
    uSunAmt: { value: 1 },
  },
  vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uSun; uniform float uSunAmt; varying vec3 vP;
    void main(){
      vec3 d = normalize(vP + vec3(0.0, 1e-3, 0.0));
      float h = clamp(d.y, 0.0, 1.0);
      vec3 c = mix(uHorizon, uTop, pow(h + 1e-4, 0.55));
      float s = clamp(dot(d, uSun), 0.0, 1.0);
      c += uGlow * (pow(s, 8.0) * 0.35 + pow(s, 200.0) * 1.2) * uSunAmt;
      c = mix(c, uHorizon * 0.92, clamp(-d.y * 4.0, 0.0, 1.0));
      gl_FragColor = vec4(max(c, vec3(0.0)), 1.0);
    }`,
})

/* Reflection environment dome: bright sky above, warm horizon, lawn-green below → metals read as real gold/silver. */
const envDomeMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec3 vP; void main(){ vec3 d = normalize(vP); float y = d.y;
    vec3 top = vec3(0.92,0.95,1.0); vec3 hor = vec3(0.95,0.86,0.70); vec3 gnd = vec3(0.22,0.30,0.14);
    vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y,0.0,1.0),0.6)) : mix(hor*0.8, gnd, clamp(-y*3.0,0.0,1.0));
    gl_FragColor = vec4(c, 1.0); }`,
})

/* sun from the south-west (+X = south, +Z = west), aimed at the middle of the long lawn */
const SUN_TARGET = new THREE.Object3D()
SUN_TARGET.position.set(0, 0, LAWN_CENTER[1])
SUN_TARGET.updateMatrixWorld()
const SUN_DAY = new THREE.Vector3(0.6, 0.62, 0.5).normalize()
const SUN_NIGHT = new THREE.Vector3(0.3, 0.85, -0.42).normalize()
const SHADOW_HALF = 172 // covers the whole 303-ft lawn

export function Atmosphere({ shadowSize = 2048 }) {
  const night = useStore((s) => s.night)
  const { scene, gl } = useThree()
  useEffect(() => {
    setGlowLevel(night)
    setEmissiveLevel(night)
    scene.fog = new THREE.Fog(night ? '#0b111b' : '#c6d4de', night ? 520 : 700, night ? 1300 : 2100)
    scene.background = new THREE.Color(night ? '#05080f' : '#a9c3d8')
    const u = skyMat.uniforms
    u.uTop.value.set(night ? '#03060d' : '#4f86c4')
    u.uHorizon.value.set(night ? '#1a2130' : '#cddbe5')
    u.uGlow.value.set(night ? '#5a3a20' : '#ffe2b0')
    u.uSunAmt.value = night ? 0.25 : 1
    // daylight is graded down so ivory, white chairs and paving don't glare on bright phone screens
    gl.toneMappingExposure = night ? 1 : 0.8
    gl.shadowMap.needsUpdate = true
  }, [night, scene, gl])

  const sun = SUN_TARGET.position.clone().addScaledVector(night ? SUN_NIGHT : SUN_DAY, 330).toArray()
  return (
    <>
      <mesh material={skyMat} userData={{ noExport: true }} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[1700, 32, 16]} />
      </mesh>
      {night && <Stars radius={1000} depth={200} count={2500} factor={18} saturation={0} fade speed={0.4} />}
      <hemisphereLight args={[night ? '#40507e' : '#dce8f7', night ? '#0e2214' : '#4d5a3a', night ? 0.55 : 0.72]} />
      <directionalLight
        position={sun}
        target={SUN_TARGET}
        intensity={night ? 0.45 : 2.35}
        color={night ? '#a9bcff' : '#fff0d6'}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-SHADOW_HALF}
        shadow-camera-right={SHADOW_HALF}
        shadow-camera-top={SHADOW_HALF}
        shadow-camera-bottom={-SHADOW_HALF}
        shadow-camera-near={60}
        shadow-camera-far={640}
        shadow-bias={-0.0004}
        shadow-normalBias={0.09}
      />
      <Environment resolution={128} frames={1} environmentIntensity={night ? 0.3 : 0.7}>
        <mesh material={envDomeMat} scale={50}>
          <sphereGeometry args={[1, 32, 16]} />
        </mesh>
        <Lightformer form="rect" intensity={2.2} color="#fff4e0" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffd9a0" position={[-6, 1, -3]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.0} color="#ffe6c0" position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#a8c8ff" position={[0, 1, 7]} rotation-y={Math.PI} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#3d6b2a" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
    </>
  )
}

/* ================= Ground, aisle runner, trees ================= */
function boxUV(w, h, d, scale = 4) {
  const g = new THREE.BoxGeometry(w, h, d)
  const uv = g.attributes.uv
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k
    uv.setXY(i, (uv.getX(i) * dims[f][0]) / scale, (uv.getY(i) * dims[f][1]) / scale)
  }
  return g
}

/** Flat ground polygon from venue-frame [x, z] points (UVs in feet). */
function groundPoly(pts) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))
  const g = new THREE.ShapeGeometry(s)
  g.rotateX(-Math.PI / 2)
  return g
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
/** Lawn outline grown outward by `pad` ft (the hedge sits on the plan line). */
function lawnOutline(pad) {
  const k = pad / Math.cos(Math.atan2(LAWN.zWN - LAWN.zWS, LAWN.xS - LAWN.xN))
  return [
    [LAWN.xN - pad, LAWN.zE - pad],
    [LAWN.xS + pad, LAWN.zE - pad],
    [LAWN.xS + pad, LAWN.zWS + k],
    [LAWN.xN - pad, LAWN.zWN + k],
  ]
}

/* Site context from the master plan (approximate footprints; heights estimated) */
const BUS_PARKING = rect(LAWN.xS + 4, LAWN.zE + 2, LAWN.xS + 101, LAWN.zWS - 4) // 26,960 sq.ft
const POND = { x0: -189.8, x1: -92.2, z0: -35.9, z1: -5.5 }
const BUILDINGS = [
  // [x0, z0, x1, z1, height, name]
  [-366, 6.2, -120.7, 163.3, 32, 'Convention hall 160×250'],
  [-366, 199.7, -121, 249.9, 14, 'Kitchen & service wing'],
  [-113.3, 100.3, -86.8, 162.6, 12, 'Toilets & rooms block'],
  [-284.7, -84.3, -189.5, 6.3, 20, 'Entrance lobby & portico'],
]

export function Ground() {
  const labels = useStore((s) => s.labels)
  const lawnGeo = useMemo(() => groundPoly(lawnOutline(1.5)), [])
  const lawn = useMemo(() => {
    const t = grassTexture(true).clone()
    t.repeat.set(1 / 16, 1 / 16)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: '#aebc9c', envMapIntensity: 0.4 })
  }, [])
  const outer = useMemo(() => {
    const t = grassTexture(false).clone()
    t.repeat.set(160, 160)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: '#97a589', envMapIntensity: 0.3, depthWrite: false })
  }, [])
  const runner = useMemo(() => {
    const len = RUNNER.x1 - RUNNER.x0
    const g = new THREE.PlaneGeometry(RUNNER.width, len)
    g.rotateX(-Math.PI / 2)
    g.rotateY(Math.PI / 2)
    const m = M.runner.clone()
    m.map = M.runner.map.clone()
    m.map.repeat.set(1, len / RUNNER.width)
    m.map.needsUpdate = true
    return [g, m, len]
  }, [])
  const pathway = useMemo(() => {
    const len = PATHWAY.z1 - PATHWAY.z0
    const g = new THREE.PlaneGeometry(PATHWAY.width, len)
    g.rotateX(-Math.PI / 2)
    const m = M.runner.clone()
    m.map = M.runner.map.clone()
    m.map.repeat.set(1, len / PATHWAY.width)
    m.map.needsUpdate = true
    return [g, m]
  }, [])
  const runnerLanterns = useMemo(() => {
    const items = []
    for (let x = RUNNER.x0 + 4; x < RUNNER.x1 - 4; x += 6.5)
      for (const s of [-1, 1]) items.push({ p: [x, 0, RUNNER.z + s * (RUNNER.width / 2 + 0.9)] })
    for (let z = PATHWAY.lanterns[0]; z <= PATHWAY.lanterns[1] + 0.1; z += (PATHWAY.lanterns[1] - PATHWAY.lanterns[0]) / 9)
      for (const s of [-1, 1]) items.push({ p: [PATHWAY.x + s * (PATHWAY.width / 2 + 0.9), 0, z] })
    return items
  }, [])
  const trees = useMemo(() => {
    const r = rng(23)
    const items = []
    // tree line along the site boundary beyond the bus parking (south) and the west service road
    for (let z = -40; z < 225; z += 21) items.push({ p: [LAWN.xS + 112 + r() * 4, 0, z + r() * 6], ry: r() * 6.28, s: 0.85 + r() * 0.35 })
    for (let t = 0.04; t < 1; t += 0.085) {
      const x = LAWN.xN + t * (LAWN.xS - LAWN.xN)
      items.push({ p: [x + r() * 4, 0, lawnWestZ(x) + 36 + r() * 5], ry: r() * 6.28, s: 0.85 + r() * 0.35 })
    }
    // loose woodland beyond the site
    let tries = 0
    while (items.length < 90 && tries++ < 4000) {
      const x = -520 + r() * 900, z = -380 + r() * 900
      if (x > -400 && x < 190 && z > -200 && z < 300) continue
      if (items.some((t) => Math.hypot(t.p[0] - x, t.p[2] - z) < 26)) continue
      items.push({ p: [x, 0, z], ry: r() * 6.28, s: 0.8 + r() * 0.6 })
    }
    return items
  }, [])
  const grid = useMemo(() => {
    // 10-ft grid clipped to the lawn (labels mode)
    const pts = []
    for (let x = Math.ceil(LAWN.xN / 10) * 10; x <= LAWN.xS; x += 10) pts.push(x, 0, LAWN.zE, x, 0, lawnWestZ(x))
    for (let z = LAWN.zE + 10; z < LAWN.zWN; z += 10) {
      const xEnd = z <= LAWN.zWS ? LAWN.xS : LAWN.xN + ((z - LAWN.zWN) / (LAWN.zWS - LAWN.zWN)) * (LAWN.xS - LAWN.xN)
      pts.push(LAWN.xN, 0, z, xEnd, 0, z)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  return (
    <group name="ground">
      <mesh name="outer-ground" material={outer} rotation-x={-Math.PI / 2} position={[0, -0.06, 0]} renderOrder={-5} receiveShadow userData={{ noExport: true }}>
        <planeGeometry args={[3200, 3200]} />
      </mesh>
      <mesh
        name="lawn"
        geometry={lawnGeo}
        material={lawn}
        receiveShadow
        onClick={(e) => {
          // walkthrough: tap the lawn to walk there
          if (useStore.getState().mode !== 'walk' || e.delta > 8) return
          useStore.setState({ cmd: { type: 'walkTo', p: e.point.toArray(), t: Date.now() } })
        }}
      />
      <mesh name="aisle-runner" geometry={runner[0]} material={runner[1]} position={[(RUNNER.x0 + RUNNER.x1) / 2, 0.04, RUNNER.z]} receiveShadow />
      <mesh name="pathway-runner" geometry={pathway[0]} material={pathway[1]} position={[PATHWAY.x, 0.04, (PATHWAY.z0 + PATHWAY.z1) / 2]} receiveShadow />
      <Asset geo={lanternGeo(1.6)} items={runnerLanterns} />
      <Asset geo={treeGeo()} items={trees} receiveShadow={false} castShadow={false} noExport />
      {labels && (
        <lineSegments geometry={grid} position={[0, 0.08, 0]} userData={{ noExport: true }}>
          <lineBasicMaterial color="#fff6d8" transparent opacity={0.3} depthWrite={false} />
        </lineSegments>
      )}
    </group>
  )
}

/* ================= Site context (master plan) — not exported ================= */
export function SiteContext() {
  const paving = useMemo(() => groundPoly(rect(-400, -190, 190, 300)), [])
  const bus = useMemo(() => groundPoly(BUS_PARKING), [])
  const pond = useMemo(() => groundPoly(rect(POND.x0, POND.z0, POND.x1, POND.z1)), [])
  const pondLawn = useMemo(() => groundPoly(rect(POND.x0 - 3, -60, POND.x1 + 6, 1)), [])
  const stripes = useMemo(() => {
    // bus bays (12 ft wide) painted along the parking
    const quads = []
    const [x0, z0] = BUS_PARKING[0], x1 = BUS_PARKING[1][0], z1 = BUS_PARKING[2][1]
    for (let z = z0 + 6; z < z1 - 6; z += 12)
      for (const xa of [x0 + 8, x1 - 46]) {
        const q = new THREE.PlaneGeometry(38, 0.4)
        q.rotateX(-Math.PI / 2)
        q.translate(xa + 19, 0, z)
        quads.push(q)
      }
    return merge(quads)
  }, [])
  const blocks = useMemo(
    () =>
      BUILDINGS.map(([x0, z0, x1, z1, h, name]) => ({
        name,
        p: [(x0 + x1) / 2, h / 2, (z0 + z1) / 2],
        size: [x1 - x0, h, z1 - z0],
        roof: [(x0 + x1) / 2, h + 0.4, (z0 + z1) / 2],
        roofSize: [x1 - x0 - 2, 0.8, z1 - z0 - 2],
        glass: x1 > -125 ? { p: [x1 + 0.15, h * 0.55, (z0 + z1) / 2], size: [0.3, h * 0.42, (z1 - z0) * 0.86] } : null,
      })),
    [],
  )
  return (
    <group name="site-context" userData={{ noExport: true }}>
      <mesh geometry={paving} material={M.paving} position={[0, -0.03, 0]} renderOrder={-4} receiveShadow />
      <mesh geometry={bus} material={M.gravel} position={[0, -0.015, 0]} renderOrder={-3} receiveShadow />
      <mesh geometry={stripes} material={M.paint} position={[0, -0.01, 0]} renderOrder={-2} />
      <mesh geometry={pondLawn} material={M.pondLawn} position={[0, -0.01, 0]} renderOrder={-3} />
      <mesh geometry={pond} material={M.water} position={[0, 0.02, 0]} />
      {blocks.map((b) => (
        <group key={b.name} name={b.name}>
          <mesh material={M.context} position={b.p}>
            <boxGeometry args={b.size} />
          </mesh>
          <mesh material={M.contextRoof} position={b.roof}>
            <boxGeometry args={b.roofSize} />
          </mesh>
          {b.glass && (
            <mesh material={M.contextGlass} position={b.glass.p}>
              <boxGeometry args={b.glass.size} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

/* ================= Kitchen shed + 15-ft screen wall (from plan) ================= */
export function KitchenShed() {
  const { zWall, depth, length, wallLength, wallHeight, shedHeight } = KITCHEN
  const T = 0.75
  const pilasters = useMemo(() => Array.from({ length: wallLength / 10 + 1 }, (_, i) => -wallLength / 2 + i * 10), [wallLength])
  return (
    <group name="kitchen-shed" position={[KITCHEN.x, 0, 0]}>
      {/* screen wall: lawn face on the plan line */}
      <mesh material={M.screenWall} position={[0, wallHeight / 2, zWall + T / 2]} castShadow receiveShadow>
        <boxGeometry args={[wallLength, wallHeight, T]} />
      </mesh>
      <mesh material={M.ivory} position={[0, wallHeight + 0.15, zWall + T / 2]} castShadow>
        <boxGeometry args={[wallLength + 0.6, 0.3, T + 0.5]} />
      </mesh>
      <mesh material={M.ivory} position={[0, 0.4, zWall - 0.1]} receiveShadow>
        <boxGeometry args={[wallLength + 0.2, 0.8, 0.3]} />
      </mesh>
      {/* shed body + metal roof behind the wall */}
      <mesh material={M.context} position={[0, (shedHeight - 1) / 2, zWall + T + (depth - T) / 2]} castShadow receiveShadow>
        <boxGeometry args={[length, shedHeight - 1, depth - T]} />
      </mesh>
      {/* roof overhangs the back and sides only — never through the screen wall */}
      <mesh material={M.shedRoof} position={[0, shedHeight - 0.2, zWall + T + 0.1 + (depth + 0.9 - T) / 2]} castShadow>
        <boxGeometry args={[length + 2, 0.3, depth + 0.9 - T]} />
      </mesh>
      {/* pilasters every 10 ft give the 80-ft wall an architectural rhythm */}
      {pilasters.map((x) => (
        <mesh key={x} material={M.ivory} position={[x, wallHeight / 2, zWall - 0.15]} castShadow receiveShadow>
          <boxGeometry args={[1.1, wallHeight, 0.3]} />
        </mesh>
      ))}
    </group>
  )
}

/* ================= Decorative floral boundary ================= */
const HEDGE_H = 2.6
const HEDGE_W = 1.6
const [lcx, lcz] = LAWN_CENTER
/** End of the main-entrance gap on the slanted west edge (measured from the south-west corner). */
const GAP_END = (() => {
  const [, , sw, nw] = LAWN_POLY
  const t = WEST_GAP / Math.hypot(nw[0] - sw[0], nw[1] - sw[1])
  return [sw[0] + (nw[0] - sw[0]) * t, sw[1] + (nw[1] - sw[1]) * t]
})()
/** Hedge runs along the lawn outline; one gap in the west edge by the south-west corner for the main entrance arch. */
function boundarySegments() {
  const [ne, se, sw, nw] = LAWN_POLY
  return [
    [ne, se],
    [se, sw],
    [GAP_END, nw],
    [nw, ne],
  ]
}
/** Unit inward normal (toward the lawn centre) of a segment. */
function inward([x0, z0], [x1, z1]) {
  const len = Math.hypot(x1 - x0, z1 - z0)
  let nx = -(z1 - z0) / len, nz = (x1 - x0) / len
  if ((lcx - x0) * nx + (lcz - z0) * nz < 0) (nx = -nx), (nz = -nz)
  return [nx, nz]
}
/** Urn spots: 2.5 ft in from each corner along both edges. */
function cornerSpots() {
  return LAWN_POLY.map((c, i) => {
    const a = LAWN_POLY[(i + 3) % 4], b = LAWN_POLY[(i + 1) % 4]
    const da = Math.hypot(a[0] - c[0], a[1] - c[1]), db = Math.hypot(b[0] - c[0], b[1] - c[1])
    return [c[0] + ((a[0] - c[0]) / da + (b[0] - c[0]) / db) * 2.5, c[1] + ((a[1] - c[1]) / da + (b[1] - c[1]) / db) * 2.5]
  })
}

// urns on every corner except the south-west one (it sits in the entrance gap), plus one at the gap's hedge end
function urnSpots() {
  const [, , , nw] = LAWN_POLY
  const len = Math.hypot(nw[0] - GAP_END[0], nw[1] - GAP_END[1])
  const dx = (nw[0] - GAP_END[0]) / len, dz = (nw[1] - GAP_END[1]) / len
  const [nx, nz] = inward(GAP_END, nw)
  return [...cornerSpots().filter((_, i) => i !== 2), [GAP_END[0] + (dx + nx) * 2.5, GAP_END[1] + (dz + nz) * 2.5]]
}

export function boundaryFlora(F) {
  for (const [[x0, z0], [x1, z1]] of boundarySegments()) {
    F.band([x0, HEDGE_H + 0.05, z0], [x1, HEDGE_H + 0.05, z1], 2.6, HEDGE_W * 0.9, { size: [0.36, 0.55], leaves: 0.25, height: 0.35 })
  }
  for (const [x, z] of urnSpots()) F.dome([x, 4.6, z], [2.2, 1.8, 2.2], 150, { size: [0.4, 0.62], leaves: 0.4 })
}

export function Boundary() {
  const { walls, posts, lights, urnItems } = useMemo(() => {
    const walls = []
    const posts = []
    const pts = []
    const corners = cornerSpots()
    for (const [a, b] of boundarySegments()) {
      const [x0, z0] = a, [x1, z1] = b
      const len = Math.hypot(x1 - x0, z1 - z0)
      const [nx, nz] = inward(a, b)
      walls.push({ geo: boxUV(len + HEDGE_W, HEDGE_H, HEDGE_W), p: [(x0 + x1) / 2, HEDGE_H / 2, (z0 + z1) / 2], ry: Math.atan2(-(z1 - z0), x1 - x0) })
      // lamp posts every ~20 ft, just inside the hedge
      const n = Math.max(1, Math.round(len / 20))
      for (let i = 0; i <= n; i++) {
        const t = i / n
        const x = x0 + (x1 - x0) * t + nx * 1.6, z = z0 + (z1 - z0) * t + nz * 1.6
        if (corners.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 6)) continue // corners hold urns
        posts.push({ p: [x, 0, z] })
      }
      // fairy lights: top string + scalloped inner string
      const steps = Math.round(len * 3)
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t
        pts.push(x, HEDGE_H + 0.55 + Math.random() * 0.2, z)
        const sc = Math.abs(Math.sin((t * len * Math.PI) / 5))
        pts.push(x + nx * (HEDGE_W / 2 + 0.05), HEDGE_H - 0.15 - sc * 0.9, z + nz * (HEDGE_W / 2 + 0.05))
      }
    }
    const urnItems = urnSpots().map(([x, z]) => ({ p: [x, 0, z] }))
    return { walls, posts, lights: new Float32Array(pts), urnItems }
  }, [])
  const postGeo = useMemo(() => ({ gold: merge([xf(cyl(0.12, 0.16, 6, 10), { p: [0, 3, 0] }), xf(cyl(0.45, 0.5, 0.2, 16), { p: [0, 0.1, 0] })]) }), [])
  const lanternOnPost = useMemo(() => posts.map((it) => ({ p: [it.p[0], 6, it.p[2]] })), [posts])
  const urnGeo = useMemo(
    () => ({
      gold: merge([
        new THREE.LatheGeometry([[0, 0], [1.2, 0], [1.2, 0.3], [0.7, 0.5], [0.5, 2.2], [0.8, 2.6], [1.6, 3.4], [1.9, 4.2], [0, 4.0]].map(([x, y]) => new THREE.Vector2(x, y)), 28),
      ]),
    }),
    [],
  )
  return (
    <group name="boundary">
      {walls.map((w, i) => (
        <mesh key={i} geometry={w.geo} material={M.hedge} position={w.p} rotation-y={w.ry} castShadow receiveShadow />
      ))}
      <Asset geo={postGeo} items={posts} />
      <Asset geo={lanternGeo(1.3)} items={lanternOnPost} />
      <Asset geo={urnGeo} items={urnItems} />
      <FairyLights positions={lights} size={0.7} />
    </group>
  )
}
