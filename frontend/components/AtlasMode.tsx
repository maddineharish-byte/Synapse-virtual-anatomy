// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { Suspense, useState, useMemo, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { ANATOMY_PARTS, type AnatomyPart } from '../lib/anatomyData'
import { BodySilhouette, OrganMesh }       from './SceneElements'
import type { HandData }                   from '../hooks/useHandTracking'

interface AtlasModeProps {
  primaryHand: HandData | null
  wsConnected: boolean
}

// ─── Info Panel ───────────────────────────────────────────────────────────────

interface InfoPanelProps {
  part: AnatomyPart
  onClose: () => void
}

function InfoPanel({ part, onClose }: InfoPanelProps) {
  const systemColors: Record<string, string> = {
    Nervous:        '#FF9999',
    Cardiovascular: '#FF3D71',
    Respiratory:    '#FFB8B8',
    Digestive:      '#FFCC88',
    Urinary:        '#DD6644',
    Lymphatic:      '#8855AA',
    Skeletal:       '#EEEEDD',
  }
  const color = systemColors[part.system] ?? '#00D4FF'

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{   opacity: 0, x: 30 }}
      className="absolute top-24 right-6 w-72 glass rounded-xl p-5 border border-synapse-cyan/20 z-20 shadow-2xl"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-mono text-[10px] tracking-widest mb-1" style={{ color }}>
            {part.system.toUpperCase()} SYSTEM
          </p>
          <h3 className="font-display font-bold text-xl text-white">{part.name}</h3>
        </div>
        <button
          onClick={onClose}
          className="text-white/30 hover:text-white/70 transition-colors font-mono text-lg leading-none"
        >
          ×
        </button>
      </div>
      <p className="text-white/55 text-sm leading-relaxed">{part.description}</p>
      <div
        className="mt-4 h-px"
        style={{ background: `linear-gradient(90deg, ${color}40, transparent)` }}
      />
      <div className="mt-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: color }} />
        <span className="font-mono text-xs" style={{ color }}>NEURAL IDENTIFIED</span>
      </div>
    </motion.div>
  )
}

// ─── Atlas Scene (Zero External Deps) ────────────────────────────────────────

interface AtlasSceneProps {
  hoveredId:  string | null
  selectedId: string | null
  onHover:    (id: string | null) => void
  onSelect:   (id: string) => void
  handPos:    THREE.Vector3 | null
}

function AtlasScene({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  handPos,
}: AtlasSceneProps) {
  const { gl, scene } = useThree()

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

  return (
    <>
      {/* Lights - Pure Three.js, no external Environment maps */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-10, 5, 10]} intensity={0.8} color="#00D4FF" />
      <pointLight position={[10, -5, 5]} intensity={0.5} color="#7B2FBE" />

      {/* Body outline */}
      <group scale={[1.6, 1.6, 1.6]}>
        <BodySilhouette />

        {/* Organs */}
        {ANATOMY_PARTS.map((part: AnatomyPart) => (
          <OrganMesh
            key={part.id}
            part={part}
            hovered={hoveredId  === part.id}
            selected={selectedId === part.id}
            onHover={onHover}
            onSelect={onSelect}
            pulseActive={false}
          />
        ))}
      </group>

      {/* Hand cursor */}
      {handPos && (
        <mesh position={handPos}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshStandardMaterial
            color="#00D4FF"
            emissive="#00D4FF"
            emissiveIntensity={1.5}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}

      <OrbitControls
        enablePan={false}
        maxDistance={8}
        minDistance={2}
        autoRotate={!hoveredId && !selectedId}
        autoRotateSpeed={0.5}
        enableDamping
      />
    </>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AtlasMode({ primaryHand, wsConnected }: AtlasModeProps) {
  const [hoveredId,  setHoveredId]  = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter,     setFilter]     = useState<string>('All')

  const systems = useMemo(
    () => ['All', ...Array.from(new Set(ANATOMY_PARTS.map(p => p.system)))],
    []
  )

  const selectedPart = selectedId ? ANATOMY_PARTS.find(p => p.id === selectedId) : null

  // Map NDC hand coords → Three.js world
  const handPos = useMemo(() => {
    if (!primaryHand) return null
    return new THREE.Vector3(
      primaryHand.x * 3.5,
      primaryHand.y * 2.5,
      primaryHand.z * 2 - 1
    )
  }, [primaryHand])

  return (
    <div className="fixed inset-0 flex flex-col" style={{ paddingTop: 56 }}>
      {/* System filter bar */}
      <div className="flex items-center gap-2 px-6 py-3 glass border-b border-synapse-cyan/10 overflow-x-auto z-20 flex-shrink-0">
        <span className="font-mono text-[10px] text-white/30 tracking-widest flex-shrink-0 uppercase font-bold">Protocol Filter:</span>
        {systems.map(sys => (
          <button
            key={sys}
            onClick={() => setFilter(sys)}
            className={`flex-shrink-0 px-3 py-1 rounded font-mono text-[10px] tracking-wider transition-all uppercase font-bold ${
              filter === sys
                ? 'bg-synapse-cyan/15 border border-synapse-cyan/40 text-synapse-cyan shadow-[0_0_10px_rgba(0,212,255,0.2)]'
                : 'text-white/30 hover:text-white/60 border border-transparent'
            }`}
          >
            {sys}
          </button>
        ))}
        <div className="ml-auto flex-shrink-0 flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-emerald-400' : 'bg-red-400/50'}`} />
          <span className="font-mono text-[9px] text-white/30 uppercase tracking-tighter">
            {wsConnected ? 'Neural Active' : 'Offline Engine'}
          </span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative">
        <Canvas
          camera={{ position: [0, 1, 5.5], fov: 45 }}
          style={{ background: 'transparent' }}
          gl={{ antialias: true, alpha: true, stencil: false, depth: true }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
          }}
        >
          <Suspense fallback={null}>
            <AtlasScene
              hoveredId={hoveredId}
              selectedId={selectedId}
              onHover={setHoveredId}
              onSelect={(id) => setSelectedId(prev => prev === id ? null : id)}
              handPos={handPos}
            />
          </Suspense>
        </Canvas>

        <AnimatePresence>
          {selectedPart && (
            <InfoPanel
              part={selectedPart}
              onClose={() => setSelectedId(null)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {hoveredId && !selectedId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{   opacity: 0, y: 10 }}
              className="absolute bottom-12 left-1/2 -translate-x-1/2 anatomy-label shadow-2xl"
            >
              {ANATOMY_PARTS.find(p => p.id === hoveredId)?.name}
            </motion.div>
          )}
        </AnimatePresence>

        {!hoveredId && !selectedId && (
          <div className="absolute bottom-6 left-6 glass px-4 py-2 rounded border border-white/5 shadow-xl">
            <p className="font-mono text-[10px] text-white/40 tracking-[0.2em] uppercase font-bold text-center">
              {wsConnected
                ? '👆 Neural identification active'
                : '🖱 Click to isolate structure'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
