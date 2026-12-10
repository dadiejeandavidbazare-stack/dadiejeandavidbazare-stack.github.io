import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { env, scrollState } from '../hooks/env.js'

const VERT = /* glsl */ `
  uniform float uTime; uniform float uScroll; uniform float uPx; uniform float uAspect; uniform vec2 uMouse;
  attribute float aRand; attribute float aRad;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    vec3 p = position;
    // respiration légère + dérive vers l'extérieur au défilement
    p.y += sin(uTime*0.7 + aRand*40.0) * 0.035;
    p += normalize(p + 0.001) * uScroll * aRand * 2.2;
    vec4 mv = modelViewMatrix * vec4(p,1.0);
    gl_Position = projectionMatrix * mv;
    // répulsion par la souris (espace écran)
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 d = ndc - uMouse; d.x *= uAspect;
    float f = smoothstep(0.42, 0.0, length(d));
    gl_Position.xy += normalize(d + 1e-4) * f * 0.09 * gl_Position.w;
    // couleur : cyan → bleu → violet selon le rayon
    vec3 cyan = vec3(0.024,0.714,0.831), blue = vec3(0.114,0.306,0.847), vio = vec3(0.55,0.36,0.96);
    vec3 c = mix(cyan, blue, smoothstep(0.0,0.5,aRad));
    c = mix(c, vio, smoothstep(0.45,1.0,aRad));
    vColor = c + vec3(0.55) * smoothstep(0.18,0.0,aRad) + vec3(0.5,0.6,0.7) * f;
    vAlpha = mix(1.0, 0.55, aRad) * (0.65 + 0.35*aRand);
    gl_PointSize = uPx * (1.9 + aRand*2.6 + f*3.0) * (7.0 / -mv.z);
  }
`
const FRAG = /* glsl */ `
  varying vec3 vColor; varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`

function buildGalaxy(count) {
  const pos = new Float32Array(count * 3), rnd = new Float32Array(count), rad = new Float32Array(count)
  const R = 4.4, arms = 3
  for (let i = 0; i < count; i++) {
    let x, y, z, r
    if (i < count * 0.14) { // noyau sphérique dense
      const u = Math.random(), v = Math.random()
      const th = 2 * Math.PI * u, ph = Math.acos(2 * v - 1)
      r = Math.pow(Math.random(), 1.8) * 1.15
      x = r * Math.sin(ph) * Math.cos(th); y = r * Math.cos(ph) * 0.8; z = r * Math.sin(ph) * Math.sin(th)
    } else { // bras spiraux
      r = Math.pow(Math.random(), 1.5) * R + 0.2
      const branch = ((i % arms) / arms) * Math.PI * 2
      const spin = r * 0.85
      const rr = (p) => Math.pow(Math.random(), p) * (Math.random() < 0.5 ? 1 : -1) * 0.38 * r
      x = Math.cos(branch + spin) * r + rr(3); y = rr(3) * 0.35; z = Math.sin(branch + spin) * r + rr(3)
    }
    pos.set([x, y, z], i * 3); rnd[i] = Math.random(); rad[i] = Math.min(1, Math.hypot(x, y, z) / R)
  }
  // réseau : relie quelques « nœuds » proches (données qui communiquent)
  const nodeN = Math.min(count, env.tier === 'low' ? 70 : 150), nodes = []
  for (let i = 0; i < nodeN; i++) { const k = Math.floor(Math.random() * count) * 3; nodes.push(new THREE.Vector3(pos[k], pos[k + 1], pos[k + 2])) }
  const seg = []
  nodes.forEach((a, i) => {
    nodes.map((b, j) => ({ j, d: a.distanceTo(b) })).filter((o) => o.j !== i && o.d < 1.7).sort((p, q) => p.d - q.d).slice(0, 2)
      .forEach((o) => seg.push(a.x, a.y, a.z, nodes[o.j].x, nodes[o.j].y, nodes[o.j].z))
  })
  return { pos, rnd, rad, seg: new Float32Array(seg) }
}

function Galaxy() {
  const count = env.tier === 'low' ? 9000 : 24000
  const g = useMemo(() => buildGalaxy(count), [count])
  const group = useRef(), mat = useRef(), lineMat = useRef()
  const mouse = useRef(new THREE.Vector2(9, 9)), smooth = useRef(new THREE.Vector2())
  const { size, gl } = useThree()
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uScroll: { value: 0 }, uPx: { value: 1 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2(9, 9) },
  }), [])

  // la souris est écoutée sur la fenêtre : le canvas reste derrière le texte
  useEffect(() => {
    if (env.tier === 'low' || env.reduce) return
    const mv = (e) => mouse.current.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
    window.addEventListener('pointermove', mv, { passive: true })
    return () => window.removeEventListener('pointermove', mv)
  }, [])

  useFrame((state, dt) => {
    const t = env.reduce ? 12 : state.clock.elapsedTime
    const sc = scrollState.hero
    const u = uniforms
    u.uTime.value = t; u.uScroll.value = sc
    u.uPx.value = gl.getPixelRatio() * (size.width < 700 ? 2.3 : 1.5)
    u.uAspect.value = size.width / size.height
    smooth.current.lerp(mouse.current, 1 - Math.pow(0.001, dt))
    u.uMouse.value.copy(mouse.current)
    const g3 = group.current
    const wide = size.width > 900
    g3.position.x = wide ? 2.1 - sc * 2.1 : 0
    g3.position.y = (wide ? 0 : 1.9) + sc * 0.4
    const mx = smooth.current.x > 5 ? 0 : smooth.current.x, my = smooth.current.y > 5 ? 0 : smooth.current.y
    g3.rotation.y = t * 0.06 + mx * 0.35 + sc * 1.4
    g3.rotation.x = 1.0 + my * 0.18 - sc * 0.55
    const s = (wide ? 1 : 1.3) * (1 + sc * 0.7)
    g3.scale.set(s, s * (1 - sc * 0.55), s)
    if (lineMat.current) lineMat.current.opacity = 0.2 * (1 - sc)
  })

  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[g.pos, 3]} />
          <bufferAttribute attach="attributes-aRand" args={[g.rnd, 1]} />
          <bufferAttribute attach="attributes-aRad" args={[g.rad, 1]} />
        </bufferGeometry>
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={VERT} fragmentShader={FRAG} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <lineSegments frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[g.seg, 3]} /></bufferGeometry>
        <lineBasicMaterial ref={lineMat} color="#22d3ee" transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
    </group>
  )
}

export default function HeroScene({ active }) {
  const low = env.tier === 'low'
  return (
    <Canvas
      frameloop={!active ? 'never' : env.reduce ? 'demand' : 'always'}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 55 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden="true"
    >
      <Galaxy />
    </Canvas>
  )
}
