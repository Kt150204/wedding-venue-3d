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

/* ---------------- Gold strings backdrop ---------------- */
export const goldStringsTexture = () =>
  memo('goldStrings', () => {
    const W = 512, H = 512
    const [c, g] = canvas(W, H)
    const r = rng(21)
    const bg = g.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#5a4210')
    bg.addColorStop(0.5, '#8a6a1c')
    bg.addColorStop(1, '#6a4e12')
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    for (let x = 0; x < W; x += 4) {
      const l = 55 + r() * 25
      g.fillStyle = hsl(44 + r() * 6, 70 + r() * 20, l, 0.85)
      g.fillRect(x, 0, 1.6 + r(), H)
    }
    return tex(c)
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

/* ---------------- Peacock feather (alpha) ---------------- */
export const featherTexture = () =>
  memo('feather', () => {
    const W = 256, H = 1024
    const [c, g] = canvas(W, H)
    const r = rng(44)
    const cx = W / 2
    const eyeY = 250
    // barbs: fine, airy filaments in bronze-gold and iridescent green/teal
    for (let y = 1000; y > 120; y -= 3.4) {
      const t = 1 - (y - 120) / 880 // 0 bottom .. 1 top
      const len = 14 + Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.92) * 108
      for (const side of [-1, 1]) {
        const k = r()
        g.strokeStyle = k < 0.45 ? hsl(48 + r() * 14, 60, 42 + r() * 18, 0.55) : k < 0.8 ? hsl(95 + r() * 40, 55, 30 + r() * 14, 0.5) : hsl(172 + r() * 20, 60, 32 + r() * 10, 0.5)
        g.lineWidth = 0.9
        g.beginPath()
        g.moveTo(cx, y)
        g.quadraticCurveTo(cx + side * len * 0.55, y - 6, cx + side * len, y - 30 - r() * 14)
        g.stroke()
      }
    }
    // eye
    const rings = [
      [112, 150, 'rgba(176,170,60,0.85)'],
      [84, 112, '#9c6b2a'],
      [70, 94, '#1d8f86'],
      [52, 70, '#1b5fae'],
      [32, 44, '#0b1d4a'],
    ]
    for (const [rx, ry, col] of rings) {
      g.fillStyle = col
      g.beginPath()
      g.ellipse(cx, eyeY, rx * 0.95, ry, 0, 0, Math.PI * 2)
      g.fill()
    }
    // heart highlight
    g.fillStyle = 'rgba(90,140,255,0.5)'
    g.beginPath(); g.ellipse(cx - 6, eyeY - 10, 10, 14, 0, 0, Math.PI * 2); g.fill()
    // shaft
    g.strokeStyle = '#d9c27a'
    g.lineWidth = 4
    g.beginPath(); g.moveTo(cx, 1020); g.lineTo(cx, eyeY + 60); g.stroke()
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- Twin peacocks (view cutter) ---------------- */
export const peacockTexture = () =>
  memo('peacock', () => {
    const S = 1024
    const [c, g] = canvas(S, S)
    const r = rng(77)
    const gold = (x0, y0, x1, y1) => {
      const gr = g.createLinearGradient(x0, y0, x1, y1)
      gr.addColorStop(0, '#fff0b8')
      gr.addColorStop(0.45, '#e2b75a')
      gr.addColorStop(1, '#a87a22')
      return gr
    }
    const drawPeacock = () => {
      // tail: sweeping teardrop that forms one half of a heart
      const tail = new Path2D()
      tail.moveTo(470, 610)
      tail.bezierCurveTo(330, 600, 150, 640, 170, 790)
      tail.bezierCurveTo(190, 900, 380, 960, 505, 985)
      tail.bezierCurveTo(470, 900, 470, 760, 470, 610)
      g.save()
      g.clip(tail)
      g.fillStyle = 'rgba(214,170,78,0.35)'
      g.fillRect(0, 0, S, S)
      // feather eyes in rows
      for (let row = 0; row < 9; row++) {
        for (let k = 0; k < 14; k++) {
          const x = 170 + k * 25 + (row % 2) * 12 + (r() - 0.5) * 4
          const y = 640 + row * 38
          g.fillStyle = gold(x - 10, y - 12, x + 10, y + 12)
          g.beginPath(); g.ellipse(x, y, 10, 14, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = 'rgba(120,80,20,0.85)'
          g.beginPath(); g.ellipse(x, y + 2, 4, 6, 0, 0, Math.PI * 2); g.fill()
        }
      }
      g.restore()
      g.strokeStyle = '#f2d488'
      g.lineWidth = 6
      g.stroke(tail)
      // body
      g.fillStyle = gold(380, 480, 480, 660)
      g.beginPath()
      g.moveTo(470, 640)
      g.bezierCurveTo(380, 640, 360, 540, 420, 470)
      g.bezierCurveTo(450, 440, 480, 470, 478, 520)
      g.closePath()
      g.fill()
      // neck & head (curving toward the other bird)
      g.lineCap = 'round'
      g.strokeStyle = gold(420, 300, 480, 480)
      g.lineWidth = 34
      g.beginPath()
      g.moveTo(440, 480)
      g.bezierCurveTo(400, 390, 420, 300, 480, 270)
      g.stroke()
      g.fillStyle = '#f6dc90'
      g.beginPath(); g.arc(486, 266, 24, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#b07d25'
      g.beginPath(); g.moveTo(506, 258); g.lineTo(532, 270); g.lineTo(506, 278); g.fill()
      g.fillStyle = '#5a3a0a'
      g.beginPath(); g.arc(494, 260, 4, 0, Math.PI * 2); g.fill()
      // crest
      g.strokeStyle = '#f2d488'
      g.lineWidth = 3
      for (let i = -1; i <= 1; i++) {
        g.beginPath(); g.moveTo(482, 244); g.lineTo(470 + i * 14, 205); g.stroke()
        g.fillStyle = '#f2d488'
        g.beginPath(); g.arc(470 + i * 14, 203, 6, 0, Math.PI * 2); g.fill()
      }
      // wing detail
      g.strokeStyle = 'rgba(120,80,20,0.6)'
      g.lineWidth = 3
      for (let i = 0; i < 5; i++) {
        g.beginPath(); g.arc(440, 560 + i * 14, 30 - i * 3, Math.PI * 0.6, Math.PI * 1.4); g.stroke()
      }
    }
    drawPeacock()
    g.save()
    g.translate(S, 0)
    g.scale(-1, 1)
    drawPeacock()
    g.restore()
    const t = tex(c)
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    return t
  })

/* ---------------- Pearl & gold bead curtain (alpha) ---------------- */
export const beadCurtainTexture = () =>
  memo('beads', () => {
    const W = 256, H = 256
    const [c, g] = canvas(W, H)
    for (let x = 6; x < W; x += 16) {
      for (let y = 4; y < H; y += 9) {
        const pearl = ((y / 9) | 0) % 3 !== 0
        g.fillStyle = pearl ? '#fff8e8' : '#e0b356'
        g.beginPath(); g.arc(x, y, pearl ? 2.6 : 3.2, 0, Math.PI * 2); g.fill()
      }
      g.fillStyle = 'rgba(255,240,200,0.5)'
      g.fillRect(x - 0.5, 0, 1, H)
    }
    return tex(c)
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

/* ---------------- View cutter stage fascia: blue chevrons (1 tile = 3 ft) ---------------- */
export const chevronTexture = () =>
  memo('chevron', () => {
    const W = 512, H = 128
    const [c, g] = canvas(W, H)
    g.fillStyle = '#e8f0ee'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#86bf98'
    g.fillRect(0, 0, W, 14)
    g.fillStyle = '#5d8fd0'
    g.fillRect(0, H - 10, W, 10)
    g.strokeStyle = '#3f6fb8'
    g.lineWidth = 4
    for (let i = 0; i < 8; i++) {
      const x = i * 64 + 8
      g.fillStyle = '#9fbfe8'
      g.beginPath()
      g.moveTo(x, 30); g.lineTo(x + 30, 30); g.lineTo(x + 50, 70); g.lineTo(x + 30, 110); g.lineTo(x, 110); g.lineTo(x + 20, 70); g.closePath()
      g.fill()
      g.stroke()
    }
    return tex(c, { repeat: [1 / 3, 1] })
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

/* ---------------- Play the Tabla station: rust-red board (client reference) ----------------
   8 × 10 ft board: script title and cocktail line at the top, a space for the drum skin
   in the middle (3D), the tagline below.                                                   */
export const tablaBoardTexture = () =>
  memo('tablaBoard', () => {
    const W = 820, H = 1024
    const [c, g] = canvas(W, H)
    const bg = g.createRadialGradient(W * 0.5, H * 0.42, 60, W * 0.5, H * 0.5, H * 0.75)
    bg.addColorStop(0, '#d2502f')
    bg.addColorStop(1, '#a8341d')
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#fbeee2'
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.font = 'italic 600 118px "Cormorant Garamond", Georgia, serif'
    g.fillText('Play the Tabla', W / 2, 225)
    g.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif'
    g.fillText('& get your special “SPICED GUAVA” cocktail', W / 2 + 40, 277)
    g.font = '600 40px "Cormorant Garamond", Georgia, serif'
    g.fillText('You Handle The Beat, I’ll Handle', W / 2, 645)
    g.fillText('The Shot!', W / 2, 693)
    return tex(c, { repeat: [1, 1] })
  })

/* ---------------- Persian rug (deep red field, ivory and navy medallion, patterned borders) ---------------- */
export const persianRugTexture = () =>
  memo('persianRug', () => {
    const W = 1024, H = 768
    const [c, g] = canvas(W, H)
    const r = rng(63)
    g.fillStyle = '#e9d9b8'
    g.fillRect(0, 0, W, H)
    // borders
    for (const [m, col] of [[0, '#7d1f1c'], [26, '#e9d9b8'], [40, '#9b2a22'], [92, '#e9d9b8'], [104, '#8a221e']]) {
      g.fillStyle = col
      g.fillRect(m, m, W - 2 * m, H - 2 * m)
    }
    // border motifs
    g.fillStyle = '#1f2d4a'
    for (let x = 60; x < W - 40; x += 34) for (const y of [66, H - 66]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill() }
    for (let y = 60; y < H - 40; y += 34) for (const x of [66, W - 66]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill() }
    // field pattern
    for (let i = 0; i < 900; i++) {
      g.fillStyle = ['#b33a2c', '#6e1a18', '#d9a861', '#1f2d4a', '#e9d9b8'][(r() * 5) | 0]
      g.globalAlpha = 0.35
      g.beginPath()
      g.arc(110 + r() * (W - 220), 110 + r() * (H - 220), 3 + r() * 6, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
    // central medallion
    g.save()
    g.translate(W / 2, H / 2)
    for (const [rx, ry, col] of [[250, 190, '#e9d9b8'], [220, 166, '#1f2d4a'], [180, 136, '#b33a2c'], [120, 92, '#e9d9b8'], [70, 54, '#1f2d4a'], [30, 24, '#d9a861']]) {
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
      g.fillStyle = '#e9d9b8'
      g.beginPath()
      g.arc(x, y, 34, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#1f2d4a'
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
