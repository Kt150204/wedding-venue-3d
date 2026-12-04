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
  ['02-top-view-plan', (s) => s.view('top')],
  ['03-site-side', (s) => s.view('side')],
  ['04-main-stage', (s) => s.select('stage')],
  ['04a-flute-sculpture', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(-8, 11, -22, 0, 11, -48, true) }],
  ['04b-vanity-caravan', (s) => s.select('caravan')],
  ['05-cradle-stage', (s) => s.select('cradle')],
  ['05b-tabla-station', (s) => s.select('tabla')],
  ['06-guest-seating', (s) => s.select('seating')],
  ['07-sofa-closeup', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(10.5, 4.6, -19.8, 9.15, 1.7, -11.2, true) }],
  ['08-activities', (s) => s.select('cabanas')],
  ['08b-kundan-mehndi', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(37, 7.5, 34, 57, 3.2, 24, true) }],
  ['08c-thali-covers', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(37, 8, 52, 57, 3.5, 42, true) }],
  ['08e-activities-entrance', (s) => s.select('cabanas2')],
  ['08f-activity-stalls', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(38, 7, 87, 58, 4, 87, true) }],
  ['08d-stage-wing', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(24, 9, -18, 34, 5, -48, true) }],
  ['09-dj', (s) => s.select('dj')],
  ['09a-dj-right', (s) => s.select('dj2')],
  ['09b-entrance-pathway', (s) => s.select('pathway')],
  ['10-view-cutter', (s) => s.select('viewcutter')],
  ['10b-peacock-beads', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(4, 8.5, 106, -4, 8.5, 123.5, true) }],
  ['11-dining', (s) => s.select('dining')],
  ['11a-ring-table', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(-33, 9, 145, -25, 2.5, 155, true) }],
  ['11b-cocktail-tables', (s) => { s.clearSelection(); window.__rig.controls.setLookAt(-7.5, 5.2, 165, -7.5, 2.6, 183, true) }],
  ['12-buffet-screen-wall', (s) => s.select('buffet')],
  ['13-walkthrough', (s) => s.setMode('walk')],
  ['14-aerial-evening', (s) => { s.setMode('orbit'); s.toggleNight() }],
  ['15-main-stage-evening', (s) => s.select('stage')],
  ['16-entrance-evening', (s) => s.select('entrance')],
  ['17-view-cutter-evening', (s) => s.select('viewcutter')],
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
