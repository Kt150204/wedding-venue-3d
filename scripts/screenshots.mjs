/**
 * Captures presentation screenshots into ./screenshots.
 * Usage:  npm run dev   (in another terminal)   then   npm run screenshots
 */
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { launch, openVenue } from './browser.mjs'

const url = process.argv[2] || 'http://localhost:5173/'
const dir = new URL('../screenshots/', import.meta.url)
fs.mkdirSync(dir, { recursive: true })
const browser = await launch()
const shots = [
  ['01-aerial-day', (s) => s.view('aerial')],
  ['02-main-stage', (s) => s.select('stage')],
  ['03-cradle-stage', (s) => s.select('cradle')],
  ['04-guest-seating', (s) => s.select('seating')],
  ['05-cabanas-dj', (s) => s.select('cabanas')],
  ['06-entrance', (s) => s.select('entrance')],
  ['07-view-cutter', (s) => s.select('viewcutter')],
  ['08-dining', (s) => s.select('dining')],
  ['09-buffet', (s) => s.select('buffet')],
  ['10-top-view', (s) => s.view('top')],
  ['11-walkthrough', (s) => s.setMode('walk')],
  ['12-aerial-evening', (s) => { s.setMode('orbit'); s.toggleNight() }],
  ['13-main-stage-evening', (s) => s.select('stage')],
  ['14-entrance-evening', (s) => s.select('entrance')],
]
const page = await openVenue(browser, url, { viewport: { width: 1920, height: 1080 } })
await page.evaluate(() => window.__venue.getState().enter())
await page.addStyleTag({ content: '.hud{display:none!important}' }) // clean renders without UI
for (const [name, fn] of shots) {
  await page.evaluate(`(${fn.toString()})(window.__venue.getState())`)
  await page.waitForTimeout(3200)
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.jpg`, dir)), type: 'jpeg', quality: 90 })
  console.log('saved', name)
}
await browser.close()
