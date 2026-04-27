// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { Suspense, useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE                  from 'three'
import { Trophy, RotateCcw, Zap, Target, Brain, Shield } from 'lucide-react'
import { ANATOMY_PARTS, QUIZ_CHALLENGES } from '../lib/anatomyData'
import { BodySilhouette, OrganMesh }      from './SceneElements'
import type { HandData }                  from '../hooks/useHandTracking'

type Difficulty = 'easy' | 'medium' | 'hard'

// ─── Score display ────────────────────────────────────────────────────────────

interface ScorePanelProps {
  score:      number
  streak:     number
  total:      number
  onRestart:  () => void
}

function ResultPanel({ score, streak, total, onRestart }: ScorePanelProps) {
  const pct = Math.round((score / total) * 100)
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 flex items-center justify-center z-30 px-4"
    >
      <div className="glass rounded-2xl p-8 md:p-10 text-center max-w-sm border border-synapse-cyan/20 shadow-2xl">
        <div className="w-20 h-20 bg-synapse-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-synapse-gold/30">
          <Trophy size={40} className="text-synapse-gold" />
        </div>
        <h2 className="font-display font-bold text-4xl text-white mb-2 tracking-tight">
          {pct >= 80 ? 'EXCELLENT!' : pct >= 50 ? 'GOOD EFFORT' : 'KEEP STUDYING'}
        </h2>
        <p className="font-mono text-synapse-cyan/60 text-sm mb-8 tracking-widest uppercase">
          {score}/{total} CORRECT &nbsp;·&nbsp; {pct}% ACCURACY
        </p>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass-dark p-4 rounded-xl border border-white/5">
            <p className="stat-num text-3xl">{score}</p>
            <p className="font-mono text-[10px] text-white/30 tracking-widest uppercase">CORRECT</p>
          </div>
          <div className="glass-dark p-4 rounded-xl border border-white/5">
            <p className="stat-num text-3xl">{streak}</p>
            <p className="font-mono text-[10px] text-white/30 tracking-widest uppercase">BEST STREAK</p>
          </div>
        </div>
        <button onClick={onRestart} className="btn-primary w-full justify-center">
          <RotateCcw size={14} /> Restart Session
        </button>
      </div>
    </motion.div>
  )
}

// ─── Quiz scene ───────────────────────────────────────────────────────────────

interface QuizSceneProps {
  targetId:   string | null
  hoveredId:  string | null
  onHover:    (id: string | null) => void
  onSelect:   (id: string) => void
  handPos:    THREE.Vector3 | null
  flashGreen: boolean
  flashRed:   boolean
  difficulty: Difficulty
  showPulse:  boolean
}

function QuizScene({ 
  targetId, 
  hoveredId, 
  onHover, 
  onSelect, 
  handPos, 
  flashGreen, 
  flashRed,
  difficulty,
  showPulse
}: QuizSceneProps) {
  const { gl } = useThree()
  const groupRef = useRef<THREE.Group>(null)

  // WebGL context loss handling
  useEffect(() => {
    const canvas = gl.domElement
    
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      console.warn('WebGL context lost in ChallengeMode')
    }

    const handleContextRestored = () => {
      console.log('WebGL context restored in ChallengeMode')
    }

    canvas.addEventListener('webglcontextlost', handleContextLost, false)
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false)

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', handleContextRestored)
      gl.dispose()
    }
  }, [gl])

  useFrame((state) => {
    if (groupRef.current && difficulty === 'hard') {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.3
    }
  })

  return (
    <>
      <ambientLight intensity={flashGreen ? 1.0 : flashRed ? 0.2 : 0.4} color={flashGreen ? '#00FF88' : flashRed ? '#FF3D71' : '#ffffff'} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#ffffff" castShadow />
      <pointLight position={[-3, 2, 2]} intensity={1.0} color="#00D4FF" />
      <Stars radius={100} depth={50} count={2000} fade speed={0.5} />

      <group ref={groupRef} scale={[1.6, 1.6, 1.6]}>
        <BodySilhouette />
        {ANATOMY_PARTS.map(part => (
          <OrganMesh
            key={part.id}
            part={part}
            hovered={hoveredId === part.id}
            selected={false}
            onHover={onHover}
            onSelect={onSelect}
            pulseActive={targetId === part.id && showPulse && !flashGreen && !flashRed}
          />
        ))}
      </group>

      {handPos && (
        <mesh position={handPos}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial
            color="#00D4FF"
            emissive="#00D4FF"
            emissiveIntensity={1.2}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}

      <OrbitControls 
        enablePan={false} 
        maxDistance={7} 
        minDistance={2.5} 
        autoRotate={difficulty === 'hard'} 
        autoRotateSpeed={0.8}
        enableDamping
      />
    </>
  )
}

// ─── Main Challenge Component ─────────────────────────────────────────────────

interface ChallengeModeProps {
  primaryHand: HandData | null
  wsConnected: boolean
}

export default function ChallengeMode({ primaryHand, wsConnected }: ChallengeModeProps) {
  const [phase,        setPhase]        = useState<'intro'|'playing'|'result'>('intro')
  const [difficulty,   setDifficulty]   = useState<Difficulty>('medium')
  const [qIdx,         setQIdx]         = useState<number>(0)
  const [score,        setScore]        = useState<number>(0)
  const [bestStreak,   setBestStreak]   = useState<number>(0)
  const [streak,       setStreak]       = useState<number>(0)
  const [hoveredId,    setHoveredId]    = useState<string | null>(null)
  const [timeLeft,     setTimeLeft]     = useState<number>(0)
  const [flashGreen,   setFlashGreen]   = useState<boolean>(false)
  const [flashRed,     setFlashRed]     = useState<boolean>(false)
  const [feedback,     setFeedback]     = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const filteredChallenges = useMemo(() => 
    QUIZ_CHALLENGES.filter(c => c.difficulty === difficulty),
  [difficulty])

  const challenge = filteredChallenges[qIdx]
  const total     = filteredChallenges.length

  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current)
  }

  const handleWrong = useCallback((msg = 'Wrong!') => {
    clearTimer()
    setStreak(0)
    setFlashRed(true)
    setFeedback(`✗ ${msg}`)
    setTimeout(() => {
      setFlashRed(false)
      setFeedback(null)
      if (qIdx + 1 >= total) {
        setPhase('result')
      } else {
        setQIdx(q => q + 1)
      }
    }, 1200)
  }, [qIdx, total])

  const startTimer = useCallback((ms: number) => {
    clearTimer()
    setTimeLeft(ms)
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 100) {
          clearTimer()
          handleWrong('TIME EXPIRED')
          return 0
        }
        return prev - 100
      })
    }, 100)
  }, [handleWrong])

  useEffect(() => {
    if (phase === 'playing' && challenge) {
      startTimer(challenge.timeMs)
    }
    return clearTimer
  }, [qIdx, phase, challenge, startTimer])

  const handleCorrect = (label: string) => {
    clearTimer()
    setScore(s => s + 1)
    const ns = streak + 1
    setStreak(ns)
    setBestStreak(b => Math.max(b, ns))
    setFlashGreen(true)
    setFeedback(`✓ EXCELLENT: ${label.toUpperCase()}`)
    setTimeout(() => {
      setFlashGreen(false)
      setFeedback(null)
      if (qIdx + 1 >= total) {
        setPhase('result')
      } else {
        setQIdx(q => q + 1)
      }
    }, 1200)
  }

  const handleSelect = (id: string) => {
    if (phase !== 'playing' || flashGreen || flashRed) return
    const part = ANATOMY_PARTS.find(p => p.id === id)
    if (id === challenge.target) {
      handleCorrect(part?.name ?? id)
    } else {
      handleWrong(`IDENTIFIED: ${part?.name.toUpperCase() ?? 'UNKNOWN'}`)
    }
  }

  const restart = () => {
    setPhase('intro')
    setQIdx(0)
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    clearTimer()
  }

  const handPos = useMemo(() => 
    primaryHand ? new THREE.Vector3(primaryHand.x * 3.5, primaryHand.y * 2.5, primaryHand.z * 2 - 1) : null
  , [primaryHand])

  return (
    <div className="fixed inset-0 flex flex-col" style={{ paddingTop: 56 }}>
      {phase === 'playing' && challenge && (
        <div className="timer-container flex-shrink-0">
          <div 
            className="timer-fill" 
            style={{ 
              width: `${(timeLeft / challenge.timeMs) * 100}%`,
              background: timeLeft < challenge.timeMs * 0.3 ? 'var(--red)' : 'var(--cyan)'
            }} 
          />
        </div>
      )}

      {phase === 'playing' && (
        <div className="flex items-center justify-between px-6 py-3 glass border-b border-synapse-cyan/10 z-20 flex-shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-white/30 tracking-widest uppercase font-bold text-center">Score</span>
              <span className="font-display font-bold text-lg text-synapse-gold text-center">{score}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-white/30 tracking-widest uppercase font-bold text-center">Streak</span>
              <span className="font-display font-bold text-lg text-synapse-cyan text-center">{streak}</span>
            </div>
          </div>
          
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 glass-bright px-4 py-1 rounded-full border border-white/5">
            <Shield size={12} className={difficulty === 'hard' ? 'text-synapse-red' : 'text-synapse-cyan'} />
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase font-bold">{difficulty} Training</span>
          </div>

          <div className="flex items-center gap-4 text-center">
            <div className="text-right flex flex-col">
              <span className="font-mono text-[10px] text-white/30 tracking-widest uppercase font-bold">Progress</span>
              <span className="font-display font-bold text-lg text-white/80">{qIdx + 1}<span className="text-white/20">/{total}</span></span>
            </div>
            <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center relative">
               <svg className="w-full h-full -rotate-90">
                 <circle
                   cx="20" cy="20" r="18"
                   fill="transparent"
                   stroke="currentColor"
                   strokeWidth="1.5"
                   className="text-white/5"
                 />
                 <circle
                   cx="20" cy="20" r="18"
                   fill="transparent"
                   stroke="currentColor"
                   strokeWidth="1.5"
                   strokeDasharray={113}
                   strokeDashoffset={113 - (113 * timeLeft) / (challenge?.timeMs ?? 1)}
                   className={timeLeft < (challenge?.timeMs ?? 0) * 0.3 ? 'text-synapse-red' : 'text-synapse-cyan'}
                 />
               </svg>
               <span className="absolute font-mono text-[10px] font-bold">{(timeLeft / 1000).toFixed(0)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 relative">
        {phase !== 'intro' && (
          <Canvas camera={{ position: [0, 1, 5.5], fov: 45 }} style={{ background: 'transparent' }}>
            <Suspense fallback={null}>
              <QuizScene
                targetId={challenge?.target ?? null}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                onSelect={handleSelect}
                handPos={handPos}
                flashGreen={flashGreen}
                flashRed={flashRed}
                difficulty={difficulty}
                showPulse={challenge?.showPulse ?? false}
              />
            </Suspense>
          </Canvas>
        )}

        {phase === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center grid-bg px-4"
          >
            <div className="text-center glass rounded-2xl p-8 md:p-10 max-w-lg w-full border border-synapse-cyan/20 shadow-2xl">
              <Trophy size={48} className="text-synapse-gold mx-auto mb-6" />
              <h2 className="font-display font-bold text-4xl text-white mb-4 tracking-tight">Neuro-Assessment</h2>
              <p className="text-white/40 text-sm leading-relaxed mb-10 max-w-xs mx-auto italic font-medium">
                Identify anatomical structures under pressure. Select your training level to begin.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map(level => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                      difficulty === level 
                        ? 'bg-synapse-cyan/10 border-synapse-cyan shadow-[0_0_20px_rgba(0,212,255,0.2)]' 
                        : 'bg-white/5 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {level === 'easy' && <Target size={20} className={difficulty === level ? 'text-synapse-cyan' : 'text-white/40'} />}
                    {level === 'medium' && <Shield size={20} className={difficulty === level ? 'text-synapse-cyan' : 'text-white/40'} />}
                    {level === 'hard' && <Zap size={20} className={difficulty === level ? 'text-synapse-cyan' : 'text-white/40'} />}
                    <span className={`font-mono text-[10px] tracking-widest uppercase font-bold ${difficulty === level ? 'text-synapse-cyan' : 'text-white/40'}`}>
                      {level}
                    </span>
                  </button>
                ))}
              </div>

              <button onClick={() => setPhase('playing')} className="btn-primary justify-center w-full py-4 text-base font-bold">
                Initialize Challenge Protocol
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'playing' && challenge && (
          <motion.div
            key={qIdx}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-6 left-1/2 -translate-x-1/2 z-20 w-full px-4 flex justify-center"
          >
            <div className="glass px-8 py-4 rounded-2xl border border-synapse-cyan/30 shadow-2xl flex items-center gap-4">
               <div className="w-10 h-10 rounded-full bg-synapse-cyan/10 flex items-center justify-center border border-synapse-cyan/20">
                 <Brain size={20} className="text-synapse-cyan animate-pulse" />
               </div>
               <div>
                 <p className="font-mono text-[10px] text-white/30 tracking-[0.2em] uppercase mb-1 font-bold">Training Objective</p>
                 <p className="font-display font-bold text-xl text-white tracking-tight uppercase">
                   {challenge.hint}
                 </p>
               </div>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, scale: 1.2 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{   opacity: 0, scale: 0.9 }}
              className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
            >
              <div
                className="glass-bright rounded-2xl px-12 py-6 border-2 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                style={{
                  borderColor: flashGreen ? '#00FF8860' : '#FF3D7160',
                  background:  flashGreen ? 'rgba(0,255,136,0.15)' : 'rgba(255,61,113,0.15)',
                }}
              >
                <p
                  className="font-display font-bold text-3xl text-center tracking-tighter"
                  style={{ color: flashGreen ? '#00FF88' : '#FF3D71' }}
                >
                  {feedback}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {phase === 'result' && (
          <ResultPanel
            score={score}
            streak={bestStreak}
            total={total}
            onRestart={restart}
          />
        )}
      </div>
    </div>
  )
}
