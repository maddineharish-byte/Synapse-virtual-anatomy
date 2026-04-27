// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { ArrowRight, Globe, BookOpen, Zap, Heart, Users, Award } from 'lucide-react'
import { SDG_STATS } from '../lib/anatomyData'
import type { NavMode } from './Navbar'

interface HeroProps {
  onModeChange: (mode: NavMode) => void
}

const FEATURE_CARDS = [
  {
    Icon:  Globe,
    color: '#00D4FF',
    title: 'SDG 3 — Good Health',
    body:  'Zero-cost cadaver access for medical students in Sub-Saharan Africa, South Asia, and Southeast Asia where physical labs are scarce or non-existent.',
    badge: 'UN SDG 3',
  },
  {
    Icon:  BookOpen,
    color: '#7B2FBE',
    title: 'SDG 4 — Quality Education',
    body:  'Gesture-driven dissection makes anatomy visceral and memorable. Research shows kinesthetic learning improves retention by 60% over passive video.',
    badge: 'UN SDG 4',
  },
  {
    Icon:  Zap,
    color: '#FFB800',
    title: 'Gesture-to-Mesh Architecture',
    body:  'Python MediaPipe streams 30fps pinch coordinates to Three.js via WebSocket. Zero controllers. Zero latency. Just your hands.',
    badge: 'PROPRIETARY',
  },
]

const TEAM_STATS = [
  { Icon: Heart,  value: '4.7B', label: 'Without Health Services' },
  { Icon: Users,  value: '300M', label: 'Underserved Med Students' },
  { Icon: Award,  value: '2026', label: 'Google Solution Challenge' },
]

export default function HeroSection({ onModeChange }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef })
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -120])

  return (
    <div ref={containerRef} className="relative min-h-screen flex flex-col">
      {/* ── Ambient Background ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="grid-bg absolute inset-0 opacity-60" />
        {/* Radial glows */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full bg-synapse-cyan/6 blur-[100px]" />
        <div className="absolute top-1/2 right-1/4 w-80 h-80 rounded-full bg-synapse-violet/8 blur-[80px]" />
        <div className="absolute bottom-1/4 left-1/2 w-64 h-64 rounded-full bg-synapse-red/5 blur-[80px]" />
      </div>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <motion.section
        style={{ y: parallaxY }}
        className="relative flex-1 flex flex-col items-center justify-center text-center px-6 pt-32 pb-20"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 glass-bright px-4 py-1.5 rounded-full mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-xs tracking-widest text-synapse-cyan/80">
            GOOGLE SOLUTION CHALLENGE 2026
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-bold text-6xl md:text-8xl leading-none tracking-tight mb-6"
        >
          <span className="text-white block">DISSECT</span>
          <span className="glow-cyan block"
            style={{
              background: 'linear-gradient(135deg, #00D4FF, #7B2FBE)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            REALITY.
          </span>
          <span className="text-white/40 text-4xl md:text-5xl block mt-2 font-light">
            Heal the World.
          </span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="max-w-2xl text-white/50 text-lg leading-relaxed mb-10"
        >
          The world's first gesture-driven AR anatomy platform. No controllers.
          No cadavers. Just your hands, a webcam, and the entire human body —
          floating in your room.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="flex flex-wrap gap-4 justify-center"
        >
          <button
            onClick={() => onModeChange('simulate')}
            className="btn-primary group"
          >
            <span className="relative z-10">Start Experience</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onModeChange('atlas')}
            className="inline-flex items-center gap-3 px-8 py-4 font-display font-semibold text-sm tracking-widest uppercase text-white/60 border border-white/10 rounded hover:border-white/30 hover:text-white/80 transition-all"
          >
            <BookOpen size={14} />
            Explore Atlas
          </button>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-px h-12 bg-gradient-to-b from-synapse-cyan/40 to-transparent animate-pulse" />
          <p className="font-mono text-[10px] tracking-widest text-white/20">SCROLL</p>
        </motion.div>
      </motion.section>

      {/* ── Stats Bar ─────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="relative border-y border-synapse-cyan/10 py-8 px-6"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-4">
          {TEAM_STATS.map(({ Icon, value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center gap-2"
            >
              <Icon size={18} className="text-synapse-cyan/60" />
              <p className="stat-num text-3xl md:text-5xl">{value}</p>
              <p className="font-mono text-[10px] md:text-xs tracking-widest text-white/30 uppercase">{label}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ── Vision Section ────────────────────────────────────────── */}
      <section className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="font-mono text-xs tracking-[0.4em] text-synapse-cyan/60 mb-4">THE VISION</p>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white">
              Global Medical Equity
              <br />
              <span className="text-synapse-cyan/70 text-2xl md:text-3xl font-light">through Accessible Technology</span>
            </h2>
          </motion.div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {FEATURE_CARDS.map(({ Icon, color, title, body, badge }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="cyber-border glass rounded-lg p-6 group hover:border-synapse-cyan/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-5">
                  <div
                    className="w-10 h-10 rounded flex items-center justify-center"
                    style={{ backgroundColor: `${color}18`, border: `1px solid ${color}40` }}
                  >
                    <Icon size={18} style={{ color }} />
                  </div>
                  <span
                    className="font-mono text-[9px] tracking-widest px-2 py-1 rounded"
                    style={{
                      color,
                      backgroundColor: `${color}15`,
                      border: `1px solid ${color}30`,
                    }}
                  >
                    {badge}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-white mb-3 group-hover:text-synapse-cyan transition-colors">
                  {title}
                </h3>
                <p className="text-white/45 text-sm leading-relaxed">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Section ──────────────────────────────────────────── */}
      <section className="relative py-24 px-6 border-t border-synapse-cyan/10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="font-mono text-xs tracking-[0.4em] text-synapse-cyan/60 mb-4">THE TECH</p>
            <h2 className="font-display font-bold text-4xl text-white mb-6">
              Python + AI,<br />
              <span style={{
                background: 'linear-gradient(135deg, #00D4FF, #7B2FBE)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>No Hardware.</span>
            </h2>
            <p className="text-white/50 leading-relaxed mb-8">
              MediaPipe tracks 21 hand landmarks per frame. A FastAPI server
              calculates Euclidean distance between Thumb_Tip and Index_Tip.
              When distance &lt; 0.055, a pinch event fires to the Three.js
              canvas over WebSocket — moving virtual surgical tools in real-time.
            </p>
            <div className="space-y-3">
              {[
                ['Python 3.10', 'MediaPipe · OpenCV · FastAPI'],
                ['Next.js 14',  'Three.js · React Three Fiber · Framer Motion'],
                ['WebSocket',   '30fps · Zero latency · NDC coordinate mapping'],
              ].map(([tech, desc]) => (
                <div key={tech} className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-synapse-cyan flex-shrink-0" />
                  <span className="font-mono text-xs text-synapse-cyan">{tech}</span>
                  <span className="text-white/30 text-xs">—</span>
                  <span className="text-white/40 text-xs">{desc}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Code preview block */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass rounded-xl overflow-hidden border border-synapse-cyan/10 relative scanlines"
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-synapse-cyan/10">
              {['#FF3D71','#FFB800','#00D4FF'].map(c => (
                <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c + '80' }} />
              ))}
              <span className="font-mono text-xs text-white/20 ml-2">main.py — pinch detection</span>
            </div>
            <pre className="p-5 text-xs font-mono leading-relaxed overflow-x-auto">
<span className="text-synapse-cyan/50">def</span>{' '}
<span className="text-synapse-cyan">euclidean</span>
<span className="text-white/60">(a, b):</span>{'\n'}
<span className="text-white/30">{'  '}return</span>
<span className="text-white/60"> math.sqrt(</span>{'\n'}
<span className="text-white/40">{'    '}(a.x - b.x)**2 +</span>{'\n'}
<span className="text-white/40">{'    '}(a.y - b.y)**2 +</span>{'\n'}
<span className="text-white/40">{'    '}(a.z - b.z)**2</span>{'\n'}
<span className="text-white/60">{'  '})</span>{'\n\n'}
<span className="text-synapse-cyan/50">if</span>
<span className="text-white/60"> euclidean(thumb, index)</span>{'\n'}
<span className="text-white/40">{'   '}{'<'}</span>
<span className="text-synapse-red"> 0.055</span>
<span className="text-white/40">:</span>{'\n'}
<span className="text-white/40">{'  '}await ws.send(</span>{'{'}{'\n'}
<span className="text-white/30">{'    '}"pinch"</span>
<span className="text-white/40">: </span>
<span className="text-emerald-400">true</span>
<span className="text-white/40">,</span>{'\n'}
<span className="text-white/30">{'    '}"x"</span>
<span className="text-white/40">: ndc_x,</span>{'\n'}
<span className="text-white/30">{'    '}"y"</span>
<span className="text-white/40">: ndc_y,</span>{'\n'}
<span className="text-white/30">{'    '}"z"</span>
<span className="text-white/40">: ndc_z</span>{'\n'}
<span className="text-white/40">{'  '}{'}'}</span>
<span className="text-white/60">)</span>
            </pre>
            {/* Scan line animation */}
            <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-synapse-cyan/40 to-transparent animate-scan" />
          </motion.div>
        </div>
      </section>

      {/* ── Team / CTA ────────────────────────────────────────────── */}
      <section className="relative py-24 px-6 border-t border-synapse-cyan/10">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="font-mono text-xs tracking-[0.4em] text-synapse-cyan/60 mb-4">THE TEAM</p>
            <h2 className="font-display font-bold text-4xl text-white mb-4">Synapse Solutions</h2>
            <p className="text-white/40 mb-2 font-mono text-sm">
              Sree Vidyanikethan Education Trust · Tirupati, Andhra Pradesh
            </p>
            <p className="text-white/30 text-sm mb-10">
              Built during Google Solution Challenge 2026 to bridge the global medical education gap.
            </p>
            <button
              onClick={() => onModeChange('simulate')}
              className="btn-primary text-lg px-10 py-5"
            >
              Enter the Dissection Room
              <ArrowRight size={18} />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-synapse-cyan/10 py-6 px-6">
        <p className="text-center font-mono text-[10px] text-white/20 tracking-widest">
          © 2026 SYNAPSE SOLUTIONS · GOOGLE SOLUTION CHALLENGE · ALL RIGHTS RESERVED ·
          PROPRIETARY GESTURE-TO-MESH SLICING ARCHITECTURE
        </p>
      </footer>
    </div>
  )
}
