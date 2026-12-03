import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Environment, Lightformer, Stars } from '@react-three/drei'
import { useStore } from '../store'
import { M, setEmissiveLevel, setGlowLevel } from '../three/materials'
import { grassTexture } from '../three/textures'
import { lanternGeo, treeGeo } from '../three/assets'
import { cyl, merge, rng, xf } from '../three/util'
import { ENTRANCE, RUNNER, VENUE } from '../config/layout'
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
    uSun: { value: new THREE.Vector3(-0.75, 0.42, 0.65).normalize() },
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

export function Atmosphere({ shadowSize = 2048 }) {
  const night = useStore((s) => s.night)
  const { scene, gl } = useThree()
  useEffect(() => {
    setGlowLevel(night)
    setEmissiveLevel(night)
    scene.fog = new THREE.Fog(night ? '#0b111b' : '#d9e2e6', night ? 420 : 480, night ? 1100 : 1500)
    scene.background = new THREE.Color(night ? '#05080f' : '#bcd3e4')
    const u = skyMat.uniforms
    u.uTop.value.set(night ? '#03060d' : '#5d93cf')
    u.uHorizon.value.set(night ? '#1a2130' : '#dfe9ee')
    u.uGlow.value.set(night ? '#5a3a20' : '#ffe2b0')
    u.uSunAmt.value = night ? 0.25 : 1
    gl.shadowMap.needsUpdate = true
  }, [night, scene, gl])

  const sun = night ? [70, 170, -60] : [-120, 150, 110]
  return (
    <>
      <mesh material={skyMat} userData={{ noExport: true }} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[1400, 32, 16]} />
      </mesh>
      {night && <Stars radius={900} depth={200} count={2500} factor={18} saturation={0} fade speed={0.4} />}
      <hemisphereLight args={[night ? '#40507e' : '#e3efff', night ? '#0e2214' : '#4d5a3a', night ? 0.55 : 0.95]} />
      <directionalLight
        position={sun}
        intensity={night ? 0.45 : 2.9}
        color={night ? '#a9bcff' : '#fff0d6'}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-camera-near={10}
        shadow-camera-far={520}
        shadow-bias={-0.0004}
        shadow-normalBias={0.06}
      />
      <Environment resolution={128} frames={1} environmentIntensity={night ? 0.3 : 0.85}>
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

export function Ground() {
  const labels = useStore((s) => s.labels)
  const lawn = useMemo(() => {
    const t = grassTexture(true).clone()
    t.repeat.set((VENUE.xMax - VENUE.xMin + 8) / 16, (VENUE.zMax - VENUE.zMin + 8) / 16)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: '#aebc9c', envMapIntensity: 0.4 })
  }, [])
  const outer = useMemo(() => {
    const t = grassTexture(false).clone()
    t.repeat.set(140, 140)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: '#97a589', envMapIntensity: 0.3 })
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
  const runnerLanterns = useMemo(() => {
    const items = []
    for (let x = RUNNER.x0 + 4; x < RUNNER.x1 - 2; x += 6.5)
      for (const s of [-1, 1]) items.push({ p: [x, 0, RUNNER.z + s * (RUNNER.width / 2 + 0.9)] })
    return items
  }, [])
  const trees = useMemo(() => {
    const r = rng(23)
    const items = []
    let tries = 0
    while (items.length < 46 && tries++ < 2000) {
      const a = r() * Math.PI * 2
      const d = 120 + r() * 160
      const x = Math.cos(a) * d * 1.05, z = Math.sin(a) * d
      if (x > VENUE.xMin - 14 && x < VENUE.xMax + 14 && z > VENUE.zMin - 14 && z < VENUE.zMax + 14) continue
      if (items.some((t) => Math.hypot(t.p[0] - x, t.p[2] - z) < 22)) continue
      items.push({ p: [x, 0, z], ry: r() * 6.28, s: 0.8 + r() * 0.6 })
    }
    return items
  }, [])
  return (
    <group name="ground">
      <mesh name="outer-ground" material={outer} rotation-x={-Math.PI / 2} position={[0, -0.04, 0]} receiveShadow userData={{ noExport: true }}>
        <planeGeometry args={[2600, 2600]} />
      </mesh>
      <mesh
        name="lawn"
        material={lawn}
        rotation-x={-Math.PI / 2}
        position={[0, 0, (VENUE.zMin + VENUE.zMax) / 2]}
        receiveShadow
        onClick={(e) => {
          // walkthrough: tap the lawn to walk there
          if (useStore.getState().mode !== 'walk' || e.delta > 8) return
          useStore.setState({ cmd: { type: 'walkTo', p: e.point.toArray(), t: Date.now() } })
        }}
      >
        <planeGeometry args={[VENUE.xMax - VENUE.xMin + 8, VENUE.zMax - VENUE.zMin + 8]} />
      </mesh>
      <mesh name="aisle-runner" geometry={runner[0]} material={runner[1]} position={[(RUNNER.x0 + RUNNER.x1) / 2, 0.04, RUNNER.z]} receiveShadow />
      <Asset geo={lanternGeo(1.6)} items={runnerLanterns} />
      <Asset geo={treeGeo()} items={trees} receiveShadow={false} castShadow={false} noExport />
      {labels && (
        <gridHelper args={[130, 13, '#fff6d8', '#fff6d8']} position={[0, 0.08, 2]} userData={{ noExport: true }}>
          <meshBasicMaterial attach="material" color="#fff6d8" transparent opacity={0.28} depthWrite={false} />
        </gridHelper>
      )}
    </group>
  )
}

/* ================= Decorative floral boundary ================= */
const HEDGE_H = 2.6
const HEDGE_W = 1.6
function boundarySegments() {
  const { xMin, xMax, zMin, zMax } = VENUE
  const [g0, g1] = ENTRANCE.gap
  return [
    [[xMin, zMin], [xMax, zMin]],
    [[xMin, zMax], [xMax, zMax]],
    [[xMin, zMin], [xMin, zMax]],
    [[xMax, zMin], [xMax, g0]],
    [[xMax, g1], [xMax, zMax]],
  ]
}

export function boundaryFlora(F) {
  for (const [[x0, z0], [x1, z1]] of boundarySegments()) {
    F.band([x0, HEDGE_H + 0.05, z0], [x1, HEDGE_H + 0.05, z1], 2.6, HEDGE_W * 0.9, { size: [0.36, 0.55], leaves: 0.25, height: 0.35 })
  }
  // corner urns
  const { xMin, xMax, zMin, zMax } = VENUE
  for (const [x, z] of [[xMin + 2.5, zMin + 2.5], [xMax - 2.5, zMin + 2.5], [xMin + 2.5, zMax - 2.5], [xMax - 2.5, zMax - 2.5]]) {
    F.dome([x, 4.6, z], [2.2, 1.8, 2.2], 150, { size: [0.4, 0.62], leaves: 0.4 })
  }
}

export function Boundary() {
  const { walls, posts, lights, urnItems } = useMemo(() => {
    const walls = []
    const posts = []
    const pts = []
    for (const [[x0, z0], [x1, z1]] of boundarySegments()) {
      const len = Math.hypot(x1 - x0, z1 - z0)
      const along = x0 !== x1
      walls.push({ geo: boxUV(along ? len + HEDGE_W : HEDGE_W, HEDGE_H, along ? HEDGE_W : len + HEDGE_W), p: [(x0 + x1) / 2, HEDGE_H / 2, (z0 + z1) / 2] })
      // lamp posts every ~20 ft
      const n = Math.max(1, Math.round(len / 20))
      for (let i = 0; i <= n; i++) {
        const t = i / n
        const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t
        const inx = x <= VENUE.xMin + 0.1 ? 1.6 : x >= VENUE.xMax - 0.1 ? -1.6 : 0
        const inz = z <= VENUE.zMin + 0.1 ? 1.6 : z >= VENUE.zMax - 0.1 ? -1.6 : 0
        if (Math.abs(inx) && Math.abs(inz)) continue // corners hold urns
        posts.push({ p: [x + inx, 0, z + inz] })
      }
      // fairy lights: top string + scalloped inner string
      const steps = Math.round(len * 3)
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t
        const off = along ? [0, (z0 < 0 ? 1 : -1) * (HEDGE_W / 2 + 0.05)] : [(x0 < 0 ? 1 : -1) * (HEDGE_W / 2 + 0.05), 0]
        pts.push(x, HEDGE_H + 0.55 + Math.random() * 0.2, z)
        const sc = Math.abs(Math.sin((t * len * Math.PI) / 5))
        pts.push(x + off[0], HEDGE_H - 0.15 - sc * 0.9, z + off[1])
      }
    }
    const { xMin, xMax, zMin, zMax } = VENUE
    const urnItems = [[xMin + 2.5, zMin + 2.5], [xMax - 2.5, zMin + 2.5], [xMin + 2.5, zMax - 2.5], [xMax - 2.5, zMax - 2.5]].map(([x, z]) => ({ p: [x, 0, z] }))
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
        <mesh key={i} geometry={w.geo} material={M.hedge} position={w.p} castShadow receiveShadow />
      ))}
      <Asset geo={postGeo} items={posts} />
      <Asset geo={lanternGeo(1.3)} items={lanternOnPost} />
      <Asset geo={urnGeo} items={urnItems} />
      <FairyLights positions={lights} size={0.7} />
    </group>
  )
}
