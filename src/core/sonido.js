// Chapoteos sintetizados. Apagados hasta que la persona los encienda.
let ctx, activo = false
export function alternarSonido() {
  activo = !activo
  if (activo) { ctx ||= new AudioContext(); ctx.resume(); plop(.8) }
  return activo
}
export function plop(fuerza = .5) {
  if (!activo) return
  const t = ctx.currentTime, dur = .12 + fuerza * .35
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5)
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.4
  f.frequency.setValueAtTime(500 + Math.random() * 500, t); f.frequency.exponentialRampToValueAtTime(1800, t + dur)
  g.gain.value = .12 + fuerza * .2
  src.connect(f).connect(g).connect(ctx.destination); src.start()
}
