import * as THREE from 'three'
import { useEffect, useMemo, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { STEPS, useStore } from '../store'
import { G } from '../three/materials'
import { isSmallScreen, isTouch } from '../three/util'
import { SECTIONS } from '../config/layout'
import { Atmosphere, Boundary, Ground, KitchenShed, SiteContext } from './Environment'
import { MainStage } from './MainStage'
import { Caravan } from './Caravan'
import { CradleStage } from './CradleStage'
import { TablaStation } from './TablaStation'
import { Seating } from './Seating'
import { Cabanas, DJBooth, FeatureTrees } from './Lounge'
import { ActivityStalls } from './ActivityStall'
import { Entrance } from './Entrance'
import { ViewCutter } from './ViewCutter'
import { Dining, FoodCounter } from './Dining'
import { Flowers } from './Flowers'
import { CameraRig } from './CameraRig'
import { Labels, SelectionRing } from './Overlays'
import { HitBox } from './common'
import { sceneRef } from './refs'

const MOBILE = isTouch || isSmallScreen
const SHADOW = MOBILE ? 2048 : 4096

function LawnAndSky() {
  return (
    <>
      <Atmosphere shadowSize={SHADOW} />
      <Ground />
      <SiteContext />
    </>
  )
}
function StageArea() {
  return (
    <>
      <MainStage />
    </>
  )
}
function CradleArea() {
  return (
    <>
      <CradleStage />
      <Caravan />
      <TablaStation />
    </>
  )
}
function Lounges() {
  return (
    <>
      <Cabanas />
      <ActivityStalls />
      <DJBooth />
      <FeatureTrees />
    </>
  )
}
const PARTS = [LawnAndSky, Boundary, StageArea, CradleArea, Seating, Lounges, Entrance, ViewCutter, Dining, FoodCounter, KitchenShed, Flowers]

/** Mounts the venue one section per frame so the loader shows real progress and the UI never freezes. */
function Progressive() {
  const step = useStore((s) => s.step)
  const setStep = useStore((s) => s.setStep)
  const ready = useStore((s) => s.ready)
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let cancelled = false
    if (step < PARTS.length) {
      const id = requestAnimationFrame(() => setTimeout(() => !cancelled && setStep(step + 1), 0))
      return () => {
        cancelled = true
        cancelAnimationFrame(id)
      }
    }
    if (step === PARTS.length) {
      const finish = () => {
        if (cancelled) return
        gl.shadowMap.needsUpdate = true
        setStep(STEPS.length)
        ready()
      }
      const p = gl.compileAsync ? gl.compileAsync(scene, camera) : Promise.resolve(gl.compile(scene, camera))
      p.then(() => requestAnimationFrame(finish)).catch(finish)
    }
    return () => {
      cancelled = true
    }
  }, [step, gl, scene, camera, setStep, ready])
  return PARTS.slice(0, Math.min(step, PARTS.length)).map((P, i) => <P key={i} />)
}

/** Static shadow map: rendered once, refreshed only when lighting changes (big mobile win). */
function ShadowManager() {
  const gl = useThree((s) => s.gl)
  const night = useStore((s) => s.night)
  const phase = useStore((s) => s.phase)
  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
  }, [gl, night, phase])
  return null
}

function Animator() {
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const k = 0.92 + Math.sin(t * 11) * 0.05 + Math.sin(t * 17.3) * 0.04
    const night = useStore.getState().night
    const b = night ? 1 : 0.7
    G.flame.color.setRGB(6 * k * b, 3.2 * k * b, 0.9 * k * b)
  })
  return null
}

function Capture({ manualRender }) {
  const capture = useStore((s) => s.capture)
  const [done, setDone] = useState(0)
  useFrame(({ gl, scene, camera }) => {
    if (manualRender) gl.render(scene, camera)
    if (capture && capture !== done) {
      setDone(capture)
      const url = gl.domElement.toDataURL('image/jpeg', 0.92)
      const a = document.createElement('a')
      a.href = url
      a.download = 'cradle-ceremony-3d.jpg'
      document.body.appendChild(a)
      a.click()
      a.remove()
      useStore.getState().showToast('Screenshot saved')
    }
  }, 2)
  return null
}

function SceneRef() {
  const { scene, gl, camera } = useThree()
  useEffect(() => {
    sceneRef.scene = scene
    sceneRef.gl = gl
    sceneRef.camera = camera
  }, [scene, gl, camera])
  return null
}

export default function Experience() {
  const quality = useStore((s) => s.quality)
  const perfLow = useStore((s) => s.perfLow)
  const setPerfLow = useStore((s) => s.setPerfLow)
  const night = useStore((s) => s.night)
  const phase = useStore((s) => s.phase)
  // MSAA + bloom produced black frames on some GPUs, so desktop anti-aliasing comes from supersampling (>= 1.5x)
  const maxDpr = MOBILE ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2)
  const [autoDpr, setAutoDpr] = useState(MOBILE ? Math.min(maxDpr, 1.5) : maxDpr)
  const low = quality === 'low' || (quality === 'auto' && perfLow)
  const dpr = quality === 'high' ? maxDpr : quality === 'low' ? 1 : autoDpr
  const effects = !low
  const loaded = phase !== 'loading'

  const glProps = useMemo(() => ({ antialias: !effects || MOBILE, powerPreference: 'high-performance', stencil: false }), [effects])

  return (
    <Canvas
      // no rendering while the venue is assembled; shaders are then compiled in parallel (compileAsync)
      frameloop={loaded ? 'always' : 'never'}
      shadows
      dpr={dpr}
      gl={glProps}
      camera={{ fov: 45, near: 0.5, far: 4000, position: [60, 60, 120] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1
      }}
      style={{ position: 'fixed', inset: 0, touchAction: 'none' }}
    >
      <SceneRef />
      <ShadowManager />
      <Animator />
      <CameraRig />
      <group name="venue">
        <Progressive />
      </group>
      {loaded && SECTIONS.map((s) => <HitBox key={s.id} section={s} />)}
      {loaded && <Labels />}
      {loaded && <SelectionRing />}
      {quality === 'auto' && loaded && (
        <PerformanceMonitor
          bounds={() => [38, 58]}
          flipflops={4}
          onIncline={() => setAutoDpr((d) => Math.min(maxDpr, +(d + 0.25).toFixed(2)))}
          onDecline={() => setAutoDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
          onFallback={() => setPerfLow(true)}
        />
      )}
      {effects ? (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={night ? 1.15 : 0.22} luminanceThreshold={night ? 0.82 : 1.15} luminanceSmoothing={0.25} radius={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : null}
      <Capture manualRender={!effects} />
    </Canvas>
  )
}
