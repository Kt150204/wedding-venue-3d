import { useMemo } from 'react'
import { ovalChairGeo, sofaGeo } from '../three/assets'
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
/** Three straight rows of oval-back chairs either side of the aisle (embroidery alternates tree / peacock). */
export function chairItems() {
  const items = []
  for (const z of CHAIR_ROWS.z) for (const x of CHAIR_ROWS.x) for (const side of [-1, 1]) items.push({ p: [side * x, 0, z], ry: Math.PI })
  return items
}

export function Seating() {
  const sofas = useMemo(sofaItems, [])
  const chairs = useMemo(() => {
    const all = chairItems()
    // checkerboard across rows and seats (items run row → seat → side)
    const isTree = (i) => (Math.floor(i / 10) + Math.floor((i % 10) / 2)) % 2 === 0
    return { tree: all.filter((_, i) => isTree(i)), peacock: all.filter((_, i) => !isTree(i)) }
  }, [])
  return (
    <group name="guest-seating">
      <Asset geo={sofaGeo()} items={sofas} />
      <Asset geo={ovalChairGeo('tree')} items={chairs.tree} />
      <Asset geo={ovalChairGeo('peacock')} items={chairs.peacock} />
    </group>
  )
}
