import * as THREE from 'three'
import { rng } from './util'

// All textures are generated procedurally on <canvas> — zero network requests, instant on mobile.
const cache = new Map()
const memo = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function tex(c, { repeat = [1, 1], srgb = true, aniso = 8, mip = true } = {}) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = aniso
  t.generateMipmaps = mip
  t.needsUpdate = true
  return t
}

const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`

/* ---------------- Lawn ---------------- */
export const grassTexture = (striped = false) =>
  memo('grass' + striped, () => {
    const S = 512
    const [c, g] = canvas(S, S)
    const r = rng(striped ? 11 : 12)
    g.fillStyle = striped ? '#4a7535' : '#466e33'
    g.fillRect(0, 0, S, S)
    if (striped) {
      // mowed lawn stripes (two tiles per stripe pair)
      g.fillStyle = 'rgba(255,255,220,0.045)'
      g.fillRect(0, 0, S / 2, S)
    }
    for (let i = 0; i < 26000; i++) {
      const x = r() * S
      const y = r() * S
      const l = 18 + r() * 22
      g.strokeStyle = hsl(80 + r() * 30, 28 + r() * 22, l, 0.55)
      g.lineWidth = 0.6 + r() * 0.8
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 5)
      g.stroke()
    }
    // soft blotches for natural variation
    for (let i = 0; i < 60; i++) {
      const x = r() * S, y = r() * S, rad = 20 + r() * 60
      const gr = g.createRadialGradient(x, y, 0, x, y, rad)
      gr.addColorStop(0, r() > 0.5 ? 'rgba(20,45,10,0.10)' : 'rgba(150,190,90,0.07)')
      gr.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = gr
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    }
    return tex(c)
  })

/* ---------------- Hedge (boundary) ---------------- */
export const hedgeTexture = () =>
  memo('hedge', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    const r = rng(5)
    g.fillStyle = '#1f4419'
    g.fillRect(0, 0, S, S)
    for (let i = 0; i < 2600; i++) {
      const x = r() * S, y = r() * S
      g.fillStyle = hsl(95 + r() * 30, 40 + r() * 25, 14 + r() * 22, 0.9)
      g.beginPath()
      g.ellipse(x, y, 2 + r() * 4, 1.2 + r() * 2, r() * Math.PI, 0, Math.PI * 2)
      g.fill()
    }
    return tex(c)
  })

/* ---------------- Bouclé / jacquard upholstery (lounge sofas) ----------------
   Near-white so the material colour sets the tone; faint tone-on-tone swirls
   plus fine loop noise read as the textured cream fabric of the sofa reference. */
export const boucleTexture = () =>
  memo('boucle', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    const r = rng(41)
    g.fillStyle = '#f2efe9'
    g.fillRect(0, 0, S, S)
    // fine bouclé loops
    for (let i = 0; i < 16000; i++) {
      const x = r() * S, y = r() * S
      g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(120,100,80,0.08)'
      g.beginPath()
      g.arc(x, y, 0.8 + r() * 1.4, 0, Math.PI * 2)
      g.fill()
    }
    // tone-on-tone jacquard swirls (drawn 3x3 so the tile wraps seamlessly)
    g.lineCap = 'round'
    for (let i = 0; i < 70; i++) {
      const x = r() * S, y = r() * S, rad = 10 + r() * 22, a0 = r() * 6.28, sweep = 2.4 + r() * 2.6
      g.strokeStyle = `rgba(150,128,100,${0.06 + r() * 0.06})`
      g.lineWidth = 1.4 + r() * 1.2
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        g.beginPath()
        g.arc(x + ox, y + oy, rad, a0, a0 + sweep)
        g.arc(x + ox + Math.cos(a0 + sweep) * rad * 0.55, y + oy + Math.sin(a0 + sweep) * rad * 0.55, rad * 0.45, a0 + sweep + Math.PI, a0 + sweep + Math.PI + 2.6, true)
        g.stroke()
      }
    }
    return tex(c, { repeat: [1, 1] })
  })

/* ---------------- Stage floor (ivory stone tiles) ---------------- */
export const floorTexture = () =>
  memo('floor', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    const r = rng(9)
    g.fillStyle = '#f1e7d2'
    g.fillRect(0, 0, S, S)
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(190,165,120,${0.05 + r() * 0.08})`
      g.lineWidth = 0.5 + r() * 1.5
      g.beginPath()
      let x = r() * S, y = r() * S
      g.moveTo(x, y)
      for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y) }
      g.stroke()
    }
    g.strokeStyle = 'rgba(176,140,80,0.55)'
    g.lineWidth = 2
    for (let i = 0; i <= 2; i++) {
      g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, S); g.stroke()
      g.beginPath(); g.moveTo(0, i * 256); g.lineTo(S, i * 256); g.stroke()
    }
    return tex(c, { repeat: [1 / 8, 1 / 8] }) // 1 tile = 4 ft (uv units are feet)
  })

/* ---------------- Rug (cradle & cabanas) ---------------- */
export const rugTexture = () =>
  memo('rug', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    g.fillStyle = '#f3e6cc'
    g.fillRect(0, 0, S, S)
    const gold = '#b98b3a'
    g.strokeStyle = gold
    g.lineWidth = 10
    g.strokeRect(18, 18, S - 36, S - 36)
    g.lineWidth = 3
    g.strokeRect(40, 40, S - 80, S - 80)
    g.fillStyle = 'rgba(185,139,58,0.18)'
    g.fillRect(40, 40, S - 80, S - 80)
    // border motifs
    g.fillStyle = gold
    for (let i = 0; i < 16; i++) {
      const t = 50 + (i * (S - 100)) / 15
      for (const [x, y] of [[t, 29], [t, S - 29], [29, t], [S - 29, t]]) {
        g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill()
      }
    }
    // central mandala
    g.translate(S / 2, S / 2)
    for (let ring = 0; ring < 4; ring++) {
      const n = 8 + ring * 4
      const rad = 40 + ring * 38
      for (let i = 0; i < n; i++) {
        g.save()
        g.rotate((i / n) * Math.PI * 2)
        g.fillStyle = ring % 2 ? '#c97f86' : gold
        g.beginPath()
        g.ellipse(rad, 0, 16 - ring * 2, 6, 0, 0, Math.PI * 2)
        g.fill()
        g.restore()
      }
    }
    g.fillStyle = '#c97f86'
    g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fill()
    g.setTransform(1, 0, 0, 1, 0, 0)
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- Gold slats (side panels / counter fascia) ---------------- */
export const goldSlatsTexture = () =>
  memo('goldSlats', () => {
    const W = 256, H = 64
    const [c, g] = canvas(W, H)
    for (let x = 0; x < W; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0)
      gr.addColorStop(0, '#6b4f1a')
      gr.addColorStop(0.35, '#f2d488')
      gr.addColorStop(0.6, '#c9a24a')
      gr.addColorStop(1, '#5c4314')
      g.fillStyle = gr
      g.fillRect(x, 0, 16, H)
    }
    return tex(c)
  })

/* ---------------- LED screen content: enchanted forest ---------------- */
export const ledForestTexture = () =>
  memo('led', () => {
    const W = 1024, H = 576
    const [c, g] = canvas(W, H)
    const r = rng(33)
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#04150f')
    sky.addColorStop(0.55, '#0e3a24')
    sky.addColorStop(1, '#06180f')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    // glow behind shrine
    const glow = g.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, 360)
    glow.addColorStop(0, 'rgba(255,220,140,0.95)')
    glow.addColorStop(0.25, 'rgba(160,220,120,0.45)')
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, W, H)
    // tree layers
    for (let layer = 0; layer < 3; layer++) {
      g.fillStyle = ['#0b2c1a', '#082114', '#041009'][layer]
      for (let i = 0; i < 16; i++) {
        const x = r() * W
        if (Math.abs(x - W / 2) < 120 - layer * 20) continue
        const w = 40 + r() * 70, h = 220 + r() * 260 + layer * 40
        g.beginPath()
        g.moveTo(x - w, H * 0.72)
        g.quadraticCurveTo(x - w * 0.3, H * 0.72 - h * 0.6, x, H * 0.72 - h)
        g.quadraticCurveTo(x + w * 0.3, H * 0.72 - h * 0.6, x + w, H * 0.72)
        g.fill()
        g.fillRect(x - 6, H * 0.6, 12, H)
      }
    }
    // shrine arch
    g.fillStyle = '#ffe7a8'
    g.beginPath()
    g.moveTo(W / 2 - 40, H * 0.7)
    g.lineTo(W / 2 - 40, H * 0.52)
    g.arc(W / 2, H * 0.52, 40, Math.PI, 0)
    g.lineTo(W / 2 + 40, H * 0.7)
    g.fill()
    g.fillStyle = '#fff7da'
    g.beginPath(); g.arc(W / 2, H * 0.58, 16, 0, Math.PI * 2); g.fill()
    // lake & reflection
    const lake = g.createLinearGradient(0, H * 0.72, 0, H)
    lake.addColorStop(0, '#0d3b3a')
    lake.addColorStop(1, '#03100e')
    g.fillStyle = lake
    g.fillRect(0, H * 0.72, W, H * 0.28)
    const refl = g.createLinearGradient(0, H * 0.72, 0, H)
    refl.addColorStop(0, 'rgba(255,225,150,0.75)')
    refl.addColorStop(1, 'rgba(255,225,150,0)')
    g.fillStyle = refl
    g.beginPath()
    g.moveTo(W / 2 - 50, H * 0.72); g.lineTo(W / 2 + 50, H * 0.72); g.lineTo(W / 2 + 160, H); g.lineTo(W / 2 - 160, H)
    g.fill()
    // fireflies / stars
    for (let i = 0; i < 260; i++) {
      const x = r() * W, y = r() * H * 0.9, rad = 0.6 + r() * 2.4
      const gr = g.createRadialGradient(x, y, 0, x, y, rad * 4)
      gr.addColorStop(0, 'rgba(255,250,200,0.95)')
      gr.addColorStop(1, 'rgba(255,240,160,0)')
      g.fillStyle = gr
      g.fillRect(x - rad * 4, y - rad * 4, rad * 8, rad * 8)
    }
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- Aisle runner ---------------- */
export const runnerTexture = () =>
  memo('runner', () => {
    const W = 256, H = 256
    const [c, g] = canvas(W, H)
    g.fillStyle = '#f5ecda'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#c59b45'
    g.fillRect(0, 0, 18, H)
    g.fillRect(W - 18, 0, 18, H)
    g.fillStyle = '#e8a6b6'
    for (let y = 16; y < H; y += 64) {
      g.beginPath(); g.arc(W / 2, y + 16, 10, 0, Math.PI * 2); g.fill()
    }
    return tex(c)
  })

/* ---------------- Marble counter top ---------------- */
export const marbleTexture = () =>
  memo('marble', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    const r = rng(3)
    g.fillStyle = '#f6f1e7'
    g.fillRect(0, 0, S, S)
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = `rgba(170,150,120,${0.08 + r() * 0.12})`
      g.lineWidth = 0.6 + r() * 1.2
      g.beginPath()
      let x = r() * S, y = r() * S
      g.moveTo(x, y)
      for (let k = 0; k < 5; k++) { x += (r() - 0.3) * 90; y += (r() - 0.5) * 50; g.lineTo(x, y) }
      g.stroke()
    }
    return tex(c, { repeat: [0.25, 0.25] })
  })

/* ---------------- Sign (text) ---------------- */
export const signTexture = (text, sub = '') =>
  memo('sign' + text + sub, () => {
    const W = 512, H = 640
    const [c, g] = canvas(W, H)
    g.fillStyle = '#f7efdf'
    g.fillRect(0, 0, W, H)
    g.strokeStyle = '#c59b45'
    g.lineWidth = 12
    g.strokeRect(18, 18, W - 36, H - 36)
    g.lineWidth = 2
    g.strokeRect(38, 38, W - 76, H - 76)
    g.fillStyle = '#8a6a22'
    g.textAlign = 'center'
    g.font = 'italic 600 104px "Cormorant Garamond", Georgia, serif'
    g.fillText(text, W / 2, H / 2 - 10)
    g.font = '500 26px "Jost", Arial, sans-serif'
    g.fillText(sub.toUpperCase().split('').join(' '), W / 2, H / 2 + 60)
    // floral corners
    for (const [x, y] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#e98aa5' : '#f6d36b'
        g.beginPath(); g.arc(x + Math.cos(i) * 14, y + Math.sin(i * 1.7) * 14, 9, 0, Math.PI * 2); g.fill()
      }
    }
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- Wide name board (activity cabanas) ---------------- */
export const bannerTexture = (text, sub = '') =>
  memo('banner' + text + sub, () => {
    const W = 1024, H = 272
    const [c, g] = canvas(W, H)
    const bg = g.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#fbf4e6')
    bg.addColorStop(1, '#f1e4c8')
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    g.strokeStyle = '#c59b45'
    g.lineWidth = 14
    g.strokeRect(10, 10, W - 20, H - 20)
    g.lineWidth = 2.5
    g.strokeRect(30, 30, W - 60, H - 60)
    g.fillStyle = '#7d5a14'
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    let fs = 112
    do {
      g.font = `italic 600 ${fs}px "Cormorant Garamond", Georgia, serif`
      fs -= 4
    } while (g.measureText(text).width > W - 170 && fs > 40)
    g.fillText(text, W / 2, sub ? 150 : 170)
    if (sub) {
      g.font = '500 30px "Jost", Arial, sans-serif'
      g.fillStyle = '#9b7a33'
      g.fillText(sub.toUpperCase().split('').join(' '), W / 2, 215)
    }
    // floral sprays at both ends
    for (const x of [74, W - 74]) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2
        g.fillStyle = ['#e98aa5', '#f6c445', '#d94f7a'][i % 3]
        g.beginPath(); g.arc(x + Math.cos(a) * 20, H / 2 + Math.sin(a) * 30, 11, 0, Math.PI * 2); g.fill()
      }
      g.fillStyle = '#c59b45'
      g.beginPath(); g.arc(x, H / 2, 10, 0, Math.PI * 2); g.fill()
    }
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- Mehndi design board (henna mandala on cream) ---------------- */
export const mehndiTexture = () =>
  memo('mehndi', () => {
    const W = 512, H = 640
    const [c, g] = canvas(W, H)
    g.fillStyle = '#f6ecd8'
    g.fillRect(0, 0, W, H)
    g.strokeStyle = '#c59b45'
    g.lineWidth = 12
    g.strokeRect(14, 14, W - 28, H - 28)
    const ink = '#6b3a17'
    g.strokeStyle = ink
    g.fillStyle = ink
    const cx = W / 2, cy = 270
    g.lineWidth = 4
    for (const r of [30, 62, 120, 182]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke() }
    g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill()
    // petal rings
    const petals = (r0, r1, n, w) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca
        g.beginPath()
        g.moveTo(cx + ca * r0, cy + sa * r0)
        g.quadraticCurveTo(cx + ca * (r0 + r1) / 2 + px * w, cy + sa * (r0 + r1) / 2 + py * w, cx + ca * r1, cy + sa * r1)
        g.quadraticCurveTo(cx + ca * (r0 + r1) / 2 - px * w, cy + sa * (r0 + r1) / 2 - py * w, cx + ca * r0, cy + sa * r0)
        g.stroke()
      }
    }
    g.lineWidth = 3
    petals(30, 62, 10, 12)
    petals(62, 120, 16, 16)
    petals(120, 182, 24, 14)
    // dots and scallops
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2
      g.beginPath(); g.arc(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198, 5, 0, Math.PI * 2); g.fill()
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      g.beginPath(); g.arc(cx + Math.cos(a) * 182, cy + Math.sin(a) * 182, 24, a - 1.2, a + 1.2); g.stroke()
    }
    // kundan stones
    const gems = ['#c2185b', '#1f8a5a', '#e0a21a', '#2a52be']
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2
      g.fillStyle = gems[i % 4]
      g.beginPath(); g.arc(cx + Math.cos(a) * 91, cy + Math.sin(a) * 91, 8, 0, Math.PI * 2); g.fill()
      g.strokeStyle = '#d8b25c'; g.lineWidth = 3; g.stroke()
    }
    g.fillStyle = ink
    g.textAlign = 'center'
    g.font = 'italic 600 54px "Cormorant Garamond", Georgia, serif'
    g.fillText('Kundan Mehndi', W / 2, 540)
    g.font = '500 20px "Jost", Arial, sans-serif'
    g.fillText('D E S I G N S', W / 2, 580)
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/** Soft round sprite for glows. */
export const glowSprite = () =>
  memo('glow', () => {
    const S = 128
    const [c, g] = canvas(S, S)
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(0.2, 'rgba(255,240,200,0.6)')
    gr.addColorStop(1, 'rgba(255,220,150,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, S, S)
    return tex(c, { srgb: false })
  })

/* ---------------- Cradle stage: painted Pichwai-style jungle backdrop (client reference) ----------------
   Sage-mint ground with stylised trees in layers: pale far canopy, pink-and-white patterned cypress
   cones, deep-green leaf-scale trees, yellow palms and banana leaves, flowering shrubs at the foot,
   and a warm uplight glow in the centre.                                                           */
export const pichwaiTexture = () =>
  memo('pichwai', () => {
    const W = 2048, H = 1152
    const [c, g] = canvas(W, H)
    const r = rng(41)
    const bg = g.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#e4ecdc')
    bg.addColorStop(0.55, '#cfe2cf')
    bg.addColorStop(1, '#b4d2bd')
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    const leafScales = (cx, cy, rx, ry, col, step = 16) => {
      g.save()
      g.beginPath()
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      g.clip()
      g.strokeStyle = col
      g.lineWidth = 2.2
      for (let y = cy - ry; y < cy + ry; y += step * 0.8) {
        const off = (((y - cy) / step) | 0) % 2 ? step / 2 : 0
        for (let x = cx - rx + off; x < cx + rx; x += step) {
          g.beginPath()
          g.arc(x, y, step / 2, 0.15 * Math.PI, 0.85 * Math.PI)
          g.stroke()
        }
      }
      g.restore()
    }
    const roundTree = (x, base, w, h, fill, line, trunk = '#7b5a3c') => {
      g.fillStyle = trunk
      g.fillRect(x - w * 0.035, base - h * 0.45, w * 0.07, h * 0.45)
      g.fillStyle = fill
      g.beginPath()
      g.ellipse(x, base - h * 0.58, w / 2, h * 0.42, 0, 0, Math.PI * 2)
      g.fill()
      leafScales(x, base - h * 0.58, w / 2, h * 0.42, line, Math.max(10, w / 9))
    }
    const cypress = (x, base, w, h, fill, dots) => {
      g.fillStyle = fill
      g.beginPath()
      g.moveTo(x, base - h)
      g.quadraticCurveTo(x + w * 0.55, base - h * 0.45, x + w / 2, base)
      g.lineTo(x - w / 2, base)
      g.quadraticCurveTo(x - w * 0.55, base - h * 0.45, x, base - h)
      g.fill()
      g.save()
      g.clip()
      g.fillStyle = dots
      for (let y = base - h + 18; y < base; y += 22)
        for (let k = -6; k <= 6; k++) {
          g.beginPath()
          g.arc(x + k * 14 + ((y / 22) % 2) * 7, y, 3.4, 0, Math.PI * 2)
          g.fill()
        }
      g.strokeStyle = dots
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(x, base - h + 10)
      g.lineTo(x, base)
      g.stroke()
      g.restore()
    }
    const frond = (x, y, a, len, wid, col, rib) => {
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.fillStyle = col
      g.beginPath()
      g.moveTo(0, 0)
      g.quadraticCurveTo(len * 0.5, -wid, len, 0)
      g.quadraticCurveTo(len * 0.5, wid, 0, 0)
      g.fill()
      g.strokeStyle = rib
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(len, 0)
      g.stroke()
      for (let t = 0.15; t < 0.95; t += 0.08) {
        g.beginPath()
        g.moveTo(len * t, 0)
        g.lineTo(len * (t + 0.06), -wid * 0.8 * Math.sin(Math.PI * t))
        g.moveTo(len * t, 0)
        g.lineTo(len * (t + 0.06), wid * 0.8 * Math.sin(Math.PI * t))
        g.stroke()
      }
      g.restore()
    }
    const palm = (x, base, h, col) => {
      g.strokeStyle = '#8a7a3a'
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(x, base)
      g.quadraticCurveTo(x + 14, base - h * 0.5, x, base - h)
      g.stroke()
      for (let i = 0; i < 11; i++) frond(x, base - h, -Math.PI + (i / 10) * Math.PI * 1.0 + 0.0, h * 0.42, h * 0.07, col, '#a29a2a')
      for (let i = 0; i < 4; i++) frond(x, base - h, 0.25 + i * 0.75, h * 0.32, h * 0.06, col, '#a29a2a')
    }
    // far canopy
    for (let i = 0; i < 26; i++) roundTree(r() * W, H * (0.52 + r() * 0.12), 120 + r() * 140, 240 + r() * 160, hsl(120, 18, 80 + r() * 5), 'rgba(255,255,255,0.35)', '#a7b59e')
    // mid layer: leaf-scale trees and cypress cones
    for (let i = 0; i < 12; i++) roundTree(80 + (i * W) / 12 + r() * 60, H * 0.86, 170 + r() * 110, 420 + r() * 160, hsl(150, 22 + r() * 10, 48 + r() * 12), 'rgba(205,235,215,0.6)')
    for (let i = 0; i < 9; i++) cypress(40 + (i * W) / 9 + r() * 120, H * 0.9, 70 + r() * 30, 300 + r() * 160, r() > 0.4 ? '#efd5dc' : '#f6efe6', r() > 0.5 ? '#d97f9a' : '#8fb49c')
    for (const [x, h] of [[220, 520], [1020, 600], [1780, 500], [620, 420], [1420, 440]]) palm(x + r() * 40, H * 0.9, h, '#d9d24c')
    // banana leaves and flowering shrubs at the foot
    for (let i = 0; i < 18; i++) frond(r() * W, H * 0.97, -Math.PI / 2 + (r() - 0.5) * 1.6, 160 + r() * 120, 40, hsl(140, 35, 38 + r() * 12), 'rgba(220,240,200,0.7)')
    for (let i = 0; i < 46; i++) {
      const x = r() * W, y = H * (0.9 + r() * 0.1)
      g.fillStyle = hsl(140, 30, 30 + r() * 12)
      g.beginPath()
      g.ellipse(x, y, 40 + r() * 40, 26 + r() * 20, 0, 0, Math.PI * 2)
      g.fill()
      for (let k = 0; k < 7; k++) {
        g.fillStyle = ['#f2a7bd', '#ffffff', '#e47a9a', '#f7d7e0'][(r() * 4) | 0]
        g.beginPath()
        g.arc(x + (r() - 0.5) * 70, y - 6 + (r() - 0.5) * 30, 5 + r() * 4, 0, Math.PI * 2)
        g.fill()
      }
    }
    // warm uplight glow behind the seating
    const glowG = g.createRadialGradient(W / 2, H * 0.95, 20, W / 2, H * 0.95, 520)
    glowG.addColorStop(0, 'rgba(255,226,150,0.65)')
    glowG.addColorStop(1, 'rgba(255,226,150,0)')
    g.fillStyle = glowG
    g.fillRect(0, 0, W, H)
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/** Pink lotus motif (centre at origin, ~size px tall). */
function lotus(g, size, petal = '#f2a9bb', edge = '#d36f8c', leaf = '#6fa784') {
  g.fillStyle = leaf
  for (const s of [-1, 1]) {
    g.beginPath()
    g.ellipse(s * size * 0.42, size * 0.18, size * 0.32, size * 0.1, s * -0.35, 0, Math.PI * 2)
    g.fill()
  }
  g.lineWidth = Math.max(1.5, size / 40)
  for (const a of [-0.9, -0.45, 0.45, 0.9, 0]) {
    g.save()
    g.rotate(a)
    g.fillStyle = petal
    g.strokeStyle = edge
    g.beginPath()
    g.moveTo(0, size * 0.15)
    g.quadraticCurveTo(size * 0.2, -size * 0.2, 0, -size * 0.48)
    g.quadraticCurveTo(-size * 0.2, -size * 0.2, 0, size * 0.15)
    g.fill()
    g.stroke()
    g.restore()
  }
}

/* ---------------- Cradle stage floor: mint with pink lotus prints (1 tile = 4 ft) ---------------- */
export const lotusFloorTexture = () =>
  memo('lotusFloor', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    g.fillStyle = '#bcdccb'
    g.fillRect(0, 0, S, S)
    g.strokeStyle = 'rgba(255,255,255,0.45)'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(S / 2, 0); g.lineTo(S, S / 2); g.lineTo(S / 2, S); g.lineTo(0, S / 2); g.closePath()
    g.stroke()
    for (const [x, y, k] of [[S / 2, S / 2, 1], [0, 0, 0.7], [S, 0, 0.7], [0, S, 0.7], [S, S, 0.7]]) {
      g.save()
      g.translate(x, y)
      lotus(g, 150 * k)
      g.restore()
    }
    return tex(c, { repeat: [1 / 4, 1 / 4] })
  })

/* ---------------- Printed border strip: mint band with a row of lotuses (1 tile = 8 ft, 4 motifs) ---------------- */
export const lotusBorderTexture = () =>
  memo('lotusBorder', () => {
    const W = 1024, H = 192
    const [c, g] = canvas(W, H)
    g.fillStyle = '#a9d3bd'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#6fae8e'
    g.fillRect(0, 0, W, 16)
    g.fillRect(0, H - 16, W, 16)
    g.fillStyle = '#f7efe3'
    g.fillRect(0, 16, W, 5)
    g.fillRect(0, H - 21, W, 5)
    for (let i = 0; i < 4; i++) {
      g.save()
      g.translate(128 + i * 256, H * 0.58)
      lotus(g, 120)
      g.restore()
      g.fillStyle = '#f7efe3'
      g.beginPath()
      g.arc(i * 256, H / 2, 9, 0, Math.PI * 2)
      g.fill()
    }
    return tex(c, { repeat: [1 / 8, 1] })
  })

/* ---------------- View cutter: sage-mint damask sheer (1 tile = 3 ft) ---------------- */
export const damaskTexture = () =>
  memo('damask', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    g.fillStyle = '#a9c6a6'
    g.fillRect(0, 0, S, S)
    const medallion = (x, y, k) => {
      g.save()
      g.translate(x, y)
      g.scale(k, k)
      g.strokeStyle = 'rgba(240,248,228,0.85)'
      g.fillStyle = 'rgba(232,243,220,0.55)'
      g.lineWidth = 5
      for (const s of [-1, 1]) {
        g.save()
        g.scale(s, 1)
        g.beginPath()
        g.moveTo(0, -120)
        g.bezierCurveTo(60, -100, 90, -40, 40, 0)
        g.bezierCurveTo(90, 40, 60, 100, 0, 120)
        g.stroke()
        g.beginPath()
        g.moveTo(10, -60)
        g.bezierCurveTo(70, -70, 70, -10, 30, -20)
        g.stroke()
        g.beginPath()
        g.moveTo(10, 60)
        g.bezierCurveTo(70, 70, 70, 10, 30, 20)
        g.stroke()
        g.beginPath()
        g.ellipse(52, 0, 18, 34, 0, 0, Math.PI * 2)
        g.fill()
        g.restore()
      }
      g.beginPath()
      g.ellipse(0, 0, 16, 46, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    medallion(S / 2, S / 2, 1)
    for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S]]) medallion(x, y, 0.8)
    // soft vertical sheen of the sheer
    for (let x = 0; x < S; x += 4) {
      g.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.sin(x / 17)})`
      g.fillRect(x, 0, 2, S)
    }
    return tex(c, { repeat: [1 / 3, 1 / 3] })
  })

/* ---------------- Pearl-encrusted surface (bump + colour), for the sculpture ---------------- */
export const pearlTexture = () =>
  memo('pearl', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    g.fillStyle = '#8c8a86'
    g.fillRect(0, 0, S, S)
    const n = 16, d = S / n
    for (let row = -1; row <= n; row++)
      for (let k = -1; k <= n; k++) {
        const x = k * d + (row % 2 ? d / 2 : 0), y = row * d * 0.87
        const gr = g.createRadialGradient(x - d * 0.12, y - d * 0.12, 1, x, y, d * 0.5)
        gr.addColorStop(0, '#ffffff')
        gr.addColorStop(0.7, '#e9e6df')
        gr.addColorStop(1, '#9c988f')
        g.fillStyle = gr
        g.beginPath()
        g.arc(x, y, d * 0.48, 0, Math.PI * 2)
        g.fill()
      }
    return tex(c, { repeat: [10, 10], srgb: false })
  })

/* ---------------- Cane (rattan) weave for chair backs ---------------- */
export const caneTexture = () =>
  memo('cane', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    g.fillStyle = '#e3c895'
    g.fillRect(0, 0, S, S)
    g.strokeStyle = '#b48a4f'
    g.lineWidth = 3
    const step = 32
    for (const a of [0, Math.PI / 3, -Math.PI / 3, Math.PI / 2]) {
      g.save()
      g.translate(S / 2, S / 2)
      g.rotate(a)
      for (let k = -S; k <= S; k += step) {
        g.beginPath()
        g.moveTo(-S, k)
        g.lineTo(S, k)
        g.stroke()
      }
      g.restore()
    }
    g.fillStyle = 'rgba(70,45,20,0.55)'
    for (let y = 0; y < S; y += step) for (let x = 0; x < S; x += step) {
      g.beginPath()
      g.arc(x + step / 2, y + step / 2, 5, 0, Math.PI * 2)
      g.fill()
    }
    return tex(c, { repeat: [3, 3] })
  })

/* ---------------- Play the Tabla station: white board ----------------
   8 × 10 ft board: script title and cocktail line at the top, a space for the drum skin
   in the middle (3D), the tagline below.                                                   */
export const tablaBoardTexture = () =>
  memo('tablaBoard', () => {
    const W = 820, H = 1024
    const [c, g] = canvas(W, H)
    const bg = g.createRadialGradient(W * 0.5, H * 0.42, 60, W * 0.5, H * 0.5, H * 0.75)
    bg.addColorStop(0, '#ffffff')
    bg.addColorStop(1, '#efe9df')
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    // fine gold border
    g.strokeStyle = '#c9a45c'
    g.lineWidth = 6
    g.strokeRect(26, 26, W - 52, H - 52)
    g.lineWidth = 2
    g.strokeRect(42, 42, W - 84, H - 84)
    g.fillStyle = '#9a7430'
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.font = 'italic 600 118px "Cormorant Garamond", Georgia, serif'
    g.fillText('Play the Tabla', W / 2, 225)
    g.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif'
    g.fillText('& get your special “SPICED GUAVA” cocktail', W / 2 + 40, 277)
    g.fillStyle = '#7a5a26'
    g.font = '600 40px "Cormorant Garamond", Georgia, serif'
    g.fillText('You Handle The Beat, I’ll Handle', W / 2, 645)
    g.fillText('The Shot!', W / 2, 693)
    return tex(c, { repeat: [1, 1] })
  })

/* ---------------- White rug (white field, soft gold and blush medallion, fine borders) ---------------- */
export const persianRugTexture = () =>
  memo('persianRug', () => {
    const W = 1024, H = 768
    const [c, g] = canvas(W, H)
    const r = rng(63)
    g.fillStyle = '#fbf8f2'
    g.fillRect(0, 0, W, H)
    // borders
    for (const [m, col] of [[0, '#e8dcc3'], [26, '#fbf8f2'], [40, '#f3ece0'], [92, '#fbf8f2'], [104, '#ffffff']]) {
      g.fillStyle = col
      g.fillRect(m, m, W - 2 * m, H - 2 * m)
    }
    // border motifs
    g.fillStyle = '#d6bb85'
    for (let x = 60; x < W - 40; x += 34) for (const y of [66, H - 66]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill() }
    for (let y = 60; y < H - 40; y += 34) for (const x of [66, W - 66]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill() }
    // field pattern
    for (let i = 0; i < 900; i++) {
      g.fillStyle = ['#efe3cc', '#e9d2c9', '#e2cc9c', '#f1ebe0', '#ffffff'][(r() * 5) | 0]
      g.globalAlpha = 0.5
      g.beginPath()
      g.arc(110 + r() * (W - 220), 110 + r() * (H - 220), 3 + r() * 6, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
    // central medallion
    g.save()
    g.translate(W / 2, H / 2)
    for (const [rx, ry, col] of [[250, 190, '#f3ead9'], [220, 166, '#ffffff'], [180, 136, '#ecdcbf'], [120, 92, '#fbf8f2'], [70, 54, '#e8cfc4'], [30, 24, '#d6bb85']]) {
      g.fillStyle = col
      g.beginPath()
      for (let k = 0; k <= 48; k++) {
        const a = (k / 48) * Math.PI * 2
        const w = 1 + 0.12 * Math.sin(a * 8)
        g.lineTo(Math.cos(a) * rx * w, Math.sin(a) * ry * w)
      }
      g.fill()
    }
    g.restore()
    for (const [x, y] of [[150, 150], [W - 150, 150], [150, H - 150], [W - 150, H - 150]]) {
      g.fillStyle = '#efe3cc'
      g.beginPath()
      g.arc(x, y, 34, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#d6bb85'
      g.beginPath()
      g.arc(x, y, 18, 0, Math.PI * 2)
      g.fill()
    }
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- White jaali (lattice) pedestal faces ---------------- */
export const jaaliTexture = () =>
  memo('jaali', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    g.fillStyle = '#f2ebdd'
    g.fillRect(0, 0, S, S)
    g.fillStyle = '#9d8a6a'
    const cell = S / 3
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const x = cell * (i + 0.5), y = cell * (j + 0.5)
      // quatrefoil cut-out
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        g.beginPath()
        g.arc(x + dx * cell * 0.17, y + dy * cell * 0.17, cell * 0.17, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.strokeStyle = '#f2ebdd'
    g.lineWidth = 10
    g.strokeRect(5, 5, S - 10, S - 10)
    return tex(c, { repeat: [1, 1] })
  })

/* ---------------- Embroidered oval chair backs (client reference) ----------------
   Cream velvet with thread-work: 'tree' = a symmetrical flowering tree with a lotus heart
   and two small birds; 'peacock' = a tree of life in pinks with a pair of peacocks.      */
export const embroideryTexture = (kind = 'tree') =>
  memo('embroidery-' + kind, () => {
    const W = 512, H = 704
    const [c, g] = canvas(W, H)
    const r = rng(kind === 'tree' ? 81 : 82)
    g.fillStyle = '#f1e9da'
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 140; i++) {
      g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`
      g.beginPath()
      g.ellipse(r() * W, r() * H, 20 + r() * 50, 8 + r() * 20, r() * 3, 0, Math.PI * 2)
      g.fill()
    }
    const cx = W / 2
    const stem = (pts, col = '#6f8a5a', w = 4) => {
      g.strokeStyle = col
      g.lineWidth = w
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(...pts[0])
      for (let i = 1; i < pts.length - 2; i += 3) g.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2])
      g.stroke()
    }
    const leaf = (x, y, a, s = 1, col = '#7f9b63') => {
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.fillStyle = col
      g.beginPath()
      g.ellipse(0, -10 * s, 5 * s, 11 * s, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    const bloom = (x, y, s, col, ctr = '#f3c86a') => {
      g.fillStyle = col
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2
        g.beginPath()
        g.ellipse(x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 4 * s, a, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = ctr
      g.beginPath()
      g.arc(x, y, 3.5 * s, 0, Math.PI * 2)
      g.fill()
    }
    const lotusFlower = (x, y, s, col, edge) => {
      g.save()
      g.translate(x, y)
      g.scale(s, s)
      lotus(g, 70, col, edge, '#7f9b63')
      g.restore()
    }
    const bird = (x, y, flip, body, wing) => {
      g.save()
      g.translate(x, y)
      g.scale(flip, 1)
      g.fillStyle = body
      g.beginPath()
      g.ellipse(0, 0, 16, 10, -0.3, 0, Math.PI * 2)
      g.fill()
      g.beginPath()
      g.arc(13, -9, 7, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = wing
      g.beginPath()
      g.ellipse(-4, -2, 10, 6, -0.5, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#e9a23b'
      g.beginPath()
      g.moveTo(19, -10); g.lineTo(26, -8); g.lineTo(19, -6); g.fill()
      g.strokeStyle = body
      g.lineWidth = 3
      g.beginPath(); g.moveTo(-14, 4); g.lineTo(-28, 12); g.stroke()
      g.restore()
    }
    if (kind === 'tree') {
      const base = H * 0.8
      stem([[cx, base], [cx, base - 150], [cx, base - 300], [cx, 170]], '#6f8a5a', 5)
      for (const s of [-1, 1]) {
        stem([[cx, base - 40], [cx + s * 40, base - 140], [cx + s * 150, base - 180], [cx + s * 120, base - 330], [cx + s * 100, base - 420], [cx + s * 130, base - 470], [cx + s * 110, 170]], '#6f8a5a', 3.5)
        stem([[cx, base - 200], [cx + s * 60, base - 230], [cx + s * 80, base - 300], [cx + s * 60, base - 360]], '#6f8a5a', 3)
        // lavender sprays at the foot
        for (let k = 0; k < 9; k++) leaf(cx + s * (20 + k * 12), base + 6 - k * 1.5, s * (1.2 + k * 0.03), 0.9, '#9f8ac7')
        for (let k = 0; k < 7; k++) {
          const t = (k + 1) / 8
          const y = base - 60 - t * 400, x = cx + s * (60 + Math.sin(t * 5) * 70)
          leaf(x, y, s * (0.8 + r()), 1, '#7f9b63')
          bloom(x + s * 18, y - 10, 0.9 + r() * 0.5, ['#e48fb0', '#8fb3e0', '#f0a65a', '#b79be0', '#f2b9c9'][(r() * 5) | 0])
        }
        bird(cx + s * 105, 150, -s, s < 0 ? '#5a9a6a' : '#4a7fc0', s < 0 ? '#e0b84a' : '#9fd0e8')
      }
      lotusFlower(cx, base - 190, 0.9, '#f2b3c2', '#d77d98')
      bloom(cx, 175, 1.3, '#8fb3e0')
      bloom(cx, 300, 1.1, '#e48fb0')
    } else {
      const base = H * 0.84
      stem([[cx, base], [cx, base - 150], [cx, base - 330], [cx, 120]], '#6f8a5a', 5)
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          const y0 = base - 60 - k * 95
          stem([[cx, y0], [cx + s * 40, y0 - 20], [cx + s * 110, y0 - 10], [cx + s * 150 - k * s * 18, y0 - 60]], '#6f8a5a', 3)
          bloom(cx + s * (150 - k * 18), y0 - 64, 1.3, ['#e0679a', '#f2a6c2', '#d74f86'][k % 3], '#f6d8e2')
          leaf(cx + s * 80, y0 - 22, s * 1.2, 1.1)
          leaf(cx + s * 60, y0 - 8, s * 2.2, 0.9)
        }
        // peacock facing the centre: body, neck, crest and a long tail with eyes sweeping outward-down
        g.save()
        g.translate(cx + s * 44, base - 250)
        g.scale(s, 1) // head toward the centre, tail sweeping outward
        g.fillStyle = '#3a4f7a'
        g.beginPath()
        g.moveTo(0, 0)
        g.quadraticCurveTo(70, 40, 110, 170)
        g.lineTo(60, 175)
        g.quadraticCurveTo(20, 80, -10, 20)
        g.fill()
        for (let k = 0; k < 6; k++) {
          const t = k / 5
          const x = 20 + t * 80, y = 40 + t * 120
          g.fillStyle = '#2f8a6a'
          g.beginPath(); g.ellipse(x, y, 9, 12, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#e3c35a'
          g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#1e3570'
          g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill()
        }
        g.fillStyle = '#2d5fa0'
        g.beginPath()
        g.ellipse(-6, 4, 16, 24, 0.3, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = '#2d5fa0'
        g.lineWidth = 8
        g.beginPath(); g.moveTo(-10, -12); g.quadraticCurveTo(-22, -40, -10, -60); g.stroke()
        g.fillStyle = '#2d5fa0'
        g.beginPath(); g.arc(-8, -64, 8, 0, Math.PI * 2); g.fill()
        g.strokeStyle = '#2d5fa0'
        g.lineWidth = 2
        for (const a of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(-8, -70); g.lineTo(-8 + Math.sin(a) * 12, -84); g.stroke() }
        g.fillStyle = '#e9a23b'
        g.beginPath(); g.moveTo(-15, -67); g.lineTo(-25, -63); g.lineTo(-15, -60); g.fill()
        g.restore()
      }
      bloom(cx, 120, 1.5, '#e0679a', '#f6d8e2')
      for (let k = 0; k < 4; k++) leaf(cx + (k % 2 ? 1 : -1) * 6, base - 40 - k * 50, (k % 2 ? 1 : -1) * 0.9, 1)
    }
    // fine thread-work scattered through the motif
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, rr = Math.sqrt(r())
      const x = cx + Math.cos(a) * rr * 165, y = H * 0.47 + Math.sin(a) * rr * 250
      if (r() < 0.45) leaf(x, y, a, 0.6 + r() * 0.4, r() < 0.5 ? '#7f9b63' : '#93ad78')
      else bloom(x, y, 0.45 + r() * 0.45, kind === 'tree' ? ['#e48fb0', '#8fb3e0', '#f0a65a', '#b79be0'][(r() * 4) | 0] : ['#e0679a', '#f2a6c2', '#d74f86', '#b79be0'][(r() * 4) | 0])
    }
    return tex(c, { repeat: [1, 1] })
  })

/* ---------------- View cutter wall: deep-green velvet with white line-art lotus (1 tile ≈ 7 ft wide, full height) ---------------- */
export const velvetLotusTexture = () =>
  memo('velvetLotus', () => {
    const W = 384, H = 1024
    const [c, g] = canvas(W, H)
    const r = rng(41)
    g.fillStyle = '#0f3b35'
    g.fillRect(0, 0, W, H)
    // velvet pile: soft vertical sheen and speckle
    for (let x = 0; x < W; x += 3) {
      g.fillStyle = `rgba(120,190,170,${0.025 + 0.025 * Math.sin(x / 23)})`
      g.fillRect(x, 0, 2, H)
    }
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(150,210,190,0.06)'
      g.fillRect(r() * W, r() * H, 2, 2)
    }
    g.strokeStyle = 'rgba(244,240,228,0.9)'
    g.lineWidth = 3.2
    g.lineCap = 'round'
    const cx = W / 2
    // tall stem rising from the base
    g.beginPath()
    g.moveTo(cx, H - 30)
    g.bezierCurveTo(cx - 30, H - 260, cx + 30, H - 480, cx, H - 640)
    g.stroke()
    // pairs of leaves along the stem
    for (const [y, s, k] of [[H - 170, -1, 1], [H - 300, 1, 0.9], [H - 430, -1, 0.8], [H - 540, 1, 0.65]]) {
      g.beginPath()
      g.moveTo(cx, y)
      g.bezierCurveTo(cx + s * 70 * k, y - 20 * k, cx + s * 110 * k, y - 90 * k, cx + s * 80 * k, y - 140 * k)
      g.bezierCurveTo(cx + s * 40 * k, y - 110 * k, cx + s * 10 * k, y - 60 * k, cx, y)
      g.stroke()
    }
    // lotus bloom: layered petals
    const ly = H - 650
    g.beginPath()
    g.ellipse(cx, ly - 70, 26, 80, 0, 0, Math.PI * 2)
    g.stroke()
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(cx, ly)
      g.bezierCurveTo(cx + s * 70, ly - 10, cx + s * 85, ly - 90, cx + s * 40, ly - 140)
      g.stroke()
      g.beginPath()
      g.moveTo(cx, ly)
      g.bezierCurveTo(cx + s * 110, ly + 5, cx + s * 130, ly - 60, cx + s * 105, ly - 95)
      g.stroke()
    }
    g.beginPath()
    g.moveTo(cx - 120, ly + 4)
    g.quadraticCurveTo(cx, ly + 30, cx + 120, ly + 4)
    g.stroke()
    // a fine border arch at the top and a line at the base
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(26, H - 14)
    g.lineTo(26, 220)
    g.quadraticCurveTo(26, 60, cx, 40)
    g.quadraticCurveTo(W - 26, 60, W - 26, 220)
    g.lineTo(W - 26, H - 14)
    g.stroke()
    // small buds scattered in the arch
    for (const [x, y] of [[90, 260], [W - 90, 300], [110, 520], [W - 110, 560]]) {
      g.beginPath()
      g.ellipse(x, y, 10, 22, 0, 0, Math.PI * 2)
      g.stroke()
      g.beginPath()
      g.moveTo(x, y + 22)
      g.lineTo(x, y + 60)
      g.stroke()
    }
    return tex(c)
  })

/* ---------------- Silver cradle: embossed (repoussé) floral scrollwork, 1 tile ≈ 0.85 ft ---------------- */
export const silverRepousseTexture = () =>
  memo('silverRepousse', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    const r = rng(53)
    g.fillStyle = '#a3a3a8'
    g.fillRect(0, 0, S, S)
    // fine chased ground
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(60,60,66,0.35)' : 'rgba(235,235,240,0.3)'
      g.fillRect(r() * S, r() * S, 2, 2)
    }
    // raised work: draw each motif dark (shadow), then light (relief), offset
    const motif = (dx, dy, col, w) => {
      g.strokeStyle = col
      g.fillStyle = col
      g.lineWidth = w
      g.lineCap = 'round'
      // acanthus scrolls in a wrapping grid
      for (const [ox, oy, s] of [[0, 0, 1], [S / 2, S / 2, -1]]) {
        for (const [tx, ty] of [[0, 0], [S, 0], [0, S], [S, S], [-S, 0], [0, -S]]) {
          const x = ox + tx + dx, y = oy + ty + dy
          g.beginPath()
          g.moveTo(x + 20, y + 128)
          g.bezierCurveTo(x + 60 * s + 64, y + 20, x + 180 * s + 64, y + 40, x + 170 * s + 64, y + 130)
          g.bezierCurveTo(x + 160 * s + 64, y + 190, x + 100 * s + 64, y + 180, x + 110 * s + 64, y + 140)
          g.stroke()
          for (let k = 0; k < 5; k++) {
            const t = k / 5
            const lx = x + 20 + t * 140 * s + 30, ly = y + 120 - Math.sin(t * Math.PI) * 80
            g.beginPath()
            g.ellipse(lx, ly, 22, 9, (s * Math.PI) / 4 + t, 0, Math.PI * 2)
            g.fill()
          }
        }
      }
      // rosettes
      for (const [x, y] of [[S / 4, S * 0.78], [S * 0.75, S * 0.28], [S * 0.75 - S, S * 0.28], [S / 4, S * 0.78 - S]]) {
        for (let p = 0; p < 12; p++) {
          const a = (p / 12) * Math.PI * 2
          g.beginPath()
          g.ellipse(x + dx + Math.cos(a) * 26, y + dy + Math.sin(a) * 26, 16, 7, a, 0, Math.PI * 2)
          g.fill()
        }
        g.beginPath()
        g.arc(x + dx, y + dy, 13, 0, Math.PI * 2)
        g.fill()
      }
    }
    motif(4, 4, 'rgba(45,45,50,0.8)', 13)
    motif(0, 0, 'rgba(238,238,242,1)', 10)
    motif(-2, -2, 'rgba(255,255,255,0.7)', 4)
    // a second, offset layer of smaller leaves fills the ground like dense chasing
    g.save()
    g.translate(S / 2, 0)
    g.scale(0.55, 0.55)
    motif(3, 3, 'rgba(45,45,50,0.6)', 9)
    motif(0, 0, 'rgba(232,232,236,0.85)', 7)
    g.restore()
    return tex(c, { repeat: [1 / 0.85, 1 / 0.85] })
  })

/* ---------------- Quilted lavender velvet (diamond stitching), 1 tile ≈ 0.9 ft ---------------- */
export const quiltTexture = () =>
  memo('quilt', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    const grad = g.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S * 0.75)
    grad.addColorStop(0, '#c8b1e3')
    grad.addColorStop(1, '#a487c6')
    g.fillStyle = grad
    g.fillRect(0, 0, S, S)
    g.strokeStyle = 'rgba(105,75,140,0.85)'
    g.lineWidth = 4
    for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) {
      g.beginPath()
      g.moveTo(k * S, s > 0 ? 0 : S)
      g.lineTo(k * S + S, s > 0 ? S : 0)
      g.stroke()
    }
    g.strokeStyle = 'rgba(240,228,255,0.45)'
    g.lineWidth = 1.5
    g.setLineDash([6, 5])
    for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) {
      g.beginPath()
      g.moveTo(k * S + 4, s > 0 ? 0 : S)
      g.lineTo(k * S + S + 4, s > 0 ? S : 0)
      g.stroke()
    }
    return tex(c, { repeat: [1 / 0.9, 1 / 0.9] })
  })

/* ---------------- Activity stall flex backdrop (client reference: printed sunburst flex, framed signboard) ---------------- */
const FLEX_THEMES = {
  mehndi: { rays: ['#f7b733', '#fbd46b'], title: '#b0124f', accent: '#e8317a', sub: '#7a2a06' },
  thali: { rays: ['#45c9c6', '#86e1dc'], title: '#11908e', accent: '#ec3f86', sub: '#0b4f4e' },
}
function capsuleStroke(g, pts, w, col) {
  g.strokeStyle = col
  g.lineWidth = w
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(pts[0], pts[1])
  g.lineTo(pts[2], pts[3])
  g.stroke()
}
/** Henna-decorated hand (palm up), drawn around (0, 0), about 260 px tall. */
function hennaHand(g) {
  const fingers = [[-34, -62, -46, -150], [-11, -72, -13, -178], [12, -72, 16, -170], [33, -60, 44, -136]]
  const thumb = [-46, -6, -98, -58]
  for (const [w, col] of [[40, '#6b3410'], [30, '#f6d7b8']]) {
    for (const f of [...fingers, thumb]) capsuleStroke(g, f, w, col)
    g.fillStyle = col
    g.beginPath()
    g.ellipse(0, -14, 54 + (w - 30) / 2, 64 + (w - 30) / 2, 0, 0, Math.PI * 2)
    g.fill()
    g.fillRect(-28 - (w - 30) / 2, 30, 56 + (w - 30), 70)
  }
  g.strokeStyle = '#8a3b0c'
  g.fillStyle = '#8a3b0c'
  g.lineWidth = 3
  // mandala in the palm
  for (const r of [10, 20, 30]) { g.beginPath(); g.arc(0, -16, r, 0, Math.PI * 2); g.stroke() }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    g.beginPath(); g.ellipse(Math.cos(a) * 40, -16 + Math.sin(a) * 40, 9, 5, a, 0, Math.PI * 2); g.stroke()
  }
  // henna tips and bands on the fingers
  for (const [, , x, y] of [...fingers, thumb]) { g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill() }
  for (const [x0, y0, x1, y1] of fingers) for (const t of [0.35, 0.6]) {
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t
    g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.stroke()
    g.beginPath(); g.arc(x, y - 7, 3, 0, Math.PI * 2); g.fill()
  }
  // wrist band
  for (let x = -26; x <= 26; x += 9) { g.beginPath(); g.arc(x, 72, 4, 0, Math.PI * 2); g.fill() }
}
/** Henna cone, tip down. */
function hennaCone(g) {
  g.fillStyle = '#7a3a12'
  g.beginPath(); g.moveTo(-26, -70); g.lineTo(26, -70); g.lineTo(0, 70); g.closePath(); g.fill()
  g.fillStyle = '#e9b949'
  g.fillRect(-28, -78, 56, 16)
  g.fillStyle = '#ffffff'
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, -40 + i * 24, 4, 0, Math.PI * 2); g.fill() }
}
/** Decorated thali with kumkum bowls and a diya. */
function thaliDoodle(g) {
  g.fillStyle = '#c98f1f'; g.beginPath(); g.arc(0, 0, 112, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(0, 0, 100, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#c98f1f'
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 88, Math.sin(a) * 88, 5, 0, Math.PI * 2); g.fill() }
  // flower petals round the rim, four kumkum/haldi/rice bowls on the diagonals, diya in the middle
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    g.fillStyle = i % 2 ? '#e8317a' : '#ff9f1c'
    g.beginPath(); g.ellipse(Math.cos(a) * 70, Math.sin(a) * 70, 11, 6, a, 0, Math.PI * 2); g.fill()
  }
  for (const [a, c] of [[0.785, '#d7263d'], [2.356, '#f6c50e'], [3.927, '#ffffff'], [5.498, '#2f9e44']]) {
    const x = Math.cos(a) * 44, y = Math.sin(a) * 44
    g.fillStyle = '#b07a12'; g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fill()
    g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill()
  }
  g.fillStyle = '#b5541c'; g.beginPath(); g.ellipse(0, 10, 24, 11, 0, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#ff9f1c'; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(12, -6, 0, 4); g.quadraticCurveTo(-12, -6, 0, -30); g.fill()
  g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(6, -6, 0, 0); g.quadraticCurveTo(-6, -6, 0, -18); g.fill()
}
/** Decorated dome thali cover. */
function coverDoodle(g) {
  g.fillStyle = '#e8317a'; g.beginPath(); g.ellipse(0, 40, 110, 22, 0, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#f472b6'; g.beginPath(); g.arc(0, 40, 92, Math.PI, 0); g.fill()
  g.fillStyle = '#ffd166'
  for (let i = 0; i < 9; i++) { const a = Math.PI + ((i + 0.5) / 9) * Math.PI; g.beginPath(); g.arc(Math.cos(a) * 66, 40 + Math.sin(a) * 66, 8, 0, Math.PI * 2); g.fill() }
  g.strokeStyle = '#ffffff'; g.lineWidth = 6
  g.beginPath(); g.arc(0, 40, 40, Math.PI, 0); g.stroke()
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, -56, 14, 0, Math.PI * 2); g.fill()
}
function sparkle(g, x, y, r, col = '#ffffff') {
  g.fillStyle = col
  g.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.28 : r
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  g.fill()
}
export const flexBackdropTexture = (kind, lines, sub) =>
  memo('flex' + kind + lines.join('|'), () => {
    const T = FLEX_THEMES[kind]
    const W = 1200, H = 960
    const [c, g] = canvas(W, H)
    const r = rng(kind === 'mehndi' ? 71 : 73)
    // sunburst
    const cx = W / 2, cy = H * 0.38
    const N = 36
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2
      g.fillStyle = T.rays[i % 2]
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1600, a0, a1); g.closePath(); g.fill()
    }
    const glowG = g.createRadialGradient(cx, cy, 40, cx, cy, 620)
    glowG.addColorStop(0, 'rgba(255,255,255,0.55)')
    glowG.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = glowG
    g.fillRect(0, 0, W, H)
    // bunting along the top
    const cols = ['#e8317a', '#ffd166', '#a78bfa', '#ffffff', '#38bdf8']
    g.strokeStyle = '#ffffff'; g.lineWidth = 4
    const by = (x) => 36 + 34 * Math.sin((Math.PI * x) / W)
    g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, by(x)); g.stroke()
    for (let i = 0, x = 40; x < W - 30; x += 62, i++) {
      g.fillStyle = cols[i % cols.length]
      g.beginPath(); g.moveTo(x - 22, by(x - 22)); g.lineTo(x + 22, by(x + 22)); g.lineTo(x, by(x) + 48); g.closePath(); g.fill()
    }
    // confetti and sparkles
    for (let i = 0; i < 70; i++) {
      g.fillStyle = cols[i % cols.length]
      g.globalAlpha = 0.85
      g.beginPath(); g.arc(r() * W, 120 + r() * (H - 160), 4 + r() * 6, 0, Math.PI * 2); g.fill()
    }
    g.globalAlpha = 1
    for (const [x, y, s] of [[120, 160, 26], [1080, 170, 24], [300, 560, 18], [900, 560, 20], [160, 470, 16], [1050, 470, 18], [600, 650, 16]]) sparkle(g, x, y, s)
    // signboard: circus-tent top, scalloped pink border, white card
    const SW = 720, SH = 330, sx = cx - SW / 2, sy = 172
    const tentW = 300, tentH = 90
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? '#ffffff' : T.accent
      const x0 = cx - tentW / 2 + (i * tentW) / 6, x1 = cx - tentW / 2 + ((i + 1) * tentW) / 6
      g.beginPath(); g.moveTo(cx, sy - tentH); g.lineTo(x0, sy + 6); g.lineTo(x1, sy + 6); g.closePath(); g.fill()
    }
    g.fillStyle = T.accent; g.beginPath(); g.moveTo(cx, sy - tentH - 34); g.lineTo(cx + 34, sy - tentH - 22); g.lineTo(cx, sy - tentH - 10); g.fill()
    g.fillRect(cx - 3, sy - tentH - 34, 6, 36)
    g.fillStyle = T.accent
    const rr = (x, y, w, h, k) => { g.beginPath(); g.roundRect(x, y, w, h, k); g.fill() }
    rr(sx - 14, sy - 14, SW + 28, SH + 28, 46)
    for (let x = sx + 10; x <= sx + SW - 10; x += 34) for (const y of [sy - 14, sy + SH + 14]) { g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill() }
    for (let y = sy + 20; y <= sy + SH - 20; y += 34) for (const x of [sx - 14, sx + SW + 14]) { g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill() }
    g.fillStyle = '#ffffff'
    rr(sx + 10, sy + 10, SW - 20, SH - 20, 36)
    g.strokeStyle = T.rays[0]; g.lineWidth = 5
    g.beginPath(); g.roundRect(sx + 26, sy + 26, SW - 52, SH - 52, 26); g.stroke()
    // mini bunting inside the card
    for (let i = 0, x = sx + 70; x < sx + SW - 60; x += 46, i++) {
      g.fillStyle = cols[i % cols.length === 3 ? 4 : i % cols.length]
      g.beginPath(); g.moveTo(x - 16, sy + 40); g.lineTo(x + 16, sy + 40); g.lineTo(x, sy + 72); g.closePath(); g.fill()
    }
    // title
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    let fs = 104
    do { g.font = `700 ${fs}px "Jost", Arial, sans-serif`; fs -= 4 } while (Math.max(...lines.map((l) => g.measureText(l).width)) > SW - 110 && fs > 40)
    const lh = fs * 1.08
    const y0 = sy + SH / 2 + 26 - ((lines.length - 1) * lh) / 2 + fs * 0.35
    lines.forEach((l, i) => {
      g.fillStyle = 'rgba(0,0,0,0.18)'
      g.fillText(l, cx + 4, y0 + i * lh + 5)
      g.fillStyle = T.title
      g.fillText(l, cx, y0 + i * lh)
    })
    // doodles either side of the sign
    const draw = (fn, x, y, s, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(g); g.restore() }
    if (kind === 'mehndi') {
      draw(hennaHand, 150, 380, 1.05, -0.18)
      draw(hennaCone, 1060, 360, 1.25, 0.5)
      draw(hennaHand, 1000, 600, 0.55, 0.3)
    } else {
      draw(thaliDoodle, 140, 360, 1.0)
      draw(coverDoodle, 1060, 360, 1.0)
      draw(thaliDoodle, 1010, 610, 0.5)
    }
    // tagline under the sign
    g.font = '500 50px "Jost", Arial, sans-serif'
    g.strokeStyle = T.sub
    g.lineWidth = 9
    g.lineJoin = 'round'
    g.strokeText(sub, cx, sy + SH + 82)
    g.fillStyle = '#ffffff'
    g.fillText(sub, cx, sy + SH + 82)
    return tex(c, { repeat: [1, 1] })
  })

/** Box-pleated table skirt: pink upper, lavender lower band, with pleat shading. */
export const pleatSkirtTexture = () =>
  memo('pleatSkirt', () => {
    const W = 64, H = 256
    const [c, g] = canvas(W, H)
    const gr = g.createLinearGradient(0, 0, 0, H)
    gr.addColorStop(0, '#f58bb9')
    gr.addColorStop(0.66, '#ef6fa7')
    gr.addColorStop(0.7, '#b98ad9')
    gr.addColorStop(1, '#9d72c8')
    g.fillStyle = gr
    g.fillRect(0, 0, W, H)
    const sh = g.createLinearGradient(0, 0, W, 0)
    sh.addColorStop(0, 'rgba(0,0,0,0.16)')
    sh.addColorStop(0.5, 'rgba(255,255,255,0.12)')
    sh.addColorStop(1, 'rgba(0,0,0,0.16)')
    g.fillStyle = sh
    g.fillRect(0, 0, W, H)
    const t = tex(c)
    t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })
