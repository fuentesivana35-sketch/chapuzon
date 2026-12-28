// Lo mínimo para la portada. El resto (animación, físicas, WebGL y catálogo) llega con el primer gesto.
import { alternarSonido } from './core/sonido.js'
import { $, reducido, lento } from './core/util.js'

const html = document.documentElement
html.classList.toggle('reducido', reducido)
html.classList.toggle('lento', lento)

let app
const GESTOS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown', 'focusin']
function cargar() {
  if (!app) {
    GESTOS.forEach(g => removeEventListener(g, cargar))
    html.classList.add('vivo')
    app = import('./app.js').then(async m => { await m.lista; return m })
  }
  return app
}
GESTOS.forEach(g => addEventListener(g, cargar, { passive: true }))
if (location.hash.length > 1 || scrollY > 0) cargar()
else setTimeout(cargar, 20000)

const menu = $('#menu'), botonMenu = $('.barra__menu')
const cerrarMenu = () => { menu.classList.remove('abierto'); botonMenu.setAttribute('aria-expanded', 'false') }
botonMenu.addEventListener('click', () => botonMenu.setAttribute('aria-expanded', menu.classList.toggle('abierto')))
addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu() })
document.addEventListener('click', async e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return
  e.preventDefault(); cerrarMenu()
  const ancla = a.getAttribute('href'), destino = $(ancla)
  const { irA } = await cargar()
  irA(ancla)
  destino.setAttribute('tabindex', '-1'); destino.focus({ preventScroll: true })
})
$('.sonido').addEventListener('click', e => {
  const on = alternarSonido(); e.target.textContent = `Sonido: ${on ? 'sí' : 'no'}`; e.target.setAttribute('aria-pressed', on)
})

// la barra se adapta a la escena
const barra = $('.barra')
addEventListener('scroll', () => barra.classList.toggle('solida', scrollY > innerHeight * .6), { passive: true })

// salpicadura de la portada: unas gotas en CSS donde cae la tilde
const u = $('.gota__logo .p-orejaL')
if (!reducido && u && innerWidth > 860) setTimeout(() => {
  if (scrollY > 0) return
  const r = u.getBoundingClientRect()
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('i'); c.className = 'chispa'; c.setAttribute('aria-hidden', 'true')
    c.style.cssText = `left:${r.right}px;top:${r.top}px;--x:${(Math.random() - .5) * 180}px;--y:${-20 - Math.random() * 110}px`
    c.onanimationend = () => c.remove()
    document.body.append(c)
  }
}, 360)
