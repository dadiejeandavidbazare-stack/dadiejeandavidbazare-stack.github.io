// Les décors traversés par la caméra : étoiles, structure de la stack, tunnel MTN, zone projets.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rings } from '../data/stack.js'
import { env } from '../hooks/env.js'
import { store, progress, enter, range, smooth } from '../fx/journey.js'
import { useTheme } from '../hooks/theme.js'

const PALETTE = {
  dark: ['#06b6d4', '#2b59e8', '#8b5cf6'].map((c) => new THREE.Color(c)),
  light: ['#0e7490', '#1d4ed8', '#4c1d95'].map((c) => new THREE.Color(c)),
}
const gradAt = (theme, k, out = new THREE.Color()) => {
  const [a, b, c] = PALETTE[theme]
  return k < 0.5 ? out.copy(a).lerp(b, k * 2) : out.copy(b).lerp(c, (k - 0.5) * 2)
}
const nearZ = (camera, from, to) => (camera.position.z < from && camera.position.z > to) || enter('contact') > 0.05

export function Stars() {
  const light = useTheme() === 'light'
  const pos = useMemo(() => {
    const n = env.mode === 'full' ? 2600 : 900, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) a.set([(Math.random() - 0.5) * 90, (Math.random() - 0.5) * 60, 15 - Math.random() * 190], i * 3)
    return a
  }, [])
  const root = useRef()
  // les étoiles basculent avec le défilement
  useFrame(() => { root.current.rotation.z = store.y * 0.00016 })
  return (
    <points ref={root} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial color={light ? '#33415f' : '#6f8bd8'} size={light ? 0.1 : 0.09} sizeAttenuation transparent opacity={light ? 0.5 : 0.55} depthWrite={false} />
    </points>
  )
}

// --- Stack : les blocs s'assemblent en cube puis passent en orbite
const ITEMS = rings.flatMap((r, ri) => r.items.map((label, k) => ({ label, color: r.color, light: r.light, ri, k, n: r.items.length })))
const RADII = [2.2, 3.1, 4.0], TILT = [[1.15, 0, 0.2], [1.0, 0, -0.38], [1.28, 0, 0.62]], SPEED = [0.22, -0.16, 0.12]

function labelTexture(text, color, light) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 80
  const g = c.getContext('2d')
  g.font = "500 34px 'JetBrains Mono', ui-monospace, monospace"
  const w = Math.min(376, g.measureText(text).width + 40)
  g.fillStyle = light ? 'rgba(255,255,255,.94)' : 'rgba(5,9,20,.82)'; g.strokeStyle = color; g.lineWidth = light ? 3 : 2
  g.beginPath(); g.roundRect(192 - w / 2, 12, w, 56, 28); g.fill(); g.stroke()
  g.fillStyle = light ? '#1a1d23' : '#dbe5f7'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 192, 42, 340)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4
  return t
}

export function StackBlocks() {
  const root = useRef(), refs = useRef([])
  const theme = useTheme(), light = theme === 'light'
  const { size } = useThree()
  const box = useMemo(() => new THREE.BoxGeometry(0.62, 0.62, 0.62), [])
  const edges = useMemo(() => new THREE.EdgesGeometry(box), [box])
  const data = useMemo(() => ITEMS.map((it, i) => ({
    ...it,
    scatter: new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12),
    lattice: new THREE.Vector3(((i % 3) - 1) * 1.25, (Math.floor(i / 3) % 3 - 1) * 1.25, (Math.floor(i / 9) - 0.5) * 1.25),
    orbitE: new THREE.Euler(...TILT[it.ri]),
  })), [])
  useEffect(() => {
    let alive = true
    document.fonts.load("500 34px 'JetBrains Mono'").finally(() => {
      if (!alive) return
      refs.current.forEach((r, i) => {
        const s = r.sprite, old = s.material.map
        s.material.map = labelTexture(data[i].label, light ? data[i].light : data[i].color, light)
        s.material.needsUpdate = true; s.visible = true; old?.dispose()
      })
    })
    return () => { alive = false }
  }, [data, light])
  const v = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ clock, camera }) => {
    // écran étroit : la structure passerait derrière le titre, on ne l'affiche pas
    const visible = size.width > 820 && nearZ(camera, -36, -96)
    root.current.visible = visible
    if (!visible) return
    const t = clock.elapsedTime, p = progress('stack'), wide = size.width > 900
    const assemble = Math.max(enter('stack') * 0.35, 0.35 + p * 1.5)
    const orbit = smooth(range(p, 0.5, 0.86))
    root.current.position.set(wide ? 2.8 : 0, wide ? 0 : -0.3, -62)
    root.current.scale.setScalar(wide ? 0.95 : Math.max(0.42, Math.min(0.7, size.width / size.height)))
    const spin = t * 0.18 + p * 2.4
    data.forEach((d, i) => {
      const r = refs.current[i]
      const k = smooth(range(assemble * (env.mode === 'full' ? 1 : 1.3), i * 0.022, i * 0.022 + 0.55))
      r.group.position.lerpVectors(d.scatter, v.copy(d.lattice).applyAxisAngle(THREE.Object3D.DEFAULT_UP, spin * (1 - orbit)), k)
      if (orbit > 0) {
        const a = (d.k / d.n) * Math.PI * 2 + t * SPEED[d.ri] + p * 1.6
        v.set(Math.cos(a) * RADII[d.ri], Math.sin(a) * RADII[d.ri], 0).applyEuler(d.orbitE)
        r.group.position.lerp(v, orbit)
      }
      const hot = store.stackHot === d.label
      const s = (0.25 + 0.75 * k) * (hot ? 1.55 : 1)
      r.cube.scale.setScalar(r.cube.scale.x + (s - r.cube.scale.x) * 0.2)
      r.cube.rotation.set(t * 0.4 * orbit + i * orbit, t * 0.5 * orbit, 0)
      r.fill.opacity = hot ? 0.9 : light ? 0.14 : 0.22
      r.sprite.material.opacity = k
      r.sprite.scale.setScalar(hot ? 1.35 : 1).multiply(v.set(1.7, 0.354, 1))
    })
  })

  return (
    <group ref={root}>
      <mesh><icosahedronGeometry args={[0.55, 1]} /><meshBasicMaterial color={light ? '#0e7490' : '#06b6d4'} wireframe transparent opacity={0.55} /></mesh>
      {data.map((d, i) => (
        <group key={d.label} ref={(g) => { if (g) (refs.current[i] ||= {}).group = g }}>
          <group ref={(g) => { if (g) (refs.current[i] ||= {}).cube = g }}>
            <mesh geometry={box}><meshBasicMaterial ref={(m) => { if (m) (refs.current[i] ||= {}).fill = m }} color={light ? d.light : d.color} transparent opacity={0.22} depthWrite={false} /></mesh>
            <lineSegments geometry={edges}><lineBasicMaterial color={light ? d.light : d.color} /></lineSegments>
          </group>
          <sprite ref={(s) => { if (s) (refs.current[i] ||= {}).sprite = s }} position={[0, -0.62, 0]} visible={false}>
            <spriteMaterial transparent depthWrite={false} />
          </sprite>
        </group>
      ))}
    </group>
  )
}

// --- Tunnel de l'expérience : cadres, rails et paquets de données
export function Tunnel() {
  const root = useRef(), packets = useRef()
  const { size } = useThree()
  const theme = useTheme(), light = theme === 'light'
  const geo = useMemo(() => {
    const pos = [], col = [], c = new THREE.Color()
    const frames = 26, w = 4.6, h = 3.1
    const push = (a, b, k) => { gradAt(theme, k, c); pos.push(...a, ...b); col.push(c.r, c.g, c.b, c.r, c.g, c.b) }
    const corner = (i) => {
      const z = -70 - i * 2.3, tw = Math.sin(i * 0.22) * 0.18, co = Math.cos(tw), si = Math.sin(tw)
      return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [x * co - y * si, x * si + y * co, z])
    }
    for (let i = 0; i < frames; i++) {
      const a = corner(i), k = i / (frames - 1)
      for (let j = 0; j < 4; j++) push(a[j], a[(j + 1) % 4], k)
      if (i < frames - 1) {
        const b = corner(i + 1)
        for (let j = 0; j < 4; j++) push(a[j], b[j], k)
        // grille au sol
        for (let q = 1; q < 6; q++) push([-w + (q * w) / 3, -h, a[0][2]], [-w + (q * w) / 3, -h, b[0][2]], k)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return g
  }, [theme])
  const seeds = useMemo(() => Array.from({ length: env.mode === 'full' ? 60 : 24 }, (_, i) => ({
    x: (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 1.9), y: (Math.random() - 0.5) * 5.6, z: Math.random(), s: 0.4 + Math.random(), k: i % 3,
  })), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    const c = new THREE.Color()
    seeds.forEach((s, i) => packets.current.setColorAt(i, gradAt(theme, s.k / 2, c)))
    packets.current.instanceColor.needsUpdate = true
  }, [seeds, theme])
  useFrame(({ clock, camera }) => {
    const visible = nearZ(camera, -55, -138)
    root.current.visible = visible
    if (!visible) return
    root.current.scale.x = Math.min(1, Math.max(0.5, size.width / size.height / 1.5))
    const t = clock.elapsedTime
    seeds.forEach((s, i) => {
      dummy.position.set(s.x, s.y, -130 + ((s.z + t * 0.05 * s.s + store.y * 0.0006) % 1) * 60)
      dummy.scale.set(0.07, 0.07, 0.5 * s.s); dummy.updateMatrix()
      packets.current.setMatrixAt(i, dummy.matrix)
    })
    packets.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group ref={root}>
      <lineSegments geometry={geo}><lineBasicMaterial vertexColors transparent opacity={light ? 0.42 : 0.5} depthWrite={false} blending={light ? THREE.NormalBlending : THREE.AdditiveBlending} /></lineSegments>
      <instancedMesh ref={packets} args={[null, null, seeds.length]} frustumCulled={false}>
        <boxGeometry /><meshBasicMaterial transparent opacity={0.85} />
      </instancedMesh>
    </group>
  )
}

// --- Fond de la zone projets : formes filaires qui dérivent
export function ProjectsField() {
  const root = useRef()
  const theme = useTheme()
  const shapes = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    pos: [(i - 6.5) * 2.3 + Math.random(), (Math.random() - 0.5) * 8, -141 - Math.random() * 10],
    r: 0.35 + Math.random() * 0.8, k: i / 13, speed: 0.1 + Math.random() * 0.25,
  })), [])
  useFrame(({ clock, camera }) => {
    const visible = nearZ(camera, -112, -175)
    root.current.visible = visible
    if (!visible) return
    root.current.children.forEach((m, i) => { m.rotation.x = m.rotation.y = clock.elapsedTime * shapes[i].speed + store.y * 0.0016 * (i % 2 ? 1 : -1) })
  })
  return (
    <group ref={root}>
      {shapes.map((s, i) => (
        <mesh key={i} position={s.pos}><octahedronGeometry args={[s.r, 0]} /><meshBasicMaterial color={gradAt(theme, s.k)} wireframe transparent opacity={0.4} /></mesh>
      ))}
    </group>
  )
}
