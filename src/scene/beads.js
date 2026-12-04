import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/* Shared pieces for the bead-string installations (main stage feathers, view cutter peacocks). */

/** Low-poly round bead (icosahedron with shared, smoothed normals). */
export function roundBead(r) {
  const g = new THREE.IcosahedronGeometry(r, 0)
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  const w = mergeVertices(g)
  w.computeVertexNormals()
  return w
}
export const BEAD = roundBead(0.11)
export const BEAD_S = roundBead(0.06)

export const beadMat = (color, emissive, k = 0.25) =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: k, roughness: 0.25, metalness: 0.15 })
export const BEAD_MATS = {
  pearl: beadMat('#ffffff', '#c9c3b4', 0.55),
  gold: new THREE.MeshStandardMaterial({ color: '#e2bf6e', emissive: '#6b4d12', emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.7 }),
  c2: beadMat('#46b04f', '#174d1a'),
  c3: beadMat('#f2c331', '#6a4c06'),
  c4: beadMat('#2f97c4', '#0b3a52'),
  c5: beadMat('#1e3f94', '#0a1640'),
}

/** Capsule between two points. */
export function capsule(a, b, r) {
  const d = b.clone().sub(a)
  const g = new THREE.CapsuleGeometry(r, Math.max(0.01, d.length()), 6, 14)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
  const m = a.clone().add(b).multiplyScalar(0.5)
  return g.translate(m.x, m.y, m.z)
}
