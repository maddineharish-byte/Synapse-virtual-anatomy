// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Activity, BookOpen, Scissors, Trophy, Users, Menu, X, Wifi, WifiOff } from 'lucide-react'
import { useState } from 'react'

export type NavMode = 'home' | 'atlas' | 'simulate' | 'challenge' | 'network'

interface NavbarProps {
  activeMode:   NavMode
  onModeChange: (mode: NavMode) => void
  wsConnected:  boolean
  arActive:     boolean
}

const NAV_ITEMS: { id: NavMode; label: string; sub: string; Icon: any }[] = [
  { id: 'home',      label: 'Home',      sub: 'Gateway',     Icon: Activity  },
  { id: 'atlas',     label: 'Atlas',     sub: 'Learning',    Icon: BookOpen  },
  { id: 'simulate',  label: 'Simulate',  sub: 'Dissection',  Icon: Scissors  },
  { id: 'challenge', label: 'Challenge', sub: 'Quiz',        Icon: Trophy    },
  { id: 'network',   label: 'Network',   sub: 'Collaborate', Icon: Users     },
]

export default function Navbar({ activeMode, onModeChange, wsConnected, arActive }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  // In AR mode the navbar hides — only a small exit button shows
  if (arActive) {
    return (
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={() => onModeChange('home')}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 glass px-4 py-2 rounded text-xs font-mono text-synapse-cyan border border-synapse-cyan/40 hover:border-synapse-cyan transition-all"
      >
        <X size={14} />
        EXIT AR
      </motion.button>
    )
  }

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0,   opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3 glass border-b border-synapse-cyan/10"
    >
      {/* Logo */}
      <button
        onClick={() => onModeChange('home')}
        className="flex items-center gap-3 group"
      >
        <div className="relative w-8 h-8">
          <div className="absolute inset-0 rounded-full border border-synapse-cyan/60 group-hover:border-synapse-cyan transition-colors" />
          <div className="absolute inset-1 rounded-full bg-synapse-cyan/10 group-hover:bg-synapse-cyan/20 transition-colors flex items-center justify-center">
            <Activity size={14} className="text-synapse-cyan" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-synapse-cyan animate-pulse" />
        </div>
        <div>
          <p className="font-display font-bold text-sm tracking-widest text-white leading-none">SYNAPSE</p>
          <p className="font-mono text-[9px] text-synapse-cyan/60 tracking-[0.3em] leading-none mt-0.5">VIRTUAL ANATOMY</p>
        </div>
      </button>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center gap-1">
        {NAV_ITEMS.map(({ id, label, sub, Icon }) => (
          <button
            key={id}
            onClick={() => onModeChange(id)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded transition-all duration-200 group ${
              activeMode === id
                ? 'text-synapse-cyan'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <Icon size={14} />
            <div className="text-left">
              <p className="font-display text-xs font-semibold tracking-wider leading-none">{label}</p>
              <p className="font-mono text-[9px] opacity-60 leading-none mt-0.5">{sub}</p>
            </div>
            {activeMode === id && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute inset-0 rounded border border-synapse-cyan/30 bg-synapse-cyan/5"
                transition={{ duration: 0.2 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Status + Mobile */}
      <div className="flex items-center gap-3">
        {/* WS Status */}
        <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-[10px] tracking-widest border ${
          wsConnected
            ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5'
            : 'text-red-400/70 border-red-400/20 bg-red-400/5'
        }`}>
          {wsConnected ? <Wifi size={10} /> : <WifiOff size={10} />}
          {wsConnected ? 'HAND TRACK: ON' : 'BACKEND: OFF'}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(v => !v)}
          className="md:hidden text-white/60 hover:text-white transition-colors p-1"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{  opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 glass border-b border-synapse-cyan/10 p-4 flex flex-col gap-2 md:hidden"
          >
            {NAV_ITEMS.map(({ id, label, sub, Icon }) => (
              <button
                key={id}
                onClick={() => { onModeChange(id); setMobileOpen(false) }}
                className={`flex items-center gap-3 px-4 py-3 rounded border transition-all ${
                  activeMode === id
                    ? 'border-synapse-cyan/40 bg-synapse-cyan/8 text-synapse-cyan'
                    : 'border-white/5 text-white/60 hover:text-white/80'
                }`}
              >
                <Icon size={16} />
                <div className="text-left">
                  <p className="font-display text-sm font-semibold">{label}</p>
                  <p className="font-mono text-xs opacity-60">{sub}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
