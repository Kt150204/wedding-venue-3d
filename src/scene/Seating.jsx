import { useMemo } from 'react'
import { coverChairGeo, sideTableGeo, sofaGeo } from '../three/assets'
import { CHAIR_ROWS, SOFA_ARC } from '../config/layout'
import { Asset } from './common'

/* All seating faces the main stage (-Z); furniture is built facing +Z.
   Sofas sit on three arcs centred in front of the stage (client sketch): each faces the arc centre. */
function arcSpot(r, s, side) {
  const th = side * (s / r)
  return { p: [r * Math.sin(th), 0, SOFA_ARC.cz + r * Math.cos(th)], ry: th + Math.PI }
}
const sofaOffset = (i) => SOFA_ARC.aisle + 4.25 + i * SOFA_ARC.pitch // arc length from the aisle centre line

export function sofaItems() {
  const items = []
  for (const r of SOFA_ARC.radii) for (const side of [-1, 1]) for (let i = 0; i < SOFA_ARC.perSide; i++) items.push(arcSpot(r, sofaOffset(i), side))
  return items
}
/** Gold side tables in the gaps between neighbouring sofas. */
export function sofaTableItems() {
  const items = []
  for (const r of SOFA_ARC.radii) for (const side of [-1, 1]) for (let i = 0; i < SOFA_ARC.perSide - 1; i++) {
    const it = arcSpot(r + 0.3, sofaOffset(i + 0.5), side)
    items.push({ p: it.p })
  }
  return items
}
/** Three straight rows of sash chairs either side of the aisle. */
export function chairItems() {
  const items = []
  for (const z of CHAIR_ROWS.z) for (const x of CHAIR_ROWS.x) for (const side of [-1, 1]) items.push({ p: [side * x, 0, z], ry: Math.PI })
  return items
}

export function seatingFlora(F) {
  for (const it of sofaTableItems()) F.dome([it.p[0], 2.22, it.p[2]], [0.62, 0.55, 0.62], 34, { size: [0.22, 0.32], leaves: 0.4 })
}

export function Seating() {
  const sofas = useMemo(sofaItems, [])
  const tables = useMemo(sofaTableItems, [])
  const chairs = useMemo(chairItems, [])
  return (
    <group name="guest-seating">
      <Asset geo={sofaGeo()} items={sofas} />
      <Asset geo={sideTableGeo()} items={tables} />
      <Asset geo={coverChairGeo()} items={chairs} />
    </group>
  )
}
