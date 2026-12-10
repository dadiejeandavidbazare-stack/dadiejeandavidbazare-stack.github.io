// Le nuage principal : galaxie → sphère → flux de données → initiales « DB » → dispersion → galaxie.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { env } from '../hooks/env.js'
import { store, progress, enter, range, smooth } from '../fx/journey.js'
import { useTheme } from '../hooks/theme.js'

const VERT = /* glsl */ `
  uniform float uTime, uPx, uA, uB, uC, uD, uE, uAspect, uDbScale, uLight, uFocus;
  uniform float uClear, uSpin; uniform vec2 uRes; uniform vec4 uRects[RECTS];
  uniform vec2 uMouse; uniform vec3 uGalPos, uDbPos; uniform mat3 uGalRot, uSphRot;
  attribute vec3 aSph, aFlux, aDb, aCloud; attribute float aRand, aRad;
  varying vec3 vColor; varying float vAlpha, vBlur;
  float st(float w){ return smoothstep(aRand*0.35, aRand*0.35+0.65, w); }
  void main(){
    vec3 gal = position; gal.y += sin(uTime*0.7 + aRand*40.0)*0.035;
    gal = uGalRot*gal + uGalPos;
    vec3 sph = uSphRot*aSph;
    float z = 7.0 - fract(aFlux.z + uTime*(0.05 + aRand*0.09))*38.0;
    vec3 flux = vec3(aFlux.x + sin(z*0.35 + aFlux.y)*0.5, aFlux.y + cos(z*0.28 + aFlux.x)*0.4, z);
    vec3 db = aDb*uDbScale + uDbPos;
    db.z += sin(uTime*1.4 + aRand*30.0)*0.09;
    vec3 p = mix(gal, sph, st(uA));
    p = mix(p, flux, st(uB));
    p = mix(p, db, st(uC));
    // le nuage tourne avec le défilement
    float cs = cos(uSpin), sn = sin(uSpin);
    p = mix(p, vec3(mat2(cs, sn, -sn, cs)*aCloud.xy, aCloud.z), st(uD));
    p = mix(p, gal, st(uE));
    vec4 mv = modelViewMatrix*vec4(p,1.0);
    gl_Position = projectionMatrix*mv;
    vec2 d = gl_Position.xy/gl_Position.w - uMouse; d.x *= uAspect;
    float f = smoothstep(0.36, 0.0, length(d));
    gl_Position.xy += normalize(d + 1e-4)*f*0.07*gl_Position.w;
    vec3 cyan = vec3(0.024,0.714,0.831), blue = vec3(0.16,0.36,0.93), vio = vec3(0.55,0.36,0.96);
    float db_ = st(uC)*(1.0 - st(uD));
    float h = mix(aRad, clamp(aDb.x*0.17 + 0.5, 0.0, 1.0), db_);
    vec3 c = mix(cyan, blue, smoothstep(0.0,0.5,h));
    c = mix(c, vio, smoothstep(0.45,1.0,h));
    vColor = c + vec3(0.5)*smoothstep(0.18,0.0,aRad)*(1.0-db_) + vec3(0.5,0.6,0.7)*f;
    float near = smoothstep(0.4, 3.5, -mv.z);
    vAlpha = mix(1.0,0.55,aRad)*(0.65+0.35*aRand)*near*mix(1.0, 0.6, db_)*mix(1.0, 0.24, st(uA)*(1.0-st(uB)))*mix(1.0, 0.55, st(uD)*(1.0-st(uE)));
    float size = (1.8 + aRand*2.5 + f*3.0)*(7.0/max(-mv.z, 0.1))*mix(1.0, 0.8, db_)*mix(1.0, 2.6, st(uE));
    vBlur = 0.0;
    if (uLight > 0.5) {
      // fond clair : bleu et anthracite, plus opaques ; profondeur par la taille, l'opacité et un flou de champ
      vec3 deep = vec3(0.07,0.20,0.62), anth = vec3(0.10,0.11,0.15);
      vec3 lc = mix(vec3(0.03,0.42,0.54), vec3(0.11,0.31,0.85), smoothstep(0.0,0.45,h));
      lc = mix(lc, vec3(0.38,0.16,0.80), smoothstep(0.55,1.0,h));
      lc = mix(lc, mix(deep, anth, step(0.6, aRand)), step(0.45, fract(aRand*7.31))*(1.0-0.7*db_));
      vColor = mix(lc, vec3(0.02,0.55,0.70), f);
      vBlur = clamp((abs(-mv.z - uFocus) - 1.2)/(uFocus*0.55 + 2.0), 0.0, 1.0);
      float depth = clamp(1.25 - 0.5*(-mv.z)/max(uFocus, 1.0), 0.35, 1.0);
      vAlpha = (0.55 + 0.45*aRand)*near*mix(0.55, 1.0, depth)*(1.0 - 0.55*vBlur)*mix(1.0, 0.72, st(uA)*(1.0-st(uB)))*mix(1.0, 0.22, st(uD)*(1.0-st(uE)))*mix(1.0, 0.7, st(uE));
      size *= 0.88*(1.0 + vBlur*0.9)*mix(1.0, 0.72, st(uD)*(1.0-st(uE)));
    }
    gl_PointSize = uPx*clamp(size, 0.9, 12.0);
    // zones de texte : les particules qui passent derrière s'effacent (voile)
    vec2 sp = (gl_Position.xy/gl_Position.w*0.5 + 0.5)*uRes;
    float veil = 0.0;
    for (int i = 0; i < RECTS; i++) {
      vec2 q = max(max(uRects[i].xy - sp, sp - uRects[i].zw), 0.0);
      veil = max(veil, 1.0 - smoothstep(8.0, 72.0, length(q)));
    }
    vAlpha *= 1.0 - 0.93*veil*uClear;
  }
`
const FRAG = /* glsl */ `
  uniform float uLight;
  varying vec3 vColor; varying float vAlpha, vBlur;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float inner = uLight > 0.5 ? mix(0.36, 0.0, vBlur) : 0.05;
    gl_FragColor = vec4(vColor, smoothstep(0.5, inner, d)*vAlpha);
  }
`

const R = 4.4
const RECTS = 14
const TEXT = '.sec-head h2, .lead, .about .stats, .card, .stack-lists, .hint-line, .contact-sec .wrap > :first-child'

// Rectangles de texte visibles, en pixels depuis le bas gauche (repère du shader)
function textRects(rects) {
  const W = window.innerWidth, H = window.innerHeight
  let n = 0
  for (const el of document.querySelectorAll(TEXT)) {
    if (n === RECTS) break
    const r = el.getBoundingClientRect()
    if (!r.width || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue
    const top = el.tagName === 'H2' ? r.top - 90 : r.top // numéro et libellé au-dessus du titre
    rects[n++].set(r.left, H - r.bottom, r.right, H - top)
  }
  for (; n < RECTS; n++) rects[n].set(-1e5, -1e5, -1e5, -1e5)
}
function build(count) {
  const gal = new Float32Array(count * 3), sph = new Float32Array(count * 3), flux = new Float32Array(count * 3)
  const cloud = new Float32Array(count * 3), rnd = new Float32Array(count), rad = new Float32Array(count)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    let x, y, z, r
    if (i % 7 === 0) { // noyau dense
      const th = 2 * Math.PI * Math.random(), ph = Math.acos(2 * Math.random() - 1)
      r = Math.pow(Math.random(), 1.8) * 1.15
      x = r * Math.sin(ph) * Math.cos(th); y = r * Math.cos(ph) * 0.8; z = r * Math.sin(ph) * Math.sin(th)
    } else { // bras spiraux
      r = Math.pow(Math.random(), 1.5) * R + 0.2
      const a = ((i % 3) / 3) * Math.PI * 2 + r * 0.85
      const j = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.38 * r
      x = Math.cos(a) * r + j(); y = j() * 0.35; z = Math.sin(a) * r + j()
    }
    gal.set([x, y, z], i * 3); rnd[i] = Math.random(); rad[i] = Math.min(1, Math.hypot(x, y, z) / R)
    // rang mélangé : si l'on n'affiche qu'une partie des points, la sphère reste complète (moins dense)
    const k = (i * 7919) % count
    const sy = 1 - (k / count) * 2, sr = Math.sqrt(1 - sy * sy), rr = i % 5 === 0 ? Math.random() * 1.5 : 1.75
    sph.set([Math.cos(golden * k) * sr * rr, sy * rr, Math.sin(golden * k) * sr * rr], i * 3)
    const lane = i % 46, la = lane * 2.4, lr = 1.4 + (lane % 7) * 0.85
    flux.set([Math.cos(la) * lr + (Math.random() - 0.5) * 0.12, Math.sin(la) * lr * 0.7 + (Math.random() - 0.5) * 0.12, Math.random()], i * 3)
    const ct = 2 * Math.PI * Math.random(), cp = Math.acos(2 * Math.random() - 1), cr = 4 + Math.random() * 13
    cloud.set([cr * Math.sin(cp) * Math.cos(ct), cr * Math.cos(cp) * 0.7, -34 + cr * Math.sin(cp) * Math.sin(ct)], i * 3)
  }
  return { gal, sph, flux, cloud, rnd, rad }
}

// Échantillonne les pixels des lettres « DB » dessinées sur un canvas
function sampleInitials(count) {
  const c = document.createElement('canvas'); c.width = 420; c.height = 240
  const g = c.getContext('2d', { willReadFrequently: true })
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.font = "700 220px Poppins, system-ui, sans-serif"; g.fillText('DB', 210, 130)
  const d = g.getImageData(0, 0, c.width, c.height).data, pts = []
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 128) pts.push([x, y])
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const p = pts.length ? pts[Math.floor(Math.random() * pts.length)] : [210, 120]
    out.set([(p[0] - 210 + Math.random() * 2) / 55, (120 - p[1] + Math.random() * 2) / 55, (Math.random() - 0.5) * 0.5], i * 3)
  }
  return out
}

export default function Particles({ points }) {
  const count = env.particles
  const g = useMemo(() => build(count), [count])
  // les initiales sont échantillonnées une fois la police chargée, puis écrites dans la géométrie affichée
  const empty = useMemo(() => new Float32Array(count * 3), [count])
  const initials = useRef(null)
  useEffect(() => { document.fonts.load('700 220px Poppins').finally(() => { initials.current = sampleInitials(count) }) }, [count])
  const material = useRef(), frame = useRef(0)
  const defines = useMemo(() => ({ RECTS }), [])
  const light = useTheme() === 'light'
  const { size, gl } = useThree()
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uPx: { value: 1 }, uA: { value: 0 }, uB: { value: 0 }, uC: { value: 0 }, uD: { value: 0 }, uE: { value: 0 },
    uAspect: { value: 1 }, uDbScale: { value: 1 }, uLight: { value: 0 }, uFocus: { value: 8 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uGalPos: { value: new THREE.Vector3() }, uDbPos: { value: new THREE.Vector3(0, 0, -30) },
    uGalRot: { value: new THREE.Matrix3() }, uSphRot: { value: new THREE.Matrix3() },
    uClear: { value: 0 }, uSpin: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
    uRects: { value: Array.from({ length: RECTS }, () => new THREE.Vector4(-1e5, -1e5, -1e5, -1e5)) },
  }), [])
  const mouse = useRef(new THREE.Vector2(9, 9)), eased = useRef(new THREE.Vector2())
  const m4 = useMemo(() => new THREE.Matrix4(), []), eu = useMemo(() => new THREE.Euler(), [])
  useEffect(() => {
    if (env.mode !== 'full') return
    const mv = (e) => mouse.current.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
    window.addEventListener('pointermove', mv, { passive: true })
    return () => window.removeEventListener('pointermove', mv)
  }, [])

  useFrame((state, dt) => {
    if (!material.current) return
    const attr = points.current.geometry.getAttribute('aDb')
    if (initials.current) { attr.array.set(initials.current); attr.needsUpdate = true; initials.current = null }
    const u = material.current.uniforms, t = state.clock.elapsedTime, wide = size.width > 900
    const hero = progress('top'), about = progress('about')
    const a = smooth(range(hero, 0.02, 0.46))
    const b = smooth(range(hero, 0.52, 0.96))
    const aboutIn = store.boxes.about ? range(store.y, store.boxes.about.top - store.vh, store.boxes.about.top + (store.boxes.about.height - store.vh) * 0.45) : 0
    u.uA.value = a; u.uB.value = b; u.uC.value = smooth(aboutIn)
    u.uD.value = smooth(range(about, 0.74, 1)); u.uE.value = smooth(enter('contact'))
    // derrière la pile de projets, les fiches cachent la scène : moins de points à dessiner
    const pr = store.boxes.projects
    const covered = pr && store.y > pr.top - store.vh * 0.4 && store.y < pr.top + pr.height - store.vh * 0.6
    const most = env.modest && !light ? Math.min(count, 13000) : count // thème sombre, machine modeste
    points.current.geometry.setDrawRange(0, Math.floor(most * (store.quality >= 3 ? 0.6 : 1) * (covered ? 0.35 : 1)))
    u.uTime.value = t
    u.uSpin.value = store.y * 0.0007
    // après l'accueil, le texte reste dégagé
    u.uClear.value = smooth(range(hero, 0.72, 0.95))
    // lire la mise en page à chaque image coûte cher : une image sur quatre suffit, aucune si les fiches couvrent la scène
    if (u.uClear.value > 0 && !covered && (frame.current++ & 3) === 0) { textRects(u.uRects.value); u.uRes.value.set(window.innerWidth, window.innerHeight) }
    u.uLight.value = light ? 1 : 0
    u.uFocus.value = store.focusDist || 8
    u.uPx.value = gl.getPixelRatio() * (size.width < 700 ? 1.7 : 1.35)
    u.uAspect.value = size.width / size.height
    u.uMouse.value.copy(mouse.current)
    if (mouse.current.x < 5) eased.current.lerp(mouse.current, 1 - Math.pow(0.002, dt))
    const mx = eased.current.x, my = eased.current.y
    const back = u.uE.value
    u.uGalPos.value.set(wide ? (light ? 3.1 : 2.2) * (1 - back) : 0, wide ? 0 : 3.1 * (1 - back), 0)
    const s = (wide ? 1 : 0.72) * (1 + back * 3)
    u.uGalRot.value.setFromMatrix4(m4.makeRotationFromEuler(eu.set(1.0 + my * 0.16, t * 0.06 + mx * 0.3 + a * 2.6, 0)).scale({ x: s, y: s, z: s }))
    u.uSphRot.value.setFromMatrix4(m4.makeRotationFromEuler(eu.set(0.25, t * 0.25 + hero * 3, 0)).scale({ x: wide ? 1 : 0.72, y: wide ? 1 : 0.72, z: wide ? 1 : 0.72 }))
    // initiales : à droite du texte sur grand écran, au-dessus sur mobile
    const halfW = Math.tan((55 / 2) * Math.PI / 180) * 8 * u.uAspect.value
    if (wide) { u.uDbPos.value.set(halfW * 0.46, 0, -30); u.uDbScale.value = Math.min(1, halfW / 8) }
    else { u.uDbPos.value.set(0, 2.65, -30); u.uDbScale.value = Math.min(0.55, halfW / 5.8) }
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[g.gal, 3]} />
        <bufferAttribute attach="attributes-aSph" args={[g.sph, 3]} />
        <bufferAttribute attach="attributes-aFlux" args={[g.flux, 3]} />
        <bufferAttribute attach="attributes-aCloud" args={[g.cloud, 3]} />
        <bufferAttribute attach="attributes-aDb" args={[empty, 3]} />
        <bufferAttribute attach="attributes-aRand" args={[g.rnd, 1]} />
        <bufferAttribute attach="attributes-aRad" args={[g.rad, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={VERT} defines={defines} fragmentShader={FRAG} transparent depthWrite={false} blending={light ? THREE.NormalBlending : THREE.AdditiveBlending} />
    </points>
  )
}
