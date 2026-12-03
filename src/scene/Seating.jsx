import { useMemo } from 'react'
import { coverChairGeo, sideTableGeo, sofaGeo } from '../three/assets'
import { CHAIR_ARC, SOFA_ROWS, SOFA_TABLE_X, SOFA_X } from '../config/layout'
import { Asset } from './common'

/* All seating faces the main stage (-Z), so furniture (built facing +Z) is rotated by PI. */
export function sofaItems() {
  const items = []
  for (const z of SOFA_ROWS) for (const x of SOFA_X) items.push({ p: [x, 0, z], ry: Math.PI + (x < 0 ? -0.04 : 0.04) })
  return items
}
export function sofaTableItems() {
  const items = []
  for (const z of SOFA_ROWS) for (const x of SOFA_TABLE_X) items.push({ p: [x, 0, z + 0.2] })
  return items
}
export function chairItems() {
  const { cx, cz, radii, perSide, pitch, aisle } = CHAIR_ARC
  const items = []
  radii.forEach((r, row) => {
    for (const side of [-1, 1]) {
      for (let i = 0; i < perSide[row]; i++) {
        const arcLen = aisle + 1 + i * pitch
        const th = side * (arcLen / r)
        items.push({ p: [cx + r * Math.sin(th), 0, cz + r * Math.cos(th)], ry: th + Math.PI })
      }
    }
  })
  return items
}
export const aisleTableItems = () => CHAIR_ARC.radii.map((r) => ({ p: [0, 0, CHAIR_ARC.cz + r + 0.4], s: 0.75 }))

export function seatingFlora(F) {
  for (const it of sofaTableItems()) F.dome([it.p[0], 2.22, it.p[2]], [0.62, 0.55, 0.62], 34, { size: [0.22, 0.32], leaves: 0.4 })
  for (const it of aisleTableItems()) F.dome([0, 1.68, it.p[2]], [0.48, 0.42, 0.48], 24, { size: [0.2, 0.28], leaves: 0.4 })
}

export function Seating() {
  const sofas = useMemo(sofaItems, [])
  const tables = useMemo(sofaTableItems, [])
  const chairs = useMemo(chairItems, [])
  const aisle = useMemo(aisleTableItems, [])
  return (
    <group name="guest-seating">
      <Asset geo={sofaGeo()} items={sofas} />
      <Asset geo={sideTableGeo()} items={tables} />
      <Asset geo={coverChairGeo()} items={chairs} />
      <Asset geo={sideTableGeo()} items={aisle} />
    </group>
  )
}
