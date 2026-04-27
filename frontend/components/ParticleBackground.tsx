// Copyright © 2026 Synapse Solutions. All Rights Reserved.
'use client'

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Particles({ count = 1200 }) {
  const mesh = useRef<THREE.Points>(null)

  // Generate random positions and velocities
  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 15
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15
      
      vel[i * 3 + 0] = (Math.random() - 0.5) * 0.005
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.005
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.005
    }
    return [pos, vel]
  }, [count])

  useFrame(() => {
    if (!mesh.current) return
    const positionsArr = mesh.current.geometry.attributes.position.array as Float32Array
    
    for (let i = 0; i < count; i++) {
      positionsArr[i * 3 + 0] += velocities[i * 3 + 0]
      positionsArr[i * 3 + 1] += velocities[i * 3 + 1]
      positionsArr[i * 3 + 2] += velocities[i * 3 + 2]

      // Bounds check
      if (Math.abs(positionsArr[i * 3 + 0]) > 7.5) velocities[i * 3 + 0] *= -1
      if (Math.abs(positionsArr[i * 3 + 1]) > 7.5) velocities[i * 3 + 1] *= -1
      if (Math.abs(positionsArr[i * 3 + 2]) > 7.5) velocities[i * 3 + 2] *= -1
    }
    mesh.current.geometry.attributes.position.needsUpdate = true
    mesh.current.rotation.y += 0.0005
  })

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.015}
        color="#00D4FF"
        transparent
        opacity={0.4}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export default function ParticleBackground() {
  return (
    <div className="fixed inset-0 -z-10 bg-[#04060F]">
      <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
        <Particles />
      </Canvas>
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, transparent 0%, rgba(4,6,15,0.8) 100%)'
        }}
      />
    </div>
  )
}
