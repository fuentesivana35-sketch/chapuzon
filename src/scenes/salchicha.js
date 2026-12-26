// El scroll vertical avanza en horizontal sobre el lomo de Remojo
import { $, el, reducido, alVerse } from '../core/util.js'
import { ARTE, svg } from '../core/art.js'
import { gsap, ScrollTrigger, sacudida } from '../core/motion.js'
import { TAMANOS, BANOS, EXTRAS, CLUB, pesos } from '../data.js'

/** Recorta el arte de Remojo en cabeza, cola y patas; el lomo es el mismo color, tan largo como haga falta. */
function trozo(partes, vb) {
  const t = document.createElement('div'); t.innerHTML = svg('remojo')
  const s = t.firstChild
  ;[...s.children].forEach(g => { if (!partes.some(p => g.matches(`.p-${p}`))) g.remove() })
  s.setAttribute('viewBox', vb.join(' '))
  return s.outerHTML
}

export function salchicha() {
  const sec = $('#salchicha'), pista = $('.lomo__pista', sec), tarjetas = $('.lomo__tarjetas', sec)
  const tabla = precios => `<dl>${TAMANOS.map((t, i) => `<div><dt>${t.nombre}<small>${t.peso}</small></dt><dd>${pesos(precios[i])}</dd></div>`).join('')}</dl>`
  tarjetas.innerHTML =
    '<p class="lomo__remate">y aquí termina Remojo.</p>' +
    BANOS.map(b => `<article class="tarjeta"><h3>${b.nombre}</h3><p>${b.nota}</p>${tabla(b.precios)}</article>`).join('') +
    `<article class="tarjeta tarjeta--ancha"><h3>extras</h3><p>Se suman a cualquier baño.</p><ul>${EXTRAS.map(e => `<li><span>${e.nombre}</span><b>${pesos(e.precio)}</b></li>`).join('')}</ul></article>` +
    `<article class="tarjeta tarjeta--club"><h3>el club de la tina</h3><p>Cuatro chapuzones básicos al mes, con 15% de descuento y tu horario apartado.</p><dl>${TAMANOS.map((t, i) => `<div><dt>${t.nombre}<small><s>${pesos(CLUB.separado[i])}</s></small></dt><dd>${pesos(CLUB.club[i])}</dd></div>`).join('')}</dl><p class="letra">Corte de uñas gratis en el primer baño de cada mes. 10% menos en shampoo, jabón y toallas. Lo pausas o cancelas cuando quieras.</p></article>`

  // remojo: cola + lomo + cabeza (coordenadas del catálogo)
  const Y = 515, H = 210
  $('.remojo__cola', sec).innerHTML = trozo(['cola', 'patasAtrasB', 'torso', 'patasAtras'], [44, Y, 130, H])
  $('.remojo__cabeza', sec).innerHTML = trozo(['patasFrenteB', 'torso', 'patasFrente', 'cabeza', 'oreja', 'ojos'], [296, Y, 246, H])
  $('.remojo__patito', sec).innerHTML = svg('patito')
  const remate = $('.lomo__remate', sec)

  if (reducido) { sec.classList.add('lomo--quieto'); return }
  let recorrido = 0
  const medir = () => {
    recorrido = pista.scrollWidth - innerWidth
    sec.style.height = `${recorrido + innerHeight * 1.5}px`
  }
  medir()
  ScrollTrigger.addEventListener('refreshInit', medir)
  const poner = gsap.quickSetter(pista, 'x', 'px')
  let empujado = false
  const mover = s => {
      const p = Math.min(1, s.progress / .9)
      // empieza asomando solo la nariz por la izquierda y termina en la cola
      const ini = -(pista.scrollWidth - innerWidth * .34), medio = -recorrido
      const x = p < .1 ? ini + (medio - ini) * (p / .1) : medio * (1 - (p - .1) / .9)
      poner(x)
      sec.style.setProperty('--paso', `${Math.sin(x / 38) * 11}deg`)
      sec.style.setProperty('--brinco', `${-Math.abs(Math.sin(x / 90)) * 34}px`)
      if (s.progress > .93 && !empujado) { empujado = true; sacudida($('.remojo__cola', sec), 7); gsap.fromTo(remate, { x: -140 }, { x: 0, duration: .7, ease: 'chapuzon' }) }
      if (s.progress < .85) empujado = false
  }
  const st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true, onUpdate: mover, onRefresh: mover })
  mover(st)
  // teclado: al enfocar una tarjeta se avanza hasta ella
  tarjetas.addEventListener('focusin', e => {
    const c = e.target.closest('.tarjeta'); if (!c) return
    const obj = Math.max(0, Math.min(recorrido, c.offsetLeft + tarjetas.offsetLeft - (innerWidth - c.offsetWidth) / 2))
    const p = .1 + (1 - obj / recorrido) * .9
    scrollTo({ top: st.start + p * .9 * (st.end - st.start) })
  })
  tarjetas.querySelectorAll('.tarjeta').forEach(c => (c.tabIndex = 0))
  requestAnimationFrame(() => st.refresh())
}
