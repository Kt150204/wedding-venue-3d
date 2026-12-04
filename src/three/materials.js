import * as THREE from 'three'
import {
  boucleTexture, floorTexture, goldSlatsTexture, goldStringsTexture, hedgeTexture, marbleTexture, rugTexture, runnerTexture,
} from './textures'

const std = (o) => new THREE.MeshStandardMaterial(o)

/* ------------------------------------------------------------------
   Glow materials: emissive LEDs, candles, bulbs.  Brightness is scaled
   by time of day (subtle in daylight, blooming at night).
------------------------------------------------------------------- */
const glowRegistry = []
let NIGHT = false
function applyGlow(m) {
  const { base, day, uniform } = m.userData.glow
  const k = NIGHT ? 1 : day
  if (uniform) m.uniforms.uGlow.value = k
  else m.color.setRGB(base[0] * k, base[1] * k, base[2] * k)
}
export function glow(r, g, b, { day = 0.35, opacity = 1, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false, side, transparent: opacity < 1, opacity })
  m.userData.glow = { base: [r, g, b], day }
  glowRegistry.push(m)
  applyGlow(m)
  return m
}
export function registerGlow(material, base, day = 0.35) {
  material.userData.glow = { base, day, uniform: true }
  glowRegistry.push(material)
  applyGlow(material)
  return material
}
export function setGlowLevel(night) {
  NIGHT = night
  for (const m of glowRegistry) applyGlow(m)
}

/* ---------------- Shared palette ---------------- */
export const M = {
  gold: std({ color: '#d8b25c', metalness: 1, roughness: 0.28 }),
  goldSatin: std({ color: '#caa457', metalness: 0.85, roughness: 0.42 }),
  goldDark: std({ color: '#a77d2c', metalness: 0.9, roughness: 0.35 }),
  silver: std({ color: '#e6e6e6', metalness: 1, roughness: 0.2 }),
  ivory: std({ color: '#f4ecdc', roughness: 0.55 }),
  ivoryGloss: std({ color: '#f3e9d4', roughness: 0.28 }),
  cream: std({ color: '#ecdfc4', roughness: 0.45 }),
  fabric: std({ color: '#f3ead8', roughness: 0.92 }),
  // curved lounge sofa: warm cream bouclé / jacquard (client reference)
  boucle: std({ map: boucleTexture(), bumpMap: boucleTexture(), bumpScale: 0.6, color: '#d8c4a3', roughness: 0.96 }),
  boucleLight: std({ map: boucleTexture(), bumpMap: boucleTexture(), bumpScale: 0.6, color: '#e2d1b4', roughness: 0.96 }),
  context: std({ color: '#e8e2d6', roughness: 0.9 }),
  contextRoof: std({ color: '#c9c3b8', roughness: 0.85 }),
  contextGlass: std({ color: '#5d6e78', roughness: 0.15, metalness: 0.4 }),
  // flat site ground layers draw in renderOrder without depth writes (no z-fighting from far away)
  paving: std({ color: '#bdb5a6', roughness: 0.95, depthWrite: false }),
  gravel: std({ color: '#a8977c', roughness: 1, depthWrite: false }),
  paint: std({ color: '#e9e4d8', roughness: 0.8, depthWrite: false }),
  pondLawn: std({ color: '#4b6a36', roughness: 0.95, depthWrite: false }),
  water: std({ color: '#3f7f95', roughness: 0.08, metalness: 0.2 }),
  shedRoof: std({ color: '#aeb3b6', roughness: 0.5, metalness: 0.6 }),
  screenWall: std({ color: '#efe6d4', roughness: 0.75 }),
  cover: std({ color: '#f7f3ea', roughness: 0.85 }),
  sash: std({ color: '#d9992e', roughness: 0.38, metalness: 0.35 }),
  cushionGreen: std({ color: '#8f9b3a', roughness: 0.75 }),
  cushionIvory: std({ color: '#efe2c4', roughness: 0.8 }),
  curtain: std({ color: '#f6e9c9', roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
  curtainSheer: std({ color: '#fbf3e2', roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }),
  canopy: std({ color: '#f1e1bd', roughness: 0.85, side: THREE.DoubleSide }),
  magenta: std({ color: '#c2185b', roughness: 0.4, metalness: 0.15, side: THREE.DoubleSide }),
  black: std({ color: '#141414', roughness: 0.55 }),
  blackGloss: std({ color: '#0d0d0f', roughness: 0.2, metalness: 0.3 }),
  speakerCone: std({ color: '#2a2a2a', roughness: 0.9 }),
  truss: std({ color: '#c9ccd1', metalness: 0.9, roughness: 0.35 }),
  wood: std({ color: '#5b3b22', roughness: 0.8 }),
  trunk: std({ color: '#4a3524', roughness: 0.95 }),
  leaf: std({ color: '#ffffff', roughness: 0.75, side: THREE.DoubleSide }),
  palm: std({ color: '#3f7d2b', roughness: 0.7, side: THREE.DoubleSide }),
  foliage: std({ color: '#4b6a36', roughness: 0.95 }),
  cloth: std({ color: '#f7f2e8', roughness: 0.82 }),
  plate: std({ color: '#ffffff', roughness: 0.25 }),
  glass: std({ color: '#dfe9ee', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false }),
  crystal: std({ color: '#ffffff', roughness: 0.05, metalness: 0.2, emissive: '#fff2d0', emissiveIntensity: 0.4 }),
  pot: std({ color: '#c9a24a', metalness: 0.9, roughness: 0.35 }),
  hedge: std({ map: hedgeTexture(), color: '#ffffff', roughness: 0.95 }),
  floor: std({ map: floorTexture(), roughness: 0.32, metalness: 0.02 }),
  rug: std({ map: rugTexture(), roughness: 0.9 }),
  runner: std({ map: runnerTexture(), roughness: 0.9 }),
  marble: std({ map: marbleTexture(), roughness: 0.22 }),
  strings: std({ map: goldStringsTexture(), emissiveMap: goldStringsTexture(), emissive: '#ffffff', emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.35 }),
  slats: std({ map: goldSlatsTexture(), emissiveMap: goldSlatsTexture(), emissive: '#ffffff', emissiveIntensity: 0.25, metalness: 0.7, roughness: 0.3 }),
  hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
}
M.slatsCounter = M.slats.clone()
M.slatsCounter.map = goldSlatsTexture().clone()
M.slatsCounter.map.repeat.set(12, 1)
M.slatsCounter.emissiveMap = M.slatsCounter.map
M.slatsCounter.map.needsUpdate = true

/* emissive-map materials also scale with time of day */
const emissiveRegistry = [
  [M.strings, 0.35, 0.9],
  [M.slats, 0.25, 0.75],
  [M.slatsCounter, 0.25, 0.8],
  [M.crystal, 0.4, 1.6],
]
export function setEmissiveLevel(night) {
  for (const [m, d, n] of emissiveRegistry) m.emissiveIntensity = night ? n : d
}

/* ---------------- Glow presets ---------------- */
export const G = {
  warm: glow(4.0, 2.6, 1.1, { day: 0.45 }),       // LED strips
  bulb: glow(5.0, 3.6, 1.8, { day: 0.5 }),        // bulbs, chandelier lamps
  flame: glow(6.0, 3.2, 0.9, { day: 0.7 }),       // candle flames
  lantern: glow(3.2, 2.0, 0.8, { day: 0.4 }),     // lantern glass
  purple: glow(2.4, 0.8, 4.2, { day: 0.5 }),      // DJ
  screen: glow(1.4, 1.4, 1.4, { day: 0.9 }),      // LED screen (uses map)
}
