// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { Suspense, useRef, useState, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'
import { Activity, Droplets, Wind } from 'lucide-react'
import { ANATOMY_PARTS, TOOLS } from '../lib/anatomyData'
import { BodySilhouette, OrganMesh, HandCursor, SurgicalTool } from './SceneElements'
import type { HandData } from '../hooks/useHandTracking'

// ─── Real-time Vitals Panel ──────────────────────────────────────────────────

function VitalsPanel() {
  const [heartRate, setHeartRate] = useState<number>(72)
  const [o2Level,   setO2Level]   = useState<number>(98)
  const [resp,      setResp]      = useState<number>(16)

  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(h => h + (Math.random() - 0.5) * 2)
      setO2Level(o => Math.min(100, Math.max(95, o + (Math.random() - 0.5) * 0.5)))
      setResp(r => Math.min(20, Math.max(12, r + (Math.random() - 0.5) * 0.4)))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="ar-hud bottom-24 right-6 flex flex-col gap-3 w-48 pointer-events-none">
      <div className="vitals-card shadow-2xl">
        <div className="flex items-center justify-between mb-1">
          <Activity size={14} className="text-synapse-red animate-heart-beat" />
          <span className="font-mono text-[10px] opacity-40 uppercase font-bold tracking-tighter">Heart Rate</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="font-display font-bold text-2xl text-white">{Math.round(heartRate)}</span>
          <span className="font-mono text-[10px] opacity-40">BPM</span>
        </div>
      </div>

      <div className="vitals-card shadow-2xl" style={{ borderLeftColor: '#00D4FF' }}>
        <div className="flex items-center justify-between mb-1">
          <Droplets size={14} className="text-synapse-cyan" />
          <span className="font-mono text-[10px] opacity-40 uppercase font-bold tracking-tighter">SpO2</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="font-display font-bold text-2xl text-white">{o2Level.toFixed(1)}</span>
          <span className="font-mono text-[10px] opacity-40">%</span>
        </div>
      </div>

      <div className="vitals-card shadow-2xl" style={{ borderLeftColor: '#FFB800' }}>
        <div className="flex items-center justify-between mb-1">
          <Wind size={14} className="text-synapse-gold" />
          <span className="font-mono text-[10px] opacity-40 uppercase font-bold tracking-tighter">Respiration</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="font-display font-bold text-2xl text-white">{Math.round(resp)}</span>
          <span className="font-mono text-[10px] opacity-40">/MIN</span>
        </div>
      </div>
    </div>
  )
}

// ─── AR HUD overlay ───────────────────────────────────────────────────────────

interface ARHudProps {
  gesture:   string
  heldTool:  string | null
  incisions: number
}

function ARHud({ gesture, heldTool, incisions }: ARHudProps) {
  return (
    <>
      <div className="ar-hud top-4 left-4 flex flex-col gap-1 pointer-events-none">
        <div className="glass px-3 py-1 rounded flex items-center gap-2 border border-white/5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold tracking-tighter uppercase text-[10px]">Neural Link: Active</span>
        </div>
        <div className="glass px-3 py-1 rounded border-l-2 border-synapse-red shadow-lg">
          GESTURE: <span className="text-white font-bold">{gesture.toUpperCase()}</span>
        </div>
        {heldTool && (
          <div className="glass px-3 py-1 rounded border-l-2 border-synapse-gold shadow-lg">
            TOOL: <span className="text-white font-bold">{heldTool.toUpperCase()}</span>
          </div>
        )}
      </div>

      <div className="ar-hud top-4 right-16 flex flex-col items-end gap-1 pointer-events-none">
        <div className="glass px-3 py-1 rounded border-r-2 border-synapse-red shadow-lg">
          INCISIONS: <span className="text-white font-bold">{incisions}</span>
        </div>
        <div className="glass px-3 py-1 rounded opacity-60 text-[9px] uppercase font-bold tracking-widest">Synapse AR v1.0.4</div>
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 glass px-6 py-3 rounded-full border border-synapse-cyan/30 shadow-2xl pointer-events-none backdrop-blur-xl">
        <p className="font-mono text-[10px] text-synapse-cyan/80 text-center whitespace-nowrap tracking-[0.2em] uppercase font-bold">
          Pinch <span className="text-white">GRAB</span> · Move <span className="text-white">POSITION</span> · Release <span className="text-white">PLACE</span>
        </p>
      </div>

      <VitalsPanel />
    </>
  )
}

// ─── Incision marker ─────────────────────────────────────────────────────────

function IncisionMark({ position }: { position: THREE.Vector3 }) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (ref.current) {
      ref.current.material.opacity = 0.4 + Math.sin(state.clock.elapsedTime * 2) * 0.2
    }
  })

  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.12, 0.015]} />
      <meshStandardMaterial
        color="#FF3D71"
        emissive="#FF3D71"
        emissiveIntensity={1}
        transparent
        opacity={0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

// ─── Main AR Scene (Zero External Deps) ───────────────────────────────────────

interface ARSceneProps {
  hand:         HandData | null
  grabbedTool:  string | null
  incisionPositions: THREE.Vector3[]
  onIncision:   (pos: THREE.Vector3) => void
}

function ARScene({
  hand,
  grabbedTool,
  incisionPositions,
  onIncision,
}: ARSceneProps) {
  const { gl } = useThree()
  const cadaverRef = useRef<THREE.Group>(null)
  const handPos    = useRef(new THREE.Vector3())

  // WebGL context loss handling
  useEffect(() => {
    const canvas = gl.domElement
    
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      console.warn('WebGL context lost - re-initializing...')
    }

    const handleContextRestored = () => {
      console.log('WebGL context restored')
      const extension = gl.getContext().getExtension('WEBGL_lose_context')
      if (extension) extension.restoreContext()
    }

    canvas.addEventListener('webglcontextlost', handleContextLost, false)
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false)

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', handleContextRestored)
      gl.dispose()
    }
  }, [gl])

  useFrame(() => {
    if (!hand) return
    const target = new THREE.Vector3(
      hand.x  * 2.8,
      hand.y  * 2.2,
      hand.z  * 1.5 - 0.5
    )
    handPos.current.lerp(target, 0.18)

    if (grabbedTool === 'scalpel' && cadaverRef.current && hand.pinch) {
      const torsoPos = new THREE.Vector3(0, 1.6, 0)
      if (handPos.current.distanceTo(torsoPos) < 0.5) {
        onIncision(handPos.current.clone())
      }
    }
  })

  const handVec = useMemo(() => 
    hand ? new THREE.Vector3(hand.x * 2.8, hand.y * 2.2, hand.z * 1.5 - 0.5) : null
  , [hand])

  return (
    <>
      {/* Lighting - Zero external deps */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 4]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-2, 3, 2]} intensity={1.0} color="#00D4FF" />
      <pointLight position={[ 2, 1, 3]} intensity={0.5} color="#7B2FBE" />
      <Stars radius={60} depth={30} count={1000} fade speed={0.3} />

      <group ref={cadaverRef} scale={[1.6, 1.6, 1.6]}>
        <BodySilhouette />
        {ANATOMY_PARTS.map(part => (
          <OrganMesh
            key={part.id}
            part={part}
            hovered={false}
            selected={false}
            onHover={() => {}}
            onSelect={() => {}}
            pulseActive={grabbedTool === 'scalpel'}
          />
        ))}
      </group>

      {TOOLS.map(tool => (
        <SurgicalTool
          key={tool.id}
          name={tool.name}
          position={tool.position}
          grabbed={grabbedTool === tool.id}
          handPos={handVec}
        />
      ))}

      {incisionPositions.map((pos, i) => (
        <IncisionMark key={i} position={pos} />
      ))}

      {hand && (
        <HandCursor
          position={handPos.current}
          pinching={hand.pinch}
          visible={true}
        />
      )}
    </>
  )
}

// ─── Webcam Background ────────────────────────────────────────────────────────

function WebcamBackground() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error,  setError]  = useState<boolean>(false)
  const [active, setActive] = useState<boolean>(false)

  useEffect(() => {
    let currentStream: MediaStream | null = null

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError(true)
      return
    }

    navigator.mediaDevices
      .getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' } })
      .then(stream => {
        currentStream = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setActive(true)
        }
      })
      .catch(() => setError(true))

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(t => t.stop())
      }
    }
  }, [])

  return (
    <>
      {active ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="fixed inset-0 w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)', zIndex: 0 }}
        />
      ) : (
        <div className="fixed inset-0 grid-bg" style={{ zIndex: 0 }}>
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80">
              <p className="font-mono text-[10px] text-synapse-red/60 uppercase tracking-widest font-bold">
                Camera Link Offline — Holographic Overlay Only
              </p>
            </div>
          )}
        </div>
      )}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(4,6,15,0.4) 0%, rgba(4,6,15,0.7) 100%)',
          zIndex: 1,
        }}
      />
    </>
  )
}

// ─── Exported Component ───────────────────────────────────────────────────────

interface SimulateModeProps {
  hand:        HandData | null
  wsConnected: boolean
}

export default function SimulateMode({ hand, wsConnected }: SimulateModeProps) {
  const [grabbedTool,  setGrabbedTool]  = useState<string | null>(null)
  const [incisions,    setIncisions]    = useState<THREE.Vector3[]>([])
  const lastIncision   = useRef<number>(0)

  const handleIncision = useCallback((pos: THREE.Vector3) => {
    const now = Date.now()
    if (now - lastIncision.current < 250) return
    lastIncision.current = now
    setIncisions(prev => [...prev.slice(-14), pos])
  }, [])

  useEffect(() => {
    if (!hand?.pinch) {
      setGrabbedTool(null)
      return
    }
    if (grabbedTool) return

    const hx = (hand?.x ?? 0) * 2.8
    const hy = (hand?.y ?? 0) * 2.2

    let closest  = Infinity
    let closestId: string | null = null

    for (const tool of TOOLS) {
      const dx = tool.position[0] - hx
      const dy = tool.position[1] - hy
      const d  = Math.sqrt(dx * dx + dy * dy)
      if (d < closest && d < 0.7) {
        closest   = d
        closestId = tool.id
      }
    }

    if (closestId) setGrabbedTool(closestId)
  }, [hand, grabbedTool])

  return (
    <div className="fixed inset-0" style={{ zIndex: 10 }}>
      <WebcamBackground />

      <div className="fixed inset-0" style={{ zIndex: 2 }}>
        <Canvas
          camera={{ position: [0, 1.2, 5], fov: 50 }}
          style={{ background: 'transparent' }}
          gl={{ antialias: true, alpha: true, stencil: false, depth: true }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
          }}
        >
          <Suspense fallback={null}>
            <ARScene
              hand={hand}
              grabbedTool={grabbedTool}
              incisionPositions={incisions}
              onIncision={handleIncision}
            />
          </Suspense>
        </Canvas>
      </div>

      <div className="fixed inset-0 z-10 pointer-events-none">
        <ARHud
          gesture={hand?.gesture ?? 'NONE'}
          heldTool={grabbedTool}
          incisions={incisions.length}
        />
      </div>

      {!wsConnected && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20">
          <div className="glass px-4 py-2 rounded-xl border border-synapse-red/30 shadow-2xl backdrop-blur-md">
            <p className="font-mono text-[10px] text-synapse-red font-bold tracking-[0.2em] uppercase">
              Neural Link Offline — Internal Override active
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
