import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { rings } from '../data/stack.js'
import { env } from '../hooks/env.js'

const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)
const RADII = [2.3, 3.6, 4.9]
const TILTS = [[0.95, 0, 0.25], [0.8, 0, -0.4], [1.05, 0, 0.75]]
const SPEEDS = [0.16, -0.11, 0.075]

function Core() {
  const ico = useRef(), glow = useRef()
  useFrame(({ clock }) => {
    const t = env.reduce ? 3 : clock.elapsedTime
    ico.current.rotation.y = t * 0.3; ico.current.rotation.x = t * 0.17
    const p = 1 + Math.sin(t * 1.6) * 0.06
    glow.current.scale.setScalar(p)
  })
  return (
    <group>
      <mesh ref={ico}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshBasicMaterial color="#06b6d4" wireframe transparent opacity={0.9} />
      </mesh>
      <mesh><icosahedronGeometry args={[0.5, 2]} /><meshBasicMaterial color="#1d4ed8" /></mesh>
      <mesh ref={glow}><sphereGeometry args={[1.25, 24, 24]} /><meshBasicMaterial color="#7c3aed" transparent opacity={0.13} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  )
}

const wp = new THREE.Vector3()
function Block({ label, color, angle, radius, index, assemble, hovered, setHovered, labels }) {
  const ref = useRef(), mesh = useRef(), sv = useRef(new THREE.Vector3())
  const scatter = useMemo(() => new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12), [])
  const target = useMemo(() => new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0), [angle, radius])
  const hot = hovered === label
  useFrame(({ clock, camera, size }) => {
    const k = ease((assemble.current - index * 0.045) / 1.4)
    ref.current.position.lerpVectors(scatter, target, k)
    ref.current.scale.setScalar(0.2 + 0.8 * k)
    const t = env.reduce ? 0 : clock.elapsedTime
    mesh.current.rotation.x = t * 0.5 + index; mesh.current.rotation.y = t * 0.7
    mesh.current.scale.lerp(sv.current.setScalar(hot ? 1.5 : 1), 0.18)
    // étiquette DOM suivant le bloc (projection écran)
    const el = labels.current[label]
    if (el) {
      ref.current.getWorldPosition(wp); wp.project(camera)
      const w = el.offsetWidth || 60
      const x = Math.min(size.width - w / 2 - 4, Math.max(w / 2 + 4, (wp.x * 0.5 + 0.5) * size.width)), y = (-wp.y * 0.5 + 0.5) * size.height + 26 * ref.current.scale.x
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`
      el.style.opacity = k * Math.min(1, Math.max(0.35, 1.25 - wp.z * 12 + 11))
    }
  })
  return (
    <group ref={ref}>
      <mesh ref={mesh}>
        <boxGeometry args={[0.36, 0.36, 0.36]} />
        <meshBasicMaterial color={hot ? color : '#070b16'} />
        <Edges color={color} threshold={15} />
      </mesh>
      <mesh onPointerOver={(e) => { e.stopPropagation(); setHovered(label) }} onPointerOut={() => setHovered(null)}>
        <sphereGeometry args={[0.5, 8, 8]} /><meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}

function Ring({ ring, i, assemble, hovered, setHovered, labels }) {
  const spin = useRef()
  useFrame((_, dt) => {
    const slow = hovered && ring.items.includes(hovered) ? 0.15 : 1
    if (!env.reduce) spin.current.rotation.z += dt * SPEEDS[i] * slow
  })
  const n = ring.items.length
  return (
    <group rotation={TILTS[i]}>
      <mesh><ringGeometry args={[RADII[i] - 0.008, RADII[i] + 0.008, 160]} /><meshBasicMaterial color={ring.color} transparent opacity={0.3} side={THREE.DoubleSide} /></mesh>
      <group ref={spin}>
        {ring.items.map((label, k) => (
          <Block key={label} label={label} color={ring.color} angle={(k / n) * Math.PI * 2} radius={RADII[i]} index={i * 6 + k} assemble={assemble} hovered={hovered} setHovered={setHovered} labels={labels} />
        ))}
      </group>
    </group>
  )
}

function System({ hovered, setHovered, labels }) {
  const root = useRef(), assemble = useRef(env.reduce ? 99 : 0)
  useFrame(({ pointer, size }, dt) => {
    assemble.current += dt
    const s = size.width < 700 ? 0.72 : size.width < 1000 ? 0.8 : 1
    root.current.scale.setScalar(s)
    if (env.tier === 'high' && !env.reduce) {
      root.current.rotation.y += (pointer.x * 0.35 - root.current.rotation.y) * 0.05
      root.current.rotation.x += (-pointer.y * 0.25 - root.current.rotation.x) * 0.05
    }
  })
  return (
    <group ref={root}>
      <Core />
      {rings.map((r, i) => <Ring key={r.id} ring={r} i={i} assemble={assemble} hovered={hovered} setHovered={setHovered} labels={labels} />)}
    </group>
  )
}

export default function StackScene({ active }) {
  const [hovered, setHovered] = useState(null)
  const labels = useRef({})
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        frameloop={!active ? 'never' : env.reduce ? 'demand' : 'always'}
        dpr={env.tier === 'low' ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 9.5], fov: 50 }}
        gl={{ antialias: env.tier !== 'low', alpha: true, powerPreference: 'high-performance' }}
        aria-hidden="true"
      >
        <System hovered={hovered} setHovered={setHovered} labels={labels} />
      </Canvas>
      <div className="orbit-labels" aria-hidden="true">
        {rings.map((r) => r.items.map((l) => (
          <span key={l} ref={(el) => { labels.current[l] = el }} className={'orbit-label' + (hovered === l ? ' hot' : '')} style={{ '--c': r.color, opacity: 0 }}>{l}</span>
        )))}
      </div>
    </div>
  )
}
