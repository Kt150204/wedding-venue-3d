/**
 * Regenerates public/models/wedding-venue.glb and .usdz from the live scene.
 * Usage:  npm run dev   (in another terminal)   then   npm run export-models
 */
import fs from 'node:fs'
import { launch, openVenue } from './browser.mjs'

const url = process.argv[2] || 'http://localhost:5173/'
const out = new URL('../public/models/', import.meta.url)
fs.mkdirSync(out, { recursive: true })
const browser = await launch()
const page = await openVenue(browser, url, { viewport: { width: 1200, height: 800 } })
for (const kind of ['glb', 'usdz']) {
  const b64 = await page.evaluate(async (kind) => {
    const ex = await import('/src/export.js')
    const { sceneRef } = await import('/src/scene/refs.js')
    const blob = kind === 'glb' ? await ex.exportGLB(sceneRef.scene, { save: false }) : await ex.exportUSDZ(sceneRef.scene, { save: false })
    const buf = new Uint8Array(await blob.arrayBuffer())
    let s = ''
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000))
    return btoa(s)
  }, kind)
  const buf = Buffer.from(b64, 'base64')
  fs.writeFileSync(new URL(`wedding-venue.${kind}`, out), buf)
  console.log(`wedding-venue.${kind}: ${(buf.length / 1e6).toFixed(1)} MB`)
}
await browser.close()
