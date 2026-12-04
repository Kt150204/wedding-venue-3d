import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import { useStore } from '../store'
import { COUNTER, CRADLE, KITCHEN, LAWN, SECTIONS, SECTION_BY_ID, STAGE, VIEW_CUTTER } from '../config/layout'

/* ---------------- Dimension line with label ---------------- */
function Dim({ a, b, label, ok, tick = [0, 0, 1] }) {
  const color = ok ? '#f3d27a' : '#ffffff'
  const t = tick.map((v) => v * 0.8)
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.4, (a[2] + b[2]) / 2]
  return (
    <group userData={{ noExport: true }}>
      <Line points={[a, b]} color={color} lineWidth={2.2} dashed={!ok} dashSize={1} gapSize={0.6} depthTest={false} renderOrder={10} />
      <Line points={[[a[0] - t[0], a[1], a[2] - t[2]], [a[0] + t[0], a[1], a[2] + t[2]]]} color={color} lineWidth={2.2} depthTest={false} />
      <Line points={[[b[0] - t[0], b[1], b[2] - t[2]], [b[0] + t[0], b[1], b[2] + t[2]]]} color={color} lineWidth={2.2} depthTest={false} />
      <Html position={mid} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <div className={'dim-tag' + (ok ? ' ok' : '')}>{label}</div>
      </Html>
    </group>
  )
}

const LABEL_Y = { stage: 24, cradle: 17, seating: 6, cabanas: 15, cabanas2: 11, dj: 13, dj2: 13, entrance: 19, pathway: 8, viewcutter: 21, dining: 7, buffet: 7, kitchen: 18, caravan: 15, tabla: 14 }

export function Labels() {
  const labels = useStore((s) => s.labels)
  const select = useStore((s) => s.select)
  if (!labels) return null
  const sz = STAGE.z
  // cradle dimension lines in its own (rotated) frame: local +Z = front, +X = the side without steps
  const cc = Math.cos(CRADLE.rotY), cs = Math.sin(CRADLE.rotY)
  const cl = (lx, y, lz) => [CRADLE.x + lx * cc + lz * cs, y, CRADLE.z - lx * cs + lz * cc]
  const crTick = [cs, 0, cc]
  const crTickX = [cc, 0, -cs]
  return (
    <group name="labels" userData={{ noExport: true }}>
      {/* verified */}
      <Dim a={[-30, 3.3, sz + 14.5]} b={[30, 3.3, sz + 14.5]} label="60 ft" ok />
      <Dim a={[33, 3.3, sz]} b={[33, 3.3, sz + 12]} label="12 ft" ok tick={[1, 0, 0]} />
      <Dim a={cl(-12, 2.5, 14.6)} b={cl(12, 2.5, 14.6)} label="24 ft" ok tick={crTick} />
      <Dim a={cl(13.5, 2.5, -10)} b={cl(13.5, 2.5, 10)} label="20 ft" ok tick={crTickX} />
      {/* party lawn — master plan */}
      <Dim a={[LAWN.xN - 4, 0.6, LAWN.zE]} b={[LAWN.xN - 4, 0.6, LAWN.zWN]} label="303 ft · north edge" ok tick={[1, 0, 0]} />
      <Dim a={[LAWN.xS + 4, 0.6, LAWN.zE]} b={[LAWN.xS + 4, 0.6, LAWN.zWS]} label="278 ft 5 in · south edge" ok tick={[1, 0, 0]} />
      <Dim a={[LAWN.xN, 0.6, LAWN.zE - 4]} b={[LAWN.xS, 0.6, LAWN.zE - 4]} label="135 ft 11 in · east edge" ok />
      <Dim a={[LAWN.xN, 0.6, LAWN.zWN + 4]} b={[LAWN.xS, 0.6, LAWN.zWS + 4]} label="135 ft 2 in · west edge" ok />
      <Dim a={[-KITCHEN.length / 2, 12.5, KITCHEN.zWall + KITCHEN.depth + 1.5]} b={[KITCHEN.length / 2, 12.5, KITCHEN.zWall + KITCHEN.depth + 1.5]} label="Kitchen shed 60 ft" ok />
      <Dim a={[KITCHEN.length / 2 + 2, 12.5, KITCHEN.zWall]} b={[KITCHEN.length / 2 + 2, 12.5, KITCHEN.zWall + KITCHEN.depth]} label="20 ft" ok tick={[1, 0, 0]} />
      {/* estimated */}
      <Dim a={[VIEW_CUTTER.x - VIEW_CUTTER.width / 2, 0.5, VIEW_CUTTER.z - 3.5]} b={[VIEW_CUTTER.x + VIEW_CUTTER.width / 2, 0.5, VIEW_CUTTER.z - 3.5]} label={`≈ ${VIEW_CUTTER.width} ft`} />
      <Dim a={[COUNTER.xLeft - 1.5, 0.5, COUNTER.zFront + 4]} b={[COUNTER.xRight + 1.5, 0.5, COUNTER.zFront + 4]} label={`≈ ${Math.round(COUNTER.xRight - COUNTER.xLeft + 3)} ft`} />
      {SECTIONS.map((s) => (
        <Html key={s.id} position={[s.center[0], LABEL_Y[s.id] ?? 8, s.center[1]]} center zIndexRange={[30, 0]}>
          <button className="sec-tag" onClick={() => select(s.id)}>
            <b>{s.short}</b>
            <span>{s.dims[0].v}{s.dims[1] ? ` · ${s.dims[1].v}` : ''}</span>
          </button>
        </Html>
      ))}
    </group>
  )
}

/* ---------------- Pulsing footprint around the selected section ---------------- */
export function SelectionRing() {
  const selected = useStore((s) => s.selected)
  const ref = useRef()
  const s = selected ? SECTION_BY_ID[selected] : null
  const pts = useMemo(() => {
    if (!s) return null
    const [cx, cz] = s.center
    const [w, d] = s.size
    const x0 = cx - w / 2 - 1, x1 = cx + w / 2 + 1, z0 = cz - d / 2 - 1, z1 = cz + d / 2 + 1
    return [[x0, 0.15, z0], [x1, 0.15, z0], [x1, 0.15, z1], [x0, 0.15, z1], [x0, 0.15, z0]]
  }, [s])
  useFrame((st) => {
    if (ref.current) ref.current.material.opacity = 0.55 + 0.4 * Math.sin(st.clock.elapsedTime * 3)
  })
  if (!pts) return null
  return <Line ref={ref} points={pts} color="#ffd36e" lineWidth={4} transparent userData={{ noExport: true }} />
}
