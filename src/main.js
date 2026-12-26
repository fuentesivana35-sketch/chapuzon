import '@fontsource/bagel-fat-one/400.css'
import '@fontsource/figtree/400.css'
import '@fontsource/figtree/700.css'
import '@fontsource/gochi-hand/400.css'
import './styles.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { $, $$, reducido, lento } from './core/util.js'
import { montarArte, seguirMirada } from './core/art.js'
import { gsap, ScrollTrigger } from './core/motion.js'
import { alternarSonido } from './core/sonido.js'
import { gota } from './scenes/gota.js'
import { escenaAgua } from './scenes/agua.js'
import { banalo } from './scenes/banalo.js'
import { salchicha } from './scenes/salchicha.js'
import { consultorio } from './scenes/consultorio.js'
import { tienda } from './scenes/tienda.js'
import { pandilla } from './scenes/pandilla.js'
import { tapon } from './scenes/tapon.js'

document.documentElement.classList.toggle('reducido', reducido)
document.documentElement.classList.toggle('lento', lento)

let lenis = null
if (!reducido) {
  lenis = new Lenis({ lerp: .12 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
const irA = sel => {
  const d = $(sel)
  if (lenis) lenis.scrollTo(d, { duration: 1.2 }); else d.scrollIntoView()
}
const menu = $('#menu'), botonMenu = $('.barra__menu')
const cerrarMenu = () => { menu.classList.remove('abierto'); botonMenu.setAttribute('aria-expanded', 'false') }
botonMenu.addEventListener('click', () => botonMenu.setAttribute('aria-expanded', menu.classList.toggle('abierto')))
addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu() })
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return
  e.preventDefault(); cerrarMenu()
  const destino = $(a.getAttribute('href'))
  irA(a.getAttribute('href'))
  destino.setAttribute('tabindex', '-1'); destino.focus({ preventScroll: true })
})
$('.sonido').addEventListener('click', e => {
  const on = alternarSonido(); e.target.textContent = `Sonido: ${on ? 'sí' : 'no'}`; e.target.setAttribute('aria-pressed', on)
})

montarArte()
// el orden importa: las escenas con altura calculada van de arriba hacia abajo
gota(); escenaAgua(); banalo(); salchicha(); consultorio(); tienda(); pandilla(); tapon(irA)
seguirMirada()

// marea: la espuma sube ligada al scroll y tapa la escena anterior
if (!reducido) $$('.marea').forEach(m => gsap.fromTo(m, { yPercent: 55 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'top 35%', scrub: true } }))

// la barra se adapta a la escena
const barra = $('.barra')
addEventListener('scroll', () => barra.classList.toggle('solida', scrollY > innerHeight * .6), { passive: true })
addEventListener('recalcular', () => ScrollTrigger.refresh())
document.fonts.ready.then(() => ScrollTrigger.refresh())
