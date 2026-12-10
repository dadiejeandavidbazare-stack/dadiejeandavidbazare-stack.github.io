// Ambiance synthétisée (aucun fichier audio). Rien ne démarre sans clic sur le bouton.
let ctx = null, master = null

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination)
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 620; lp.connect(master)
  // nappe : trois notes graves légèrement désaccordées
  ;[[55, 0.5], [82.4, 0.28], [110.3, 0.18], [164.8, 0.07]].forEach(([f, g], i) => {
    const o = ctx.createOscillator(), gain = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain()
    o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; gain.gain.value = g
    lfo.frequency.value = 0.05 + i * 0.03; lg.gain.value = g * 0.45
    lfo.connect(lg).connect(gain.gain); o.connect(gain).connect(lp)
    o.start(); lfo.start()
  })
  // souffle filtré
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain()
  n.buffer = buf; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6; ng.gain.value = 0.025
  n.connect(bp).connect(ng).connect(master); n.start()
}

export async function setSound(on) {
  if (on && !ctx) build()
  if (!ctx) return
  if (on) await ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(on ? 0.12 : 0, ctx.currentTime, on ? 0.9 : 0.2)
  if (!on) setTimeout(() => { if (master.gain.value < 0.01) ctx.suspend() }, 900)
}
