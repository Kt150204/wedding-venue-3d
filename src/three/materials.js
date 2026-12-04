import * as THREE from 'three'
import {
  boucleTexture, caneTexture, quiltTexture, silverRepousseTexture, embroideryTexture, damaskTexture, floorTexture, goldSlatsTexture, hedgeTexture,
  lotusBorderTexture, lotusFloorTexture, marbleTexture, pearlTexture, pichwaiTexture, rugTexture, runnerTexture,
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
  ivory: std({ color: '#e6d9bf', roughness: 0.55 }),
  ivoryGloss: std({ color: '#e7dbc2', roughness: 0.3 }),
  cream: std({ color: '#e1d1b2', roughness: 0.45 }),
  fabric: std({ color: '#f3ead8', roughness: 0.92 }),
  // curved lounge sofa: warm cream bouclé / jacquard (client reference)
  boucle: std({ map: boucleTexture(), bumpMap: boucleTexture(), bumpScale: 0.6, color: '#d8c4a3', roughness: 0.96 }),
  boucleLight: std({ map: boucleTexture(), bumpMap: boucleTexture(), bumpScale: 0.6, color: '#e2d1b4', roughness: 0.96 }),
  context: std({ color: '#c9c1b2', roughness: 0.9 }),
  contextRoof: std({ color: '#aaa397', roughness: 0.85 }),
  contextGlass: std({ color: '#5d6e78', roughness: 0.15, metalness: 0.4 }),
  // flat site ground layers draw in renderOrder without depth writes (no z-fighting from far away)
  paving: std({ color: '#9d968a', roughness: 0.95, depthWrite: false }),
  gravel: std({ color: '#8d7d65', roughness: 1, depthWrite: false }),
  paint: std({ color: '#cfc9bc', roughness: 0.8, depthWrite: false }),
  pondLawn: std({ color: '#4b6a36', roughness: 0.95, depthWrite: false }),
  water: std({ color: '#3f7f95', roughness: 0.08, metalness: 0.2 }),
  shedRoof: std({ color: '#aeb3b6', roughness: 0.5, metalness: 0.6 }),
  screenWall: std({ color: '#dccfb6', roughness: 0.75 }),
  cover: std({ color: '#ebe3d3', roughness: 0.85 }),
  cushionGreen: std({ color: '#8f9b3a', roughness: 0.75 }),
  cushionIvory: std({ color: '#efe2c4', roughness: 0.8 }),
  curtain: std({ color: '#f6e9c9', roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
  curtainSheer: std({ color: '#fbf3e2', roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }),
  canopy: std({ color: '#e8d6ae', roughness: 0.85, side: THREE.DoubleSide }),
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
  cloth: std({ color: '#ece4d4', roughness: 0.82 }),
  plate: std({ color: '#ffffff', roughness: 0.25 }),
  glass: std({ color: '#dfe9ee', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false }),
  crystal: std({ color: '#ffffff', roughness: 0.05, metalness: 0.2, emissive: '#fff2d0', emissiveIntensity: 0.4 }),
  pot: std({ color: '#c9a24a', metalness: 0.9, roughness: 0.35 }),
  hedge: std({ map: hedgeTexture(), color: '#ffffff', roughness: 0.95 }),
  floor: std({ map: floorTexture(), roughness: 0.32, metalness: 0.02 }),
  rug: std({ map: rugTexture(), roughness: 0.9 }),
  runner: std({ map: runnerTexture(), roughness: 0.9 }),
  marble: std({ map: marbleTexture(), roughness: 0.22 }),
  slats: std({ map: goldSlatsTexture(), emissiveMap: goldSlatsTexture(), emissive: '#ffffff', emissiveIntensity: 0.25, metalness: 0.7, roughness: 0.3 }),
  // ring dining table & fan-back chairs (client reference)
  tableTop: std({ color: '#f6f3ec', roughness: 0.3 }),
  leather: std({ color: '#f3eee4', roughness: 0.45 }),
  // cradle stage (client reference): painted mint stage, jungle backdrop, green garland poles, cane chairs
  mintPaint: std({ color: '#b5d6c3', roughness: 0.6 }),
  lotusFloor: std({ map: lotusFloorTexture(), roughness: 0.45 }),
  lotusBorder: std({ map: lotusBorderTexture(), roughness: 0.6 }),
  pichwai: std({ map: pichwaiTexture(), roughness: 0.85 }),
  poleGreen: std({ color: '#5f8c55', roughness: 0.55 }),
  grass: std({ color: '#7f9a4c', roughness: 0.7, side: THREE.DoubleSide }),
  caneWeave: std({ map: caneTexture(), roughness: 0.8, side: THREE.DoubleSide }),
  caneFrame: std({ color: '#c08f55', roughness: 0.55 }),
  // main stage centrepiece (client reference): sage damask sheers, pearl sculpture
  damask: std({ map: damaskTexture(), roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.94 }),
  pearl: std({ color: '#f7f4ee', map: pearlTexture(), bumpMap: pearlTexture(), bumpScale: 2.5, roughness: 0.3, metalness: 0.05 }),
  // silver cradle (client reference): embossed silver, quilted lavender lining
  silverCarved: std({ color: '#f4f4f7', map: silverRepousseTexture(), bumpMap: silverRepousseTexture(), bumpScale: 4, metalness: 0.5, roughness: 0.36, emissive: '#2a2a2e', emissiveIntensity: 0.6 }),
  lavenderQuilt: std({ map: quiltTexture(), bumpMap: quiltTexture(), bumpScale: 2, roughness: 0.85 }),
  // ceremony chairs (client reference): limed oak frame, cream velvet, embroidered oval backs
  oak: std({ color: '#cfae82', roughness: 0.62 }),
  velvetCream: std({ color: '#efe6d6', roughness: 0.88 }),
  embroideryTree: std({ map: embroideryTexture('tree'), roughness: 0.85 }),
  embroideryPeacock: std({ map: embroideryTexture('peacock'), roughness: 0.85 }),
  // caravan
  caravan: std({ color: '#f4f2ee', roughness: 0.22, metalness: 0.15 }),
  tyre: std({ color: '#1b1b1b', roughness: 0.85 }),
  hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
}
M.slatsCounter = M.slats.clone()
M.slatsCounter.map = goldSlatsTexture().clone()
M.slatsCounter.map.repeat.set(12, 1)
M.slatsCounter.emissiveMap = M.slatsCounter.map
M.slatsCounter.map.needsUpdate = true

/* emissive-map materials also scale with time of day */
const emissiveRegistry = [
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
