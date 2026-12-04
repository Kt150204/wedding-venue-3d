import { create } from 'zustand'
import { isSmallScreen, isTouch } from './three/util'

export const STEPS = [
  'Party lawn & site',
  'Decorative boundary',
  'Main curve stage & caravan',
  'Cradle stage & tabla station',
  'Guest seating',
  'Activities, DJ & tree highlights',
  'Entrance arches & pathway',
  'Peacock view cutter',
  'Dining & cocktail tables',
  'Food counters',
  'Kitchen shed & screen wall',
  'Floral installations',
  'Lighting & materials',
]

export const useStore = create((set, get) => ({
  phase: 'loading', // loading | intro | explore
  step: 0,
  setStep: (step) => set({ step }),
  ready: () => set({ phase: 'intro' }),
  enter: () => set({ phase: 'explore', cmd: { type: 'view', id: 'aerial', t: Date.now() } }),

  mode: 'orbit', // orbit | walk
  setMode: (mode) => set({ mode, cmd: { type: mode === 'walk' ? 'walk' : 'view', id: 'aerial', t: Date.now() } }),

  night: false,
  toggleNight: () => set({ night: !get().night }),

  labels: false,
  toggleLabels: () => set({ labels: !get().labels }),

  quality: isTouch || isSmallScreen ? 'auto' : 'high', // auto | high | low
  perfLow: false,
  setQuality: (quality) => set({ quality }),
  setPerfLow: (perfLow) => set({ perfLow }),

  selected: null,
  select: (id) => set({ selected: id, cmd: id ? { type: 'section', id, t: Date.now() } : get().cmd }),
  clearSelection: () => set({ selected: null }),

  /* camera command bus: {type:'view'|'section'|'walk'|'zoom'|'move', id, amount, t} */
  cmd: null,
  view: (id) => set({ cmd: { type: 'view', id, t: Date.now() }, mode: 'orbit' }),
  zoom: (amount) => set({ cmd: { type: 'zoom', amount, t: Date.now() } }),

  capture: 0,
  requestCapture: () => set({ capture: Date.now() }),

  toast: null,
  showToast: (text) => {
    set({ toast: { text, t: Date.now() } })
    setTimeout(() => {
      if (get().toast?.text === text) set({ toast: null })
    }, 3800)
  },
}))
