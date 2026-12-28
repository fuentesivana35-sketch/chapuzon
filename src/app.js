import Lenis from 'lenis'
import { $, $$, reducido, lento } from './core/util.js'
import { montarArte, seguirMirada } from './core/art.js'
import { gsap, ScrollTrigger } from './core/motion.js'
import { gota } from './scenes/gota.js'
import { escenaAgua } from './scenes/agua.js'
import { banalo } from './scenes/banalo.js'
import { salchicha } from './scenes/salchicha.js'
import { consultorio } from './scenes/consultorio.js'
import { pandilla } from './scenes/pandilla.js'
import { tapon } from './scenes/tapon.js'

let lenis = null
if (!reducido) {
  lenis = new Lenis({ lerp: .12 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
export const irA = sel => {
  const d = $(sel)
  if (lenis) lenis.scrollTo(d, { duration: 1.2 }); else d.scrollIntoView()
}

// cede el hilo entre escenas para no trabar el primer gesto
const pausa = () => new Promise(r => setTimeout(r))
// el orden importa: las escenas con altura calculada van de arriba hacia abajo
export const lista = (async () => {
  const modTienda = import('./scenes/tienda.js')
  montarArte()
  for (const escena of [gota, escenaAgua, banalo, salchicha, consultorio]) { await pausa(); escena() }
  const { tienda } = await modTienda
  for (const escena of [tienda, pandilla, () => tapon(irA), seguirMirada]) { await pausa(); escena() }

  // marea: la espuma sube ligada al scroll y tapa la escena anterior
  if (!reducido) $$('.marea').forEach(m => gsap.fromTo(m, { yPercent: 55 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'top 35%', scrub: true } }))
  addEventListener('recalcular', () => ScrollTrigger.refresh())
  await document.fonts.ready
  ScrollTrigger.refresh()
})()
