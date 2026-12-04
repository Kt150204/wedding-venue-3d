import * as THREE from 'three'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Flora, fillInstances, flowerGeometry, leafGeometry } from '../three/flora'
import { M } from '../three/materials'
import { boundaryFlora } from './Environment'
import { stageFlora } from './MainStage'
import { cradleFlora } from './CradleStage'
import { tablaFlora } from './TablaStation'
import { cabanaFlora, featureTreeFlora } from './Lounge'
import { entranceFlora } from './Entrance'
import { viewCutterFlora } from './ViewCutter'
import { counterFlora, diningFlora } from './Dining'

const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 })

export function buildFlora() {
  const F = new Flora(7)
  boundaryFlora(F)
  stageFlora(F)
  cradleFlora(F)
  tablaFlora(F)
  cabanaFlora(F)
  featureTreeFlora(F)
  entranceFlora(F)
  viewCutterFlora(F)
  diningFlora(F)
  counterFlora(F)
  return F
}

/** Every bloom & leaf in the venue: two instanced draw calls. */
export function Flowers() {
  const flora = useMemo(buildFlora, [])
  const fRef = useRef()
  const lRef = useRef()
  const nF = flora.F.length / 10
  const nL = flora.L.length / 8
  useLayoutEffect(() => {
    fillInstances(flora, fRef.current, lRef.current)
    if (import.meta.env.DEV) console.info(`[venue] flowers: ${nF}, leaves: ${nL}`)
  }, [flora, nF, nL])
  return (
    <group name="florals">
      <instancedMesh ref={fRef} name="flowers" args={[flowerGeometry(), flowerMat, nF]} castShadow receiveShadow />
      <instancedMesh ref={lRef} name="leaves" args={[leafGeometry(), M.leaf, nL]} castShadow receiveShadow />
    </group>
  )
}
