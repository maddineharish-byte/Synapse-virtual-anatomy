// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { useState, useCallback, useRef, useMemo, Suspense, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, PerspectiveCamera } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { Users, Copy, Check, Globe, Wifi, RefreshCw, Cpu, Activity } from 'lucide-react'

// ─── 3D Neural Network Visualization ──────────────────────────────────────────

function NeuralNetwork() {
  const { gl } = useThree()
  const count = 40
  const linesRef = useRef<THREE.LineSegments>(null)
  const pointsRef = useRef<THREE.Points>(null)

  // WebGL context loss handling
  useEffect(() => {
    const canvas = gl.domElement
    
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      console.warn('WebGL context lost in NetworkMode')
    }

    const handleContextRestored = () => {
      console.log('WebGL context restored in NetworkMode')
    }

    canvas.addEventListener('webglcontextlost', handleContextLost, false)
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false)

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', handleContextRestored)
      gl.dispose()
    }
  }, [gl])

  // Generate nodes
  const [nodes, connections] = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < count; i++) {
      pts.push(new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      ))
    }

    const linePts: THREE.Vector3[] = []
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (pts[i].distanceTo(pts[j]) < 4) {
          linePts.push(pts[i], pts[j])
        }
      }
    }

    return [pts, linePts]
  }, [count])

  const pointsGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(nodes)
  }, [nodes])

  const linesGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(connections)
  }, [connections])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.001
      pointsRef.current.rotation.x += 0.0005
    }
    if (linesRef.current) {
      linesRef.current.rotation.y += 0.001
      linesRef.current.rotation.x += 0.0005
      const material = linesRef.current.material as THREE.LineBasicMaterial
      material.opacity = 0.1 + Math.sin(state.clock.elapsedTime * 2) * 0.05
    }
  })

  return (
    <group scale={0.6}>
      <points ref={pointsRef} geometry={pointsGeometry}>
        <pointsMaterial size={0.15} color="#00D4FF" transparent opacity={0.6} />
      </points>
      <lineSegments ref={linesRef} geometry={linesGeometry}>
        <lineBasicMaterial color="#00D4FF" transparent opacity={0.1} />
      </lineSegments>
      <SignalPulses connections={connections} />
    </group>
  )
}

function SignalPulses({ connections }: { connections: THREE.Vector3[] }) {
  const pulses = useMemo(() => {
    return Array.from({ length: 8 }).map(() => ({
      index: Math.floor(Math.random() * (connections.length / 2)) * 2,
      speed: 0.01 + Math.random() * 0.02,
    }))
  }, [connections])

  return (
    <>
      {pulses.map((p, i) => (
        <Pulse key={i} start={connections[p.index]} end={connections[p.index + 1]} speed={p.speed} />
      ))}
    </>
  )
}

function Pulse({ start, end, speed }: { start: THREE.Vector3, end: THREE.Vector3, speed: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const progressRef = useRef<number>(Math.random())

  useFrame(() => {
    if (ref.current) {
      progressRef.current = (progressRef.current + speed) % 1
      ref.current.position.lerpVectors(start, end, progressRef.current)
    }
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshStandardMaterial color="#00D4FF" emissive="#00D4FF" emissiveIntensity={2} />
    </mesh>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface Peer {
  id: string
  name: string
  location: string
  active: boolean
  studying: string
}

const DEMO_PEERS: Peer[] = [
  { id: 'peer-1', name: 'Aditi M.',    location: 'Mumbai, IN',   active: true,  studying: 'Cardiovascular System' },
  { id: 'peer-2', name: 'Carlos R.',   location: 'São Paulo, BR', active: true,  studying: 'Nervous System'        },
  { id: 'peer-3', name: 'Aisha K.',    location: 'Nairobi, KE',  active: false, studying: 'Digestive System'      },
  { id: 'peer-4', name: 'Yuki T.',     location: 'Tokyo, JP',    active: true,  studying: 'Skeletal System'       },
]

function generateRoomCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

export default function NetworkMode() {
  const [roomCode,  setRoomCode]  = useState<string | null>(null)
  const [joinInput, setJoinInput] = useState<string>('')
  const [joined,    setJoined]    = useState<boolean>(false)
  const [copied,    setCopied]    = useState<boolean>(false)
  const [tab,       setTab]       = useState<'create'|'join'>('create')

  const createRoom = useCallback(() => {
    setRoomCode(generateRoomCode())
  }, [])

  const copyCode = useCallback(() => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [roomCode])

  const joinRoom = useCallback(() => {
    if (joinInput.trim().length >= 6) setJoined(true)
  }, [joinInput])

  return (
    <div className="fixed inset-0 overflow-y-auto grid-bg" style={{ paddingTop: 56 }}>
      <div className="fixed inset-0 z-0 opacity-40">
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 10]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#00D4FF" />
          <Suspense fallback={null}>
            <NeuralNetwork />
          </Suspense>
          <Stars radius={100} depth={50} count={1000} factor={4} fade speed={0.5} />
        </Canvas>
      </div>

      <div className="relative z-10 min-h-full flex flex-col items-center justify-start px-6 py-12">
        <div className="w-full max-w-4xl">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 glass-bright px-4 py-1.5 rounded-full mb-5 border border-synapse-cyan/20 shadow-[0_0_15px_rgba(0,212,255,0.1)]">
              <Globe size={12} className="text-synapse-cyan animate-pulse" />
              <span className="font-mono text-[10px] tracking-[0.2em] text-synapse-cyan font-bold uppercase">Global Synapse Network</span>
            </div>
            <h2 className="font-display font-bold text-5xl text-white mb-4 tracking-tight glow-cyan text-center">Network Mode</h2>
            <p className="text-white/40 text-sm max-w-md mx-auto leading-relaxed italic">
              Real-time collaborative neuro-assessment and AR dissection. Connect with specialists worldwide.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2 space-y-4"
            >
              <div className="glass rounded-2xl p-6 border border-white/5 flex flex-col h-full shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-synapse-cyan/60" />
                    <span className="font-mono text-[10px] tracking-widest text-white/40 uppercase font-bold">Active Peers</span>
                  </div>
                  <div className="flex items-center gap-1.5 glass px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono text-[9px] text-emerald-400 uppercase font-bold text-center">Live</span>
                  </div>
                </div>

                <div className="space-y-4 flex-1">
                  {DEMO_PEERS.map((peer, i) => (
                    <motion.div
                      key={peer.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.1 }}
                      className="group p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-synapse-cyan/5 hover:border-synapse-cyan/30 transition-all duration-300 cursor-pointer shadow-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${peer.active ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-white/10'}`} />
                          <p className="font-display text-sm font-bold text-white group-hover:text-synapse-cyan transition-colors">{peer.name}</p>
                        </div>
                        <p className="font-mono text-[9px] text-white/20 tracking-tighter">{peer.location}</p>
                      </div>
                      <div className="flex items-center gap-2 pl-5">
                        <Activity size={10} className="text-white/20" />
                        <p className="font-mono text-[10px] text-white/40 italic font-medium">{peer.studying}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2 text-white/20">
                    <Wifi size={12} />
                    <span className="font-mono text-[9px] uppercase tracking-widest font-bold">Network latency: 24ms</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-3"
            >
              <div className="glass rounded-2xl border border-white/5 overflow-hidden shadow-2xl h-full flex flex-col">
                <div className="flex bg-white/5 p-1">
                  {(['create', 'join'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={`flex-1 py-3 rounded-xl font-mono text-[11px] tracking-[0.2em] uppercase transition-all duration-500 font-bold ${
                        tab === t
                          ? 'text-synapse-cyan bg-[#0D1530] border border-synapse-cyan/30 shadow-lg'
                          : 'text-white/30 hover:text-white/60 hover:bg-white/5'
                      }`}
                    >
                      {t === 'create' ? 'Host Session' : 'Join Network'}
                    </button>
                  ))}
                </div>

                <div className="p-8 flex-1 flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    {tab === 'create' ? (
                      <motion.div
                        key="create"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="text-center"
                      >
                        {!roomCode ? (
                          <div className="space-y-8">
                            <div className="w-20 h-20 bg-synapse-cyan/5 rounded-full flex items-center justify-center mx-auto border border-synapse-cyan/20 shadow-inner">
                              <Cpu size={32} className="text-synapse-cyan" />
                            </div>
                            <div>
                              <p className="text-white/50 text-sm mb-2 font-display italic font-medium">Ready to lead a session?</p>
                              <p className="text-white/30 text-xs max-w-xs mx-auto leading-relaxed font-medium">
                                Creating a room establishes a high-bandwidth peer-to-peer connection for AR collaboration.
                              </p>
                            </div>
                            <button onClick={createRoom} className="btn-primary w-full justify-center py-4 font-bold tracking-widest">
                              <RefreshCw size={16} />
                              Initialize Protocol
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-8">
                            <p className="font-mono text-[10px] text-synapse-cyan tracking-[0.3em] uppercase font-bold">Session Auth Code</p>
                            <div className="relative group">
                              <div className="absolute -inset-1 bg-synapse-cyan/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 shadow-2xl"></div>
                              <div className="relative glass-bright py-8 rounded-2xl border border-synapse-cyan/30 flex items-center justify-center gap-4">
                                <span className="font-display font-bold text-5xl tracking-[0.4em] text-white glow-cyan pl-4">
                                  {roomCode}
                                </span>
                                <button
                                  onClick={copyCode}
                                  className="p-3 hover:bg-white/5 rounded-full transition-colors"
                                >
                                  {copied ? <Check size={24} className="text-emerald-400" /> : <Copy size={24} className="text-white/40" />}
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 justify-center glass p-3 rounded-xl border border-emerald-500/10 shadow-lg">
                              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              <span className="font-mono text-[10px] text-emerald-400/70 tracking-widest uppercase font-bold text-center">
                                Broadcasting... Standby for Peers
                              </span>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="join"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                      >
                        {!joined ? (
                          <div className="space-y-8 text-center">
                            <div className="w-20 h-20 bg-synapse-violet/10 rounded-full flex items-center justify-center mx-auto border border-synapse-violet/20 shadow-inner">
                              <Wifi size={32} className="text-synapse-violet" />
                            </div>
                            <p className="text-white/40 text-sm max-w-xs mx-auto leading-relaxed font-medium italic">
                              Synchronize your neural view with a remote specialist.
                            </p>
                            <div className="space-y-4">
                              <input
                                type="text"
                                maxLength={6}
                                placeholder="PROTO-ID"
                                value={joinInput}
                                onChange={e => setJoinInput(e.target.value.toUpperCase())}
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-6 py-4 font-mono text-2xl tracking-[0.5em] text-synapse-cyan placeholder:text-white/10 focus:outline-none focus:border-synapse-cyan/50 text-center uppercase transition-all shadow-inner"
                              />
                              <button
                                onClick={joinRoom}
                                disabled={joinInput.length < 6}
                                className="btn-primary w-full justify-center py-4 disabled:opacity-20 font-bold tracking-widest"
                              >
                                Connect to Node
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-4 space-y-6">
                            <div className="w-20 h-20 rounded-full bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center mx-auto animate-pulse shadow-inner">
                              <Check size={32} className="text-emerald-400" />
                            </div>
                            <div>
                              <p className="font-display font-bold text-2xl text-white mb-1 uppercase tracking-tight">Sync Established</p>
                              <p className="font-mono text-[10px] text-synapse-cyan tracking-[0.3em] font-bold uppercase">{joinInput}</p>
                            </div>
                            <div className="glass-dark rounded-xl p-6 space-y-4 text-left border border-white/5 shadow-inner">
                              {[
                                'P2P Hand Tracking Sync: OK',
                                'Shared Anatomy Metadata: OK',
                                'Audio Protocol: Connected',
                                'Latency: 28ms (Stable)'
                              ].map((s) => (
                                <div key={s} className="flex items-center gap-3">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                  <span className="font-mono text-[10px] text-white/40 tracking-wider font-bold">{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 p-6 glass rounded-2xl border border-white/5 flex flex-wrap items-center justify-around gap-8 shadow-2xl"
          >
            {[
              { label: 'Network Status', value: 'Encrypted', color: 'text-emerald-400' },
              { label: 'Region', value: 'US-East-1 (Edge)', color: 'text-white/60' },
              { label: 'Data Flow', value: '1.2 GB/S', color: 'text-synapse-cyan' },
              { label: 'Max Peers', value: '64 / Node', color: 'text-white/60' },
            ].map(item => (
              <div key={item.label} className="text-center">
                <p className="font-mono text-[9px] text-white/20 tracking-[0.2em] mb-1 font-bold uppercase">{item.label}</p>
                <p className={`font-mono text-xs font-bold tracking-widest ${item.color}`}>{item.value}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
