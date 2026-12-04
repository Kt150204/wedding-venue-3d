import * as THREE from 'three'
import { useMemo } from 'react'
import { G, M } from '../three/materials'
import { signTexture } from '../three/textures'
import { columnGeo, lanternGeo } from '../three/assets'
import { box, cyl, merge, rbox, tubeAlong, xf } from '../three/util'
import { ENTRANCE, ENTRANCES } from '../config/layout'
import { Asset, WarmLight } from './common'

/* ======================= Entrance arches (main + inner) =======================
   Local frame: origin at the arch centre on the ground, +Z = direction guests walk. */
const OPEN = ENTRANCE.opening // 14
const AR = OPEN / 2 // arch radius
const SPRING = 9 // springing height of the arch
const archPts = (r, n = 40, z = 0) => {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (Math.PI * i) / n
    pts.push(new THREE.Vector3(Math.cos(a) * r, SPRING + Math.sin(a) * r, z))
  }
  return pts
}

function buildEntrance() {
  // D-shaped landing floor
  const s = new THREE.Shape()
  s.moveTo(-9.5, -5)
  s.lineTo(9.5, -5)
  s.lineTo(9.5, 1)
  s.absarc(0, 1, 9.5, 0, Math.PI, false)
  s.lineTo(-9.5, -5)
  const floor = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 48 })
  floor.rotateX(Math.PI / 2)
  floor.translate(0, 0.35, 0)
  const ledPts = []
  for (let i = 0; i <= 48; i++) {
    const a = (Math.PI * i) / 48
    ledPts.push(new THREE.Vector3(Math.cos(a) * 9.55, 0.25, 1 + Math.sin(a) * 9.55))
  }
  const gold = [
    tubeAlong(archPts(AR, 48), 0.3, 80, 10),
    ...[-1, 1].map((sx) => xf(rbox(1.8, 3.2, 1.8, 0.1), { p: [sx * 9.6, 1.6, 6.2] })),
    ...[-1, 1].map((sx) => xf(new THREE.LatheGeometry([[0, 0], [0.9, 0], [0.5, 0.3], [0.45, 0.9], [1.0, 1.5], [1.3, 2.1], [0, 2.0]].map(([x, y]) => new THREE.Vector2(x, y)), 24), { p: [sx * 9.6, 3.2, 6.2] })),
  ]
  // welcome easel
  const easel = merge([
    xf(cyl(0.06, 0.06, 6, 6), { p: [-0.8, 3, 0], r: [0.12, 0, 0.12] }),
    xf(cyl(0.06, 0.06, 6, 6), { p: [0.8, 3, 0], r: [0.12, 0, -0.12] }),
    xf(cyl(0.06, 0.06, 6, 6), { p: [0, 3, -0.7], r: [-0.2, 0, 0] }),
    xf(box(2.6, 0.12, 0.3), { p: [0, 2.0, 0.35] }),
  ])
  return { floor, led: tubeAlong(ledPts, 0.06, 80, 5), gold: merge(gold), easel }
}

export function entranceFlora(F) {
  for (const E of ENTRANCES) F.frame([E.x, 0, E.z], E.rotY, () => {
    F.garland(archPts(AR + 0.2, 40), 1100, 1.6, { up: 0.15, size: [0.42, 0.64], leaves: 0.3 })
    // fringe of jasmine & rose strings inside the arch
    for (let i = 1; i < 26; i++) {
      const a = Math.PI - (Math.PI * i) / 26
      const x = Math.cos(a) * (AR - 1.1)
      const y = SPRING + Math.sin(a) * (AR - 1.1)
      const len = 2.2 + (1 - Math.sin(a)) * 3.5
      F.strand([x, y, 0.2], len, { alt: 'rose', spacing: 0.28 })
    }
    // pillar foot bouquets and urns
    for (const sx of [-1, 1]) {
      F.dome([sx * AR, 0.35, 0.6], [1.8, 2.4, 1.8], 160, { size: [0.42, 0.6] })
      F.dome([sx * 9.6, 5.1, 6.2], [1.9, 1.7, 1.9], 170, { size: [0.4, 0.6], leaves: 0.45 })
    }
  })
}

export function Entrance() {
  const g = useMemo(buildEntrance, [])
  const sign = useMemo(() => new THREE.MeshStandardMaterial({ map: signTexture('Welcome', 'to the celebration'), roughness: 0.6 }), [])
  return ENTRANCES.map((E) => (
    <group key={E.id} name={'entrance-' + E.id} position={[E.x, 0, E.z]} rotation-y={E.rotY}>
      <mesh geometry={g.floor} material={M.floor} receiveShadow castShadow />
      <mesh geometry={g.led} material={G.warm} />
      <mesh geometry={g.gold} material={M.gold} castShadow />
      <Asset geo={columnGeo(SPRING, 0.55)} items={ARCH_COLS} />
      {E.sign && (
        <group position={[-6.2, 0.35, 8.5]} rotation-y={0.5}>
          <mesh geometry={g.easel} material={M.gold} castShadow />
          <mesh position={[0, 3.5, 0.42]} rotation-x={-0.12} material={sign} castShadow>
            <boxGeometry args={[2.6, 3.25, 0.08]} />
          </mesh>
        </group>
      )}
      <Asset geo={lanternGeo(2.2)} items={ENT_LANTERNS} />
      <WarmLight position={[0, 12, 6]} intensity={110} distance={32} />
    </group>
  ))
}
const ARCH_COLS = [{ p: [-AR, 0.35, 0] }, { p: [AR, 0.35, 0] }]
const ENT_LANTERNS = [{ p: [-3.6, 0.35, 8.2] }, { p: [3.6, 0.35, 8.2] }]
