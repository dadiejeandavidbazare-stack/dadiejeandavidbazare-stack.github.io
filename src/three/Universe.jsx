// Une seule scène derrière tout le site ; le défilement pilote la caméra.
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { env } from '../hooks/env.js'
import { useTheme, getTheme } from '../hooks/theme.js'
import { store, progress, enter, anchorY, smooth } from '../fx/journey.js'
import Particles from './Particles.jsx'
import { Stars, StackBlocks, Tunnel, ProjectsField } from './Zones.jsx'

// [zone, moment dans la zone, position caméra, point visé]
const PATH = [
  ['top', 0, [0, 0, 8], [0, 0, 0]],
  ['top', 0.46, [0, 0, 6.8], [0, 0, 0]],
  ['top', 1, [0, 0, -5], [0, 0, -22]],
  ['about', 0.4, [0, 0, -22], [0, 0, -30]],
  ['about', 0.74, [0, 0, -22.6], [0, 0, -30]],
  ['about', 1, [1.5, 0.6, -29], [0, 0, -46]],
  ['what', 0.5, [4, 1.4, -39], [0, 0, -58]],
  ['stack', 0, [0, 0.8, -49], [0, 0, -62]],
  ['stack', 1, [0, 0.3, -51.5], [0, 0, -62]],
  ['exp', 0, [0, 0, -69], [0, 0, -88]],
  ['exp', 1, [0, 0, -116], [0, 0, -136]],
  ['projects', 0, [-4, 0, -129], [-3, 0, -143]],
  ['projects', 1, [4, 0, -129], [3, 0, -143]],
  ['freelance', 0.5, [0, 2.5, -141], [0, 0, -162]],
  ['contact', 1, [44, 25, 17], [-3, -4, -56]],
]

function Rig() {
  const { camera, scene, size, gl } = useThree()
  const light = useTheme() === 'light'
  useEffect(() => {
    // fond clair : canvas transparent, le décor CSS (dégradé, grille) reste visible derrière
    const bg = light ? '#f5f7fb' : '#02030a'
    scene.fog = new THREE.FogExp2(bg, 0.03)
    gl.setClearColor(bg, light ? 0 : 1)
  }, [light, scene, gl])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), look: new THREE.Vector3(0, 0, 0), dir: new THREE.Vector3() }), [])
  const state = useRef({ focus: 0, init: false })
  const mouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (env.mode !== 'full') return
    const mv = (e) => { mouse.current.x = e.clientX / innerWidth - 0.5; mouse.current.y = e.clientY / innerHeight - 0.5 }
    window.addEventListener('pointermove', mv, { passive: true })
    return () => window.removeEventListener('pointermove', mv)
  }, [scene])

  useFrame((_, dt) => {
    store.y = window.scrollY
    // points d'ancrage résolus en pixels de défilement
    const keys = []
    for (const [zone, at, pos, look] of PATH) {
      const y = zone === 'contact' ? (store.boxes.contact ? store.boxes.contact.top : null) : zone === 'what' || zone === 'freelance'
        ? (store.boxes[zone] ? store.boxes[zone].top + store.boxes[zone].height * at - store.vh * 0.5 : null)
        : anchorY(zone, at)
      if (y != null) keys.push({ y, pos, look })
    }
    if (!keys.length) return
    let i = 0
    while (i < keys.length - 1 && store.y >= keys[i + 1].y) i++
    const A = keys[i], B = keys[Math.min(i + 1, keys.length - 1)]
    const t = B.y > A.y ? smooth(Math.min(1, Math.max(0, (store.y - A.y) / (B.y - A.y)))) : 0
    tmp.p.lerpVectors(tmp.a.set(...A.pos), tmp.b.set(...B.pos), t)
    tmp.l.lerpVectors(tmp.a.set(...A.look), tmp.b.set(...B.look), t)
    // la dernière vue recule davantage sur écran étroit
    const last = enter('contact')
    if (last > 0 && size.width < size.height) tmp.p.multiplyScalar(1 + last * 0.35)

    const s = state.current
    s.focus += ((store.focus ? 1 : 0) - s.focus) * (1 - Math.pow(0.004, dt))
    if (s.focus > 0.001) tmp.p.addScaledVector(tmp.dir.subVectors(tmp.l, tmp.p).normalize(), s.focus * 4.5)
    const fov = 55 - s.focus * 9
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }

    tmp.p.x += mouse.current.x * 0.7; tmp.p.y -= mouse.current.y * 0.45
    const k = s.init ? 1 - Math.pow(0.00002, dt) : 1
    s.init = true
    camera.position.lerp(tmp.p, k)
    tmp.look.lerp(tmp.l, k)
    camera.lookAt(tmp.look)
    store.focusDist = camera.position.distanceTo(tmp.look)
    if (scene.fog) scene.fog.density = 0.03 - 0.025 * last
  })
  return null
}

const FINAL = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAb: { value: 0 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uAb; varying vec2 vUv;
    void main(){
      vec2 d = vUv - 0.5;
      vec3 c = vec3(texture2D(tDiffuse, vUv + d*uAb).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*uAb).b);
      c *= mix(0.62, 1.0, smoothstep(0.92, 0.25, length(d)));
      c += (fract(sin(dot(vUv*(1.0 + fract(uTime)), vec2(12.9898,78.233)))*43758.5453) - 0.5)*0.035;
      gl_FragColor = vec4(c, 1.0);
    }`,
}

// Post-traitement léger + qualité adaptative si la machine n'arrive pas à suivre
function Pipeline({ points }) {
  const { gl, scene, camera, size, setDpr } = useThree()
  const light = useTheme() === 'light'
  const post = useMemo(() => {
    if (env.mode !== 'full') return null
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
    const composer = new EffectComposer(gl, target)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.62, 0.45, 0.2)
    composer.addPass(bloom)
    const final = new ShaderPass(FINAL)
    composer.addPass(final)
    return { composer, bloom, final }
  }, [gl, scene, camera])
  useEffect(() => {
    if (!post) return
    post.composer.setPixelRatio(gl.getPixelRatio())
    post.composer.setSize(size.width, size.height)
    const r = gl.getPixelRatio() * 0.5 // halo calculé à demi-résolution : invisible à l'œil, bien moins coûteux
    post.bloom.setSize(size.width * r, size.height * r)
  }, [post, size, gl])
  useEffect(() => () => post?.composer.dispose(), [post])
  // compile les matériaux de toutes les zones pendant l'écran de chargement (évite les à-coups au défilement)
  useEffect(() => {
    const id = setTimeout(() => gl.compile(scene, camera), 300)
    return () => clearTimeout(id)
  }, [gl, scene, camera])
  const perf = useRef({ t: 0, n: 0, level: 0, z: 8, ab: 0, focus: 0 })

  useFrame((state, dt) => {
    const p = perf.current
    if (dt < 0.2 && state.clock.elapsedTime > 2.5 && !document.hidden) {
      p.t += dt; p.n++
      if (p.n >= 60) {
        store.fps = Math.round(p.n / p.t)
        if (p.t / p.n > 0.022 && p.level < 3) {
          p.level++
          if (p.level === 1) { setDpr(0.85); post?.composer.setPixelRatio(0.85) }
          if (p.level === 2 && post) post.bloom.enabled = false
          if (p.level === 3) points.current?.geometry.setDrawRange(0, Math.floor(env.particles * 0.6))
        }
        store.quality = p.level
        p.t = 0; p.n = 0
      }
    }
    if (post && !light) { // le halo est sans effet sur fond clair : rendu direct
      // aberration chromatique uniquement pendant les transitions (caméra rapide, ouverture d'étude de cas)
      const speed = Math.abs(camera.position.z - p.z) / Math.max(dt, 0.001)
      const want = Math.min(1, Math.max(0, speed - 6) / 40) * 0.012 + Math.abs((store.focus ? 1 : 0) - p.focus) * 0.016
      p.focus += ((store.focus ? 1 : 0) - p.focus) * (1 - Math.pow(0.01, dt))
      p.ab += (want - p.ab) * 0.15
      p.z = camera.position.z
      post.final.uniforms.uAb.value = p.ab
      post.final.uniforms.uTime.value = state.clock.elapsedTime
      post.composer.render()
    } else {
      gl.render(scene, camera)
    }
    store.ready = true
  }, 1)
  return null
}

export default function Universe() {
  const points = useRef()
  const full = env.mode === 'full'
  return (
    <Canvas
      legacy linear flat
      dpr={full ? [1, 1.25] : [1, 1.25]}
      camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 400 }}
      gl={{ antialias: getTheme() === 'light', alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0, height: '100lvh', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <Rig />
      <Particles points={points} />
      <Stars />
      <StackBlocks />
      <Tunnel />
      <ProjectsField />
      <Pipeline points={points} />
    </Canvas>
  )
}
