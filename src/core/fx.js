// Salpicaduras y gotas sobre el "cristal" (PixiJS). Una sola capa, detenida cuando no hay gotas.
import { Application, Sprite, Texture, Container } from 'pixi.js'
import { reducido, lento, azar, $$ } from './util.js'

let app, capa, listo, tex
const gotas = []
function texturaGota() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 80
  const g = c.getContext('2d')
  g.beginPath(); g.moveTo(32, 3); g.bezierCurveTo(40, 24, 58, 38, 58, 53); g.arc(32, 53, 26, 0, Math.PI); g.bezierCurveTo(6, 38, 24, 24, 32, 3)
  g.fillStyle = '#8dc2ff'; g.fill()
  g.beginPath(); g.ellipse(22, 50, 6, 11, .4, 0, 7); g.fillStyle = '#ffffff'; g.fill()
  return Texture.from(c)
}
function preparar() {
  return listo ||= (async () => {
    app = new Application()
    await app.init({ backgroundAlpha: 0, resizeTo: window, antialias: true, preference: 'webgl', autoDensity: true, resolution: Math.min(devicePixelRatio, lento ? 1 : 1.5) })
    app.canvas.className = 'fx'; app.canvas.setAttribute('aria-hidden', 'true'); document.body.append(app.canvas)
    capa = new Container(); app.stage.addChild(capa); tex = texturaGota()
    app.ticker.add(paso); app.ticker.stop(); app.canvas.style.display = 'none'
  })().catch(() => { app = null })
}
function paso(tk) {
  const real = Math.min(tk.elapsedMS / 1000, .25), dt = Math.min(real, .033)
  for (let i = gotas.length - 1; i >= 0; i--) {
    const g = gotas[i], s = g.s
    g.vida += real
    if (g.pegada) {                       // resbala por el cristal
      g.espera -= real
      if (g.espera < 0) { g.vy = Math.min(g.vy + 160 * dt, 130); s.y += g.vy * dt; s.scale.y = s.scale.x * (1 + g.vy / 140) }
      s.alpha = Math.max(0, Math.min(.8, (g.dura - g.vida) * 1.4))
    } else {
      s.x += g.vx * dt; s.y += g.vy * dt; g.vy += g.g * dt
      s.rotation = Math.atan2(g.vy, g.vx) - Math.PI / 2 + Math.PI
      if (g.destino && g.vida >= g.destino) { g.pegada = true; g.vy = 0; s.rotation = 0; s.scale.set(g.fin) }
    }
    if (g.vida > g.dura || s.y > innerHeight + 80) { s.destroy(); gotas.splice(i, 1) }
  }
  if (!gotas.length) { app.ticker.stop(); app.canvas.style.display = 'none' }
}
function nueva(x, y, escala, datos) {
  const s = new Sprite(tex); s.anchor.set(.5, .65); s.position.set(x, y); s.scale.set(escala)
  capa.addChild(s); gotas.push({ s, vida: 0, ...datos })
}
function arrancar() { app.canvas.style.display = ''; app.ticker.start() }

/** Seca el cristal: las gotas se apagan pronto. */
export function secar() { for (const g of gotas) g.dura = Math.min(g.dura, g.vida + .35) }

/** Salpicadura en abanico desde un punto. */
export async function salpicar(x, y, n = 30, fuerza = 1) {
  if (reducido) return
  await preparar(); if (!app) return
  for (let i = 0; i < (lento ? n / 2 : n); i++) {
    const a = azar(-Math.PI * .92, -Math.PI * .08), v = azar(180, 620) * fuerza
    nueva(x + azar(-12, 12), y, azar(.12, .42), { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1500, dura: 1.4 })
  }
  arrancar()
}
/** La sacudida: gotas por TODA la pantalla que se pegan y resbalan. Esquiva precios y botones ([data-seco]). */
export async function empaparPantalla(x, y) {
  if (reducido) return
  await preparar(); if (!app) return
  const secos = $$('[data-seco]').map(n => n.getBoundingClientRect())
  const total = lento ? 60 : 140
  for (let i = 0, puestas = 0; puestas < total && i < total * 3; i++) {
    const tx = azar(0, innerWidth), ty = azar(0, innerHeight * .95)
    if (secos.some(r => tx > r.left - 16 && tx < r.right + 16 && ty > r.top - 30 && ty < r.bottom + 10)) continue
    puestas++
    const vuelo = azar(.22, .5), e = Math.random() < .12 ? azar(.6, 1) : azar(.14, .5)
    nueva(x, y, e * .6, { vx: (tx - x) / vuelo, vy: (ty - y) / vuelo, g: 0, destino: vuelo, fin: e, espera: azar(.2, 1.8), dura: azar(1.6, 2.8) })
  }
  arrancar()
}
