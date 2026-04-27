// Copyright © 2026 Synapse Solutions. Google Solution Challenge 2026.
// All Rights Reserved. Proprietary Gesture-to-Mesh Slicing Architecture.
'use client'

import { useState, useCallback }  from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import Navbar,        { type NavMode } from '../components/Navbar'
import HeroSection                     from '../components/HeroSection'
import AtlasMode                       from '../components/AtlasMode'
import SimulateMode                    from '../components/SimulateMode'
import ChallengeMode                   from '../components/ChallengeMode'
import NetworkMode                     from '../components/NetworkMode'
import ErrorBoundary                   from '../components/ErrorBoundary'

import { useHandTracking }             from '../hooks/useHandTracking'

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SynapsePage() {
  const [mode, setMode] = useState<NavMode>('home')

  // WebSocket hand tracking — active in all modes
  const { data: handsData, connected: wsConnected } = useHandTracking({
    url:     'ws://localhost:8000/ws/hands',
    enabled: true,
  })

  const primary = handsData?.primary ?? null

  const handleModeChange = useCallback((next: NavMode) => {
    setMode(next)
  }, [])

  const isARActive = mode === 'simulate'

  return (
    <>
      {/* Persistent navbar — hides automatically in AR mode */}
      <Navbar
        activeMode={mode}
        onModeChange={handleModeChange}
        wsConnected={wsConnected}
        arActive={isARActive}
      />

      {/* Mode router */}
      <AnimatePresence mode="wait">
        {mode === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <HeroSection onModeChange={handleModeChange} />
          </motion.div>
        )}

        {mode === 'atlas' && (
          <motion.div
            key="atlas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0"
          >
            <ErrorBoundary>
              <AtlasMode
                primaryHand={primary}
                wsConnected={wsConnected}
              />
            </ErrorBoundary>
          </motion.div>
        )}

        {mode === 'simulate' && (
          <motion.div
            key="simulate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0"
            style={{ zIndex: 40 }}
          >
            <ErrorBoundary>
              <SimulateMode
                hand={primary}
                wsConnected={wsConnected}
              />
            </ErrorBoundary>
          </motion.div>
        )}

        {mode === 'challenge' && (
          <motion.div
            key="challenge"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0"
          >
            <ErrorBoundary>
              <ChallengeMode
                primaryHand={primary}
                wsConnected={wsConnected}
              />
            </ErrorBoundary>
          </motion.div>
        )}

        {mode === 'network' && (
          <motion.div
            key="network"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 overflow-y-auto"
          >
            <ErrorBoundary>
              <NetworkMode />
            </ErrorBoundary>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
