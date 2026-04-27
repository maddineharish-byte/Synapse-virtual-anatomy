// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { useRef, useState, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { ANATOMY_PARTS, type AnatomyPart } from '../lib/anatomyData'

// ─── Body Silhouette (Pure Three.js Primitives) ───────────────────────────────

function BodySilhouette() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00D4FF',
    transparent: true,
    opacity: 0.15,
    wireframe: false,
    side: THREE.DoubleSide,
    emissive: '#00D4FF',
    emissiveIntensity: 0.2,
  }), [])

  return (
    <group>
      {/* Head */}
      <mesh position={[0, 1.75, 0]} material={mat}>
        <sphereGeometry args={[0.14, 16, 16]} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 1.57, 0]} material={mat}>
        <cylinderGeometry args={[0.05, 0.06, 0.12, 12]} />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 1.05, 0]} material={mat}>
        <cylinderGeometry args={[0.22, 0.18, 0.85, 16]} />
      </mesh>
      {/* Pelvis */}
      <mesh position={[0, 0.55, 0]} material={mat}>
        <cylinderGeometry args={[0.2, 0.16, 0.22, 16]} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.38, 1.15, 0]} rotation={[0, 0, 0.4]} material={mat}>
        <cylinderGeometry args={[0.05, 0.045, 0.35, 10]} />
      </mesh>
      <mesh position={[0.38, 1.15, 0]} rotation={[0, 0, -0.4]} material={mat}>
        <cylinderGeometry args={[0.05, 0.045, 0.35, 10]} />
      </mesh>
      <mesh position={[-0.52, 0.85, 0]} rotation={[0, 0, 0.2]} material={mat}>
        <cylinderGeometry args={[0.04, 0.035, 0.3, 10]} />
      </mesh>
      <mesh position={[0.52, 0.85, 0]} rotation={[0, 0, -0.2]} material={mat}>
        <cylinderGeometry args={[0.04, 0.035, 0.3, 10]} />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.1, 0.22, 0]} material={mat}>
        <cylinderGeometry args={[0.08, 0.07, 0.4, 10]} />
      </mesh>
      <mesh position={[0.1, 0.22, 0]} material={mat}>
        <cylinderGeometry args={[0.08, 0.07, 0.4, 10]} />
      </mesh>
      <mesh position={[-0.1, -0.22, 0]} material={mat}>
        <cylinderGeometry args={[0.06, 0.05, 0.42, 10]} />
      </mesh>
      <mesh position={[0.1, -0.22, 0]} material={mat}>
        <cylinderGeometry args={[0.06, 0.05, 0.42, 10]} />
      </mesh>
    </group>
  )
}

// ─── Single Organ Mesh ────────────────────────────────────────────────────────

interface OrganProps {
  part:        AnatomyPart
  hovered:     boolean
  selected:    boolean
  onHover:     (id: string | null) => void
  onSelect:    (id: string) => void
  pulseActive: boolean
}

function OrganMesh({ part, hovered, selected, onHover, onSelect, pulseActive }: OrganProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const t       = useRef(Math.random() * Math.PI * 2)

  useFrame((_, delta) => {
    if (!meshRef.current) return
    t.current += delta

    const pulse = 1 + Math.sin(t.current * 1.5) * (pulseActive ? 0.05 : 0.02)
    if (!hovered && !selected) {
      meshRef.current.scale.setScalar(pulse)
    }
    const target = selected ? 1.15 : hovered ? 1.08 : 1.0
    meshRef.current.scale.lerp(
      new THREE.Vector3(target, target, target),
      0.12
    )
  })

  const color    = hovered || selected ? part.color : `${part.color}99`
  const emissive = selected ? part.color : hovered ? `${part.color}80` : '#000000'

  return (
    <mesh
      ref={meshRef}
      position={part.position}
      scale={part.scale}
      onPointerOver={(e) => { e.stopPropagation(); onHover(part.id)   }}
      onPointerOut={()  => onHover(null)}
      onClick={(e)      => { e.stopPropagation(); onSelect(part.id)   }}
    >
      {part.shape === 'capsule' && <capsuleGeometry args={[part.scale[0], part.scale[1], 8, 16]} />}
      {part.shape === 'box' && <boxGeometry args={[part.scale[0] * 2, part.scale[1] * 2, part.scale[2] * 2]} />}
      {part.shape === 'torus' && <torusGeometry args={[part.scale[0] * 0.7, part.scale[0] * 0.35, 12, 24]} />}
      {part.shape === 'sphere' && <sphereGeometry args={[part.scale[0], 24, 24]} />}
      
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={selected ? 0.5 : hovered ? 0.3 : 0}
        transparent
        opacity={hovered || selected ? 0.92 : 0.72}
        roughness={0.6}
        metalness={0.1}
      />
    </mesh>
  )
}

// ─── Floating hand cursor ─────────────────────────────────────────────────────

interface HandCursorProps {
  position: THREE.Vector3
  pinching: boolean
  visible:  boolean
}

function HandCursor({ position, pinching, visible }: HandCursorProps) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (ref.current) {
      ref.current.position.lerp(position, 0.2)
    }
  })

  if (!visible) return null

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[pinching ? 0.025 : 0.035, 12, 12]} />
      <meshStandardMaterial
        color={pinching ? '#FF3D71' : '#00D4FF'}
        emissive={pinching ? '#FF3D71' : '#00D4FF'}
        emissiveIntensity={0.8}
        transparent
        opacity={0.85}
      />
    </mesh>
  )
}

// ─── Floating tool ────────────────────────────────────────────────────────────

interface ToolProps {
  name:     string
  position: [number, number, number]
  grabbed:  boolean
  handPos:  THREE.Vector3 | null
}

function SurgicalTool({ name, position, grabbed, handPos }: ToolProps) {
  const ref   = useRef<THREE.Group>(null)
  const baseP = useMemo(() => new THREE.Vector3(...position), [position])

  useFrame((state) => {
    if (!ref.current) return
    if (grabbed && handPos) {
      ref.current.position.lerp(handPos, 0.25)
    } else {
      const t   = state.clock.elapsedTime
      const off = Math.sin(t * 0.8 + position[0]) * 0.04
      ref.current.position.lerp(
        new THREE.Vector3(baseP.x, baseP.y + off, baseP.z),
        0.05
      )
    }
    ref.current.rotation.y += 0.005
  })

  return (
    <group ref={ref} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.008, 0.18, 8]} />
        <meshStandardMaterial color="#CCDDEE" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.008, 0.06, 8]} />
        <meshStandardMaterial color="#EEFFF8" metalness={1} roughness={0} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.025, 0.003, 8, 24]} />
        <meshStandardMaterial
          color="#00D4FF"
          emissive="#00D4FF"
          emissiveIntensity={grabbed ? 1.5 : 0.6}
        />
      </mesh>
      <Html center distanceFactor={4}>
        <div className="anatomy-label" style={{ opacity: grabbed ? 0 : 0.8 }}>
          {name}
        </div>
      </Html>
    </group>
  )
}

export { OrganMesh, BodySilhouette, HandCursor, SurgicalTool }
export type { OrganProps }
