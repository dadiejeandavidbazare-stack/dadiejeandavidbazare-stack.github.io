// Le « voyage » : position du défilement → progression de chaque zone → caméra 3D.
// Les scènes lisent ces valeurs à chaque image, sans re-rendu React.
export const store = {
  y: 0, vh: 800, boxes: {}, // boxes[id] = { top, height }
  focus: 0,                 // 1 quand une étude de cas est ouverte (transition de caméra)
  stackHot: null,           // technologie survolée dans la liste
  ready: false,             // première image 3D affichée
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const range = (v, a, b) => clamp((v - a) / (b - a))
export const smooth = (t) => t * t * (3 - 2 * t)

export function measure() {
  store.vh = window.innerHeight
  document.querySelectorAll('[data-zone]').forEach((el) => {
    const r = el.getBoundingClientRect()
    store.boxes[el.dataset.zone] = { top: r.top + window.scrollY, height: r.height }
  })
}

// progression 0→1 pendant que la zone est épinglée (haut de zone en haut d'écran → bas en bas)
export function progress(id, y = store.y) {
  const b = store.boxes[id]
  if (!b) return 0
  // section non épinglée (mobile) : progression pendant qu'elle traverse l'écran
  if (b.height <= store.vh * 1.2) return clamp((y - (b.top - store.vh * 0.5)) / Math.max(1, b.height))
  return clamp((y - b.top) / Math.max(1, b.height - store.vh))
}
// approche 0→1 : de l'instant où la zone entre par le bas jusqu'à ce qu'elle touche le haut
export function enter(id, y = store.y) {
  const b = store.boxes[id]
  if (!b) return 0
  return clamp((y - (b.top - store.vh)) / store.vh)
}
export function anchorY(id, at) {
  const b = store.boxes[id]
  if (!b) return null
  return b.top + at * Math.max(0, b.height - store.vh)
}
