// Détection des capacités.
//  tier : 'high' | 'low' | 'off'   (off = pas de WebGL ; forcer avec ?q=high|low|off)
//  mode : 'full' (ordinateur) | 'lite' (petit écran ou tactile) | 'flat' (statique : uniquement si l'appareil demande moins d'animations)
//  Une machine modeste ou sans WebGL garde tout le récit : seule la 3D est allégée ou retirée.
const mq = (q) => typeof matchMedia !== 'undefined' && matchMedia(q).matches

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

// Puce graphique intégrée d'entrée de gamme ou rendu logiciel (nom donné par le navigateur).
function basicGpu() {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    return /Intel[^,]*U?HD Graphics|SwiftShader|llvmpipe|Basic Render/i.test(name)
  } catch { return false }
}

export function detectEnv() {
  const params = new URLSearchParams(location.search)
  const q = params.get('q')
  const reduce = mq('(prefers-reduced-motion: reduce)') || params.get('motion') === 'reduce'
  const small = mq('(max-width: 820px)') || mq('(pointer: coarse)')
  const cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8
  const weak = cores <= 4 || mem <= 4
  let tier = !hasWebGL() ? 'off' : small || weak ? 'low' : 'high'
  if (q === 'high' || q === 'low' || q === 'off') tier = q
  const mode = reduce ? 'flat' : small ? 'lite' : 'full'
  // budget de particules selon la machine
  const particles = mode === 'full' && tier === 'high' ? (cores >= 8 && mem >= 8 ? 20000 : 13000) : 5500
  // ordinateur modeste : en thème sombre, galaxie allégée (voir three/) ; ?q=high force le rendu complet
  const modest = mode === 'full' && q !== 'high' && (weak || basicGpu())
  return { tier, reduce, small, mode, particles, modest }
}

export const env = typeof window !== 'undefined' ? detectEnv() : { tier: 'off', reduce: false, small: false, mode: 'flat', particles: 0 }
if (typeof document !== 'undefined') document.documentElement.classList.add('mode-' + env.mode, env.mode === 'flat' ? 'no-fx' : 'fx')
