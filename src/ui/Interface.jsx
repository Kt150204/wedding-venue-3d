import { useEffect, useRef, useState } from 'react'
import { STEPS, useStore } from '../store'
import { SECTIONS, SECTION_BY_ID } from '../config/layout'
import { sceneRef, walkInput } from '../scene/refs'
import { isIOS } from '../three/util'
import {
  IcAR, IcArrow, IcCamera, IcClose, IcCube, IcExpand, IcFront, IcGauge, IcInfo, IcMinus, IcMoon, IcMore, IcOrbit, IcPlus,
  IcReset, IcRuler, IcShrink, IcSide, IcSun, IcTop, IcTurn, IcWalk,
} from './icons'

/* ======================= Loader ======================= */
export function Loader() {
  const phase = useStore((s) => s.phase)
  const step = useStore((s) => s.step)
  const pct = Math.round((Math.min(step, STEPS.length) / STEPS.length) * 100)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    document.getElementById('boot')?.remove()
  }, [])
  useEffect(() => {
    if (phase !== 'loading') {
      const t = setTimeout(() => setGone(true), 900)
      return () => clearTimeout(t)
    }
  }, [phase])
  if (gone) return null
  return (
    <div className={'loader' + (phase !== 'loading' ? ' out' : '')}>
      <div className="loader-inner">
        <Ornament />
        <div className="loader-title">Wedding Venue Design</div>
        <div className="loader-bar">
          <i style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <div className="loader-meta">
          <span>{STEPS[Math.min(step, STEPS.length - 1)]}</span>
          <span>{pct}%</span>
        </div>
      </div>
    </div>
  )
}

const Ornament = () => (
  <svg className="ornament" width="120" height="22" viewBox="0 0 120 22" aria-hidden="true">
    <path d="M2 11h44M74 11h44" stroke="currentColor" strokeWidth="0.8" />
    <path d="M60 3c3 4 7 6 11 8-4 2-8 4-11 8-3-4-7-6-11-8 4-2 8-4 11-8Z" fill="none" stroke="currentColor" strokeWidth="0.9" />
    <circle cx="60" cy="11" r="1.6" fill="currentColor" />
  </svg>
)

/* ======================= Intro ======================= */
export function Intro() {
  const phase = useStore((s) => s.phase)
  const enter = useStore((s) => s.enter)
  if (phase === 'explore') return null
  return (
    <div className={'intro' + (phase === 'intro' ? ' in' : '')}>
      <div className="intro-scrim" />
      <div className="intro-content">
        <div className="eyebrow">Interactive 3D Experience</div>
        <h1>
          Wedding Venue
          <br />
          Design
        </h1>
        <Ornament />
        <p>Walk the lawn, circle the stages and step inside every detail — the full venue, built to scale in 3D.</p>
        <button className="btn-primary" onClick={enter} disabled={phase !== 'intro'}>
          <IcCube size={18} /> Enter Experience
        </button>
        <div className="intro-foot">Explore in 3D · Works on phone, tablet &amp; desktop</div>
      </div>
    </div>
  )
}

/* ======================= Explore HUD ======================= */
function useFullscreen() {
  const [fs, setFs] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const on = () => setFs(!!(document.fullscreenElement || document.webkitFullscreenElement))
    document.addEventListener('fullscreenchange', on)
    document.addEventListener('webkitfullscreenchange', on)
    return () => {
      document.removeEventListener('fullscreenchange', on)
      document.removeEventListener('webkitfullscreenchange', on)
    }
  }, [])
  const toggle = () => {
    const el = document.documentElement
    const req = el.requestFullscreen || el.webkitRequestFullscreen
    const exit = document.exitFullscreen || document.webkitExitFullscreen
    if (fs) exit?.call(document)
    else if (req) req.call(el).catch?.(() => {})
    else useStore.getState().showToast('On iPhone: tap Share → “Add to Home Screen” for full-screen')
  }
  return [fs, toggle]
}

function IconBtn({ label, active, onClick, children, className = '' }) {
  return (
    <button className={'icon-btn ' + (active ? 'active ' : '') + className} onClick={onClick} aria-label={label} title={label}>
      {children}
    </button>
  )
}

export function HUD() {
  const phase = useStore((s) => s.phase)
  const night = useStore((s) => s.night)
  const labels = useStore((s) => s.labels)
  const mode = useStore((s) => s.mode)
  const s = useStore.getState()
  const [fs, toggleFs] = useFullscreen()
  const [menu, setMenu] = useState(false)
  const [about, setAbout] = useState(false)
  if (phase !== 'explore') return null
  return (
    <div className="hud">
      <header className="topbar">
        <div className="brand" onClick={() => s.view('aerial')}>
          <span className="brand-mark">W</span>
          <span className="brand-text">
            <b>Wedding Venue Design</b>
            <small>Interactive 3D</small>
          </span>
        </div>
        <div className="top-actions">
          <IconBtn label={night ? 'Daylight' : 'Evening lights'} onClick={s.toggleNight} active={night}>
            {night ? <IcSun /> : <IcMoon />}
          </IconBtn>
          <IconBtn label="Labels & dimensions" onClick={s.toggleLabels} active={labels}>
            <IcRuler />
          </IconBtn>
          <IconBtn label={fs ? 'Exit full screen' : 'Full screen'} onClick={toggleFs}>
            {fs ? <IcShrink /> : <IcExpand />}
          </IconBtn>
          <IconBtn label="More" onClick={() => setMenu(!menu)} active={menu}>
            <IcMore />
          </IconBtn>
        </div>
      </header>

      <nav className="rail" aria-label="Camera">
        <IconBtn label={mode === 'walk' ? 'Orbit view' : 'Walkthrough'} onClick={() => s.setMode(mode === 'walk' ? 'orbit' : 'walk')} active={mode === 'walk'} className="rail-walk">
          {mode === 'walk' ? <IcOrbit /> : <IcWalk />}
          <em>{mode === 'walk' ? 'Orbit' : 'Walk'}</em>
        </IconBtn>
        <span className="rail-sep" />
        <IconBtn label="Top view" onClick={() => s.view('top')}>
          <IcTop />
          <em>Top</em>
        </IconBtn>
        <IconBtn label="Front view" onClick={() => s.view('front')}>
          <IcFront />
          <em>Front</em>
        </IconBtn>
        <IconBtn label="Side view" onClick={() => s.view('side')}>
          <IcSide />
          <em>Side</em>
        </IconBtn>
        <IconBtn label="Reset camera" onClick={() => { s.clearSelection(); s.view('aerial') }}>
          <IcReset />
          <em>Reset</em>
        </IconBtn>
        <span className="rail-sep" />
        <IconBtn label="Zoom in" onClick={() => s.zoom(1)}>
          <IcPlus />
        </IconBtn>
        <IconBtn label="Zoom out" onClick={() => s.zoom(-1)}>
          <IcMinus />
        </IconBtn>
      </nav>

      <SectionBar />
      <InfoPanel />
      {mode === 'walk' && <WalkPad />}
      <GestureHint />
      {menu && <Menu onClose={() => setMenu(false)} onAbout={() => { setMenu(false); setAbout(true) }} />}
      {about && <About onClose={() => setAbout(false)} />}
    </div>
  )
}

/* ---------------- Section chips ---------------- */
const CHIPS = [{ id: 'aerial', short: 'Overview' }, ...['stage', 'caravan', 'cradle', 'tabla', 'seating', 'cabanas', 'cabanas2', 'dj', 'dj2', 'viewcutter', 'dining', 'buffet', 'entrance', 'pathway', 'kitchen'].map((id) => SECTION_BY_ID[id])]
function SectionBar() {
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  const view = useStore((s) => s.view)
  const clear = useStore((s) => s.clearSelection)
  const mode = useStore((s) => s.mode)
  return (
    <div className="chips" role="tablist">
      {CHIPS.map((c) => (
        <button
          key={c.id}
          className={'chip' + ((selected ?? 'aerial') === c.id ? ' on' : '')}
          onClick={() => {
            if (c.id === 'aerial') {
              clear()
              if (mode === 'walk') useStore.getState().setMode('orbit')
              else view('aerial')
            } else select(c.id)
          }}
        >
          {c.short}
        </button>
      ))}
    </div>
  )
}

/* ---------------- Info panel ---------------- */
function InfoPanel() {
  const selected = useStore((s) => s.selected)
  const clear = useStore((s) => s.clearSelection)
  const [open, setOpen] = useState(true)
  useEffect(() => setOpen(true), [selected])
  const s = selected ? SECTION_BY_ID[selected] : null
  if (!s) return null
  return (
    <aside className={'info' + (open ? '' : ' collapsed')}>
      <div className="info-head" onClick={() => setOpen(!open)}>
        <div>
          <div className="eyebrow">Venue section</div>
          <h2>{s.name}</h2>
        </div>
        <button className="icon-btn ghost" aria-label="Close" onClick={(e) => { e.stopPropagation(); clear() }}>
          <IcClose />
        </button>
      </div>
      <div className="info-body">
        <p>{s.desc}</p>
        <table>
          <tbody>
            {s.dims.map((d) => (
              <tr key={d.k}>
                <td>{d.k}</td>
                <td>
                  {d.v} <span className={'badge ' + (d.ok ? 'ok' : 'est')}>{d.ok ? 'From plan' : 'Estimated'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="info-actions">
          <button className="btn-ghost" onClick={() => useStore.setState({ cmd: { type: 'section', id: s.id, t: Date.now() } })}>
            <IcCamera size={16} /> Frame view
          </button>
          <button
            className="btn-ghost"
            onClick={() => {
              const st = useStore.getState()
              if (st.mode !== 'walk') useStore.setState({ mode: 'walk' })
              setTimeout(() => useStore.setState({ cmd: { type: 'section', id: s.id, t: Date.now() } }), 30)
            }}
          >
            <IcWalk size={16} /> Walk here
          </button>
        </div>
      </div>
    </aside>
  )
}

/* ---------------- Walk pad (hold to move) ---------------- */
function HoldBtn({ onDown, onUp, label, children }) {
  return (
    <button
      className="pad-btn"
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId)
        onDown()
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  )
}
function WalkPad() {
  useEffect(() => () => Object.assign(walkInput, { f: 0, s: 0, turn: 0 }), [])
  const set = (k, v) => () => (walkInput[k] = v)
  return (
    <div className="walkpad">
      <div className="pad">
        <span />
        <HoldBtn label="Walk forward" onDown={set('f', 1)} onUp={set('f', 0)}>
          <IcArrow dir="up" />
        </HoldBtn>
        <span />
        <HoldBtn label="Turn left" onDown={set('turn', 1)} onUp={set('turn', 0)}>
          <IcTurn dir="left" />
        </HoldBtn>
        <span className="pad-dot" />
        <HoldBtn label="Turn right" onDown={set('turn', -1)} onUp={set('turn', 0)}>
          <IcTurn dir="right" />
        </HoldBtn>
        <span />
        <HoldBtn label="Walk back" onDown={set('f', -1)} onUp={set('f', 0)}>
          <IcArrow dir="down" />
        </HoldBtn>
        <span />
      </div>
      <div className="walk-hint">Drag to look around · Tap the lawn to walk there</div>
    </div>
  )
}

/* ---------------- First-time gesture hint ---------------- */
function GestureHint() {
  const [show, setShow] = useState(true)
  const mode = useStore((s) => s.mode)
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 6500)
    const hide = () => setShow(false)
    window.addEventListener('pointerdown', hide, { once: true })
    return () => {
      clearTimeout(t)
      window.removeEventListener('pointerdown', hide)
    }
  }, [])
  if (!show || mode !== 'orbit') return null
  const touch = matchMedia('(pointer: coarse)').matches
  return (
    <div className="gesture-hint">
      {touch ? 'Drag to rotate · Pinch to zoom · Two fingers to pan · Tap any structure' : 'Drag to rotate · Scroll to zoom · Right-drag to pan · Click any structure'}
    </div>
  )
}

/* ---------------- Toast ---------------- */
export function Toast() {
  const toast = useStore((s) => s.toast)
  if (!toast) return null
  return (
    <div className="toast" key={toast.t}>
      {toast.text}
    </div>
  )
}

/* ---------------- More menu ---------------- */
async function staticModel(path) {
  try {
    const r = await fetch(path, { method: 'HEAD' })
    return r.ok && Number(r.headers.get('content-length') || 1) > 0 ? path : null
  } catch {
    return null
  }
}
function Menu({ onClose, onAbout }) {
  const quality = useStore((s) => s.quality)
  const setQuality = useStore((s) => s.setQuality)
  const toast = useStore((s) => s.showToast)
  const requestCapture = useStore((s) => s.requestCapture)
  const [busy, setBusy] = useState(null)
  const ref = useRef()
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && !e.target.closest?.('.icon-btn') && onClose()
    window.addEventListener('pointerdown', h)
    return () => window.removeEventListener('pointerdown', h)
  }, [onClose])

  const glb = async () => {
    setBusy('glb')
    try {
      const url = await staticModel('./models/wedding-venue.glb')
      if (url) {
        const a = document.createElement('a')
        a.href = url
        a.download = 'wedding-venue.glb'
        a.click()
      } else {
        toast('Preparing 3D model…')
        const { exportGLB } = await import('../export')
        await exportGLB(sceneRef.scene)
      }
    } catch (e) {
      console.error(e)
      toast('Could not export the model on this device')
    }
    setBusy(null)
  }
  const ar = async () => {
    setBusy('ar')
    try {
      let url = await staticModel('./models/wedding-venue.usdz')
      const { exportUSDZ, openQuickLook } = await import('../export')
      if (!url) {
        toast('Preparing AR model…')
        const blob = await exportUSDZ(sceneRef.scene, { save: !isIOS })
        url = URL.createObjectURL(blob)
      }
      if (isIOS) openQuickLook(url)
      else if (url.startsWith('./')) {
        const a = document.createElement('a')
        a.href = url
        a.download = 'wedding-venue.usdz'
        a.click()
      }
    } catch (e) {
      console.error(e)
      toast('AR model is not available on this device')
    }
    setBusy(null)
  }
  return (
    <div className="menu" ref={ref}>
      <button onClick={() => { requestCapture(); onClose() }}>
        <IcCamera size={18} /> Save screenshot
      </button>
      <button onClick={glb} disabled={!!busy}>
        <IcCube size={18} /> {busy === 'glb' ? 'Preparing…' : 'Download 3D model (GLB)'}
      </button>
      <button onClick={ar} disabled={!!busy}>
        <IcAR size={18} /> {busy === 'ar' ? 'Preparing…' : isIOS ? 'View in AR (Quick Look)' : 'Download AR model (USDZ)'}
      </button>
      <div className="menu-sep" />
      <div className="menu-label">
        <IcGauge size={16} /> Graphics quality
      </div>
      <div className="seg">
        {[['auto', 'Auto'], ['high', 'High'], ['low', 'Battery']].map(([k, l]) => (
          <button key={k} className={quality === k ? 'on' : ''} onClick={() => { setQuality(k); useStore.getState().setPerfLow(false) }}>
            {l}
          </button>
        ))}
      </div>
      <div className="menu-sep" />
      <button onClick={onAbout}>
        <IcInfo size={18} /> Dimensions &amp; assumptions
      </button>
    </div>
  )
}

function About({ onClose }) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="info-head">
          <div>
            <div className="eyebrow">Scale &amp; accuracy</div>
            <h2>Dimensions &amp; assumptions</h2>
          </div>
          <button className="icon-btn ghost" aria-label="Close" onClick={onClose}>
            <IcClose />
          </button>
        </div>
        <div className="info-body">
          <p>
            Built in feet on the <b>Party Lawn</b> of the convention-hall master plan (40,000 sq.ft). The lawn outline and kitchen shed come
            from that plan; the stage and cradle sizes come from the decor plan. Everything else is a proportional estimate from the decor
            plan and standard event-furniture sizes. Turn on <b>Labels</b> (ruler icon) to see measurements in the scene.
          </p>
          <table>
            <tbody>
              <tr><td>Main curve stage</td><td>60 × 32 ft, semi-circle 16 ft deep <span className="badge ok">From plan</span></td></tr>
              <tr><td>LED screens</td><td>2 × (12 × 12 ft) <span className="badge ok">From plan</span></td></tr>
              <tr><td>Cradle stage</td><td>24 × 20 ft <span className="badge ok">From plan</span></td></tr>
              <tr><td>Party lawn</td><td>303 / 278′-5″ × 135′-11″ (40,000 sq.ft) <span className="badge ok">From plan</span></td></tr>
              <tr><td>Kitchen shed</td><td>20 × 60 ft, 15 ft screen wall <span className="badge ok">From plan</span></td></tr>
              <tr><td>Stage height</td><td>≈ 3 ft <span className="badge est">Estimated</span></td></tr>
              <tr><td>Backdrop height</td><td>≈ 18 ft above stage <span className="badge est">Estimated</span></td></tr>
              <tr><td>Lounge sofas</td><td>Curved bouclé, ≈ 8.5 × 3.4 ft <span className="badge est">Estimated</span></td></tr>
              <tr><td>Activity cabanas</td><td>≈ 13 × 12 ft <span className="badge est">Estimated</span></td></tr>
              <tr><td>View cutter</td><td>≈ 42 × 19 ft <span className="badge est">Estimated</span></td></tr>
              <tr><td>Vanity caravan</td><td>≈ 36 × 8.5 ft <span className="badge est">Estimated</span></td></tr>
              <tr><td>Standing cocktail tables</td><td>2 × 3.5 ft (10) <span className="badge ok">From catalogue</span></td></tr>
              <tr><td>Dining tables</td><td>≈ 9 ft ring tables, 12 seats (10); square plate station ≈ 6 × 6 ft <span className="badge est">Estimated</span></td></tr>
              <tr><td>Food counters (U)</td><td>≈ 107 ft west run + 2 × 66 ft arms, 3 ft deep <span className="badge est">Estimated</span></td></tr>
            </tbody>
          </table>
          <p className="muted">
            Cradle stage orientation: the plan draws it as 20 ft across × 24 ft tall while labelling it 24 ft (W) × 20 ft (D); it is turned to face
            the main stage, with the 24 ft side as its front. Furniture counts follow the client layout sketch (18 sofas, 30 chairs,
            10 ring tables of 12, a plate station, 10 standing tables); exact spacing is estimated. The decor plan is laid along the lawn with the stage at the east
            end and the food counters wrapping the dining area in front of the kitchen screen wall; the master plan is marked
            N.T.S., so its written dimensions are used. Surrounding buildings are context only (approximate footprints, estimated heights).
          </p>
        </div>
      </div>
    </div>
  )
}

