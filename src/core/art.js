import A from '../art/art.js'
import { $$, el, reducido, azar } from './util.js'

export const ARTE = A
/** SVG de una pieza del catálogo. `nombre` puede ser clave de A o el objeto de la pieza. */
export function svg(nombre, clase = '', titulo = '') {
  const g = typeof nombre === 'string' ? A[nombre] : nombre
  // ids de recorte únicos por copia
  const suf = '-' + Math.random().toString(36).slice(2, 7)
  const cuerpo = g.svg.replace(/id="(k\d+)"/g, `id="$1${suf}"`).replace(/url\(#(k\d+)\)/g, `url(#$1${suf})`)
  const a11y = titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true" focusable="false"'
  return `<svg class="${clase}" viewBox="${g.vb.join(' ')}" ${a11y}>${cuerpo}</svg>`
}
/** Personaje con vida: parpadea, respira, mueve orejas y mira al cursor. */
export function personaje(nombre, clase = '', titulo = '') {
  const d = el('div', `pj pj--${nombre} ${clase}`, svg(nombre, '', titulo))
  d.style.setProperty('--desfase', `${-azar(0, 5).toFixed(2)}s`)
  return d
}
export function montarArte(raiz = document) {
  $$('[data-arte]', raiz).forEach(n => { n.innerHTML = svg(n.dataset.arte, '', n.dataset.titulo || ''); n.removeAttribute('data-arte') })
  $$('[data-pj]', raiz).forEach(n => {
    n.classList.add('pj', `pj--${n.dataset.pj}`)
    n.style.setProperty('--desfase', `${-azar(0, 5).toFixed(2)}s`)
    n.innerHTML = svg(n.dataset.pj, '', n.dataset.titulo || ''); n.removeAttribute('data-pj')
  })
}
export function seguirMirada() {
  if (reducido) return
  let x = 0, y = 0, pendiente = false
  const mirar = () => {
    pendiente = false
    for (const ojos of $$('.pj .p-ojos')) {
      const r = ojos.getBoundingClientRect()
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1
      ojos.style.translate = `${(dx / d * 2.2).toFixed(2)}px ${(dy / d * 1.6).toFixed(2)}px`
    }
  }
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!pendiente) { pendiente = true; requestAnimationFrame(mirar) } }, { passive: true })
}
