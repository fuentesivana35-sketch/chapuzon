// Cita (demostración), tapón y remolino
import { $, $$, el, reducido, azar, limitar } from '../core/util.js'
import { svg } from '../core/art.js'
import { PATA, TAPON } from '../art/accesorios.js'
import { gsap } from '../core/motion.js'
import { crearAgua } from '../core/agua.js'
import { plop } from '../core/sonido.js'
import { seleccion, resumen, total } from './banalo.js'
import { BANOS, VET, pesos } from '../data.js'

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

export function tapon(irA) {
  const sec = $('#tapon'), marco = $('.cierre', sec), form = $('#cita'), listo = $('.cita__listo', sec)
  const agua = crearAgua(marco, { nivel: .2, ondasCursor: true })
  $('.pata', sec).innerHTML = PATA; $('.tapa', sec).innerHTML = TAPON
  const flota = $('.cierre__flota', sec)
  flota.innerHTML = Array.from({ length: 4 }, () => `<div class="pato">${svg('patito')}</div>`).join('') + '<div class="pompa"></div>'.repeat(10)
  const cosas = [...flota.children]
  cosas.forEach((c, i) => { c.style.left = `${c.classList.contains('pato') ? 6 + i * 27 : azar(2, 96)}%`; c.style.bottom = `${c.classList.contains('pato') ? 17 : azar(2, 14)}%`; c.style.setProperty('--desfase', `${-azar(0, 4)}s`) })

  const servicio = form.elements.servicio, hora = form.elements.hora, dia = form.elements.dia
  const grupo = (nombre, ops) => { const g = document.createElement('optgroup'); g.label = nombre; ops.forEach(o => g.append(new Option(o, o))); servicio.append(g) }
  grupo('baño y estética', BANOS.map(b => b.nombre))
  grupo('veterinaria', VET.map(v => v.nombre))

  const hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset())
  dia.min = hoy.toISOString().slice(0, 10)
  const esBano = () => BANOS.some(b => servicio.value.startsWith(b.nombre))
  function horas() {
    const domingo = dia.value && new Date(dia.value + 'T12:00').getDay() === 0
    // Lun a sáb 10-19, domingo 10-14. Un baño tarda hasta 3 h.
    const ultima = domingo ? (esBano() ? 11 : 13) : (esBano() ? 16 : 18)
    const antes = hora.value
    hora.innerHTML = '<option value="">elige la hora</option>' + Array.from({ length: ultima - 9 }, (_, i) => `<option>${10 + i}:00</option>`).join('')
    if ([...hora.options].some(o => o.value === antes)) hora.value = antes
  }
  dia.addEventListener('change', horas); servicio.addEventListener('change', () => { horas(); if (servicio.selectedOptions[0]?.dataset.bano == null) $('.cita__bano', form).hidden = true })
  horas()

  addEventListener('agendar-bano', () => {
    listo.hidden = true; form.hidden = false
    servicio.querySelector('option[data-bano]')?.remove()
    const o = new Option(resumen(), resumen()); o.dataset.bano = ''
    servicio.prepend(o); servicio.value = o.value
    const nota = $('.cita__bano', form); nota.hidden = false; nota.textContent = `Tu baño: ${resumen()}. Total ${pesos(total())}.`
    horas(); irA('#tapon')
    setTimeout(() => form.elements.nombre.focus({ preventScroll: true }), 1400)
  })

  form.addEventListener('submit', e => {
    e.preventDefault()   // demostración: no se envía ni se guarda nada
    if (!form.reportValidity()) return
    const d = new Date(dia.value + 'T12:00'), h = +hora.value.split(':')[0]
    const mascota = form.elements.mascota.value.trim()
    const cuando = `el ${DIAS[d.getDay()]} ${d.getDate()} a las ${h > 12 ? h - 12 : h}`
    $('h3', listo).textContent = `listo, ${mascota} tiene ${esBano() ? 'tina' : 'consulta'} ${cuando}.`
    form.hidden = true; listo.hidden = false; form.reset(); $('.cita__bano', form).hidden = true
    listo.focus()
    setTimeout(vaciar, reducido ? 400 : 2200)
  })

  let vacio = false
  function vaciar() {
    if (vacio) return
    vacio = true
    const pata = $('.pata', sec), tapa = $('.tapa', sec), fin = () => { marco.classList.add('seca'); document.body.classList.remove('mojado') }
    $('.cierre__tapon', sec).textContent = 'llenar otra vez'
    if (reducido) { agua.estado.nivel = -.1; agua.seguir(); gsap.to(cosas, { opacity: 0, duration: .5 }); fin(); return }
    const m = marco.getBoundingClientRect()
    const tl = gsap.timeline()
    tl.fromTo(pata, { yPercent: -260, opacity: 1 }, { yPercent: 0, duration: .7, ease: 'chapuzon' })
      .to([pata, tapa], { y: '-=130', duration: .45, ease: 'power2.in' }, '+=0.15')
      .to(pata, { opacity: 0, duration: .25 })
      .add(() => { plop(1); marco.classList.add('girando') })
      .to(agua.estado, { giro: 1, duration: .6, onUpdate: agua.seguir }, '<')
      .to(agua.estado, { nivel: -.12, duration: 3.2, ease: 'power1.in', onUpdate: agua.seguir }, '<0.2')
    // patitos y burbujas en espiral hacia el desagüe
    cosas.forEach(c => {
      const r = c.getBoundingClientRect()
      const dx = r.left + r.width / 2 - (m.left + m.width / 2), dy = r.top + r.height / 2 - (m.bottom - 30)
      const a0 = Math.atan2(dy, dx), d0 = Math.hypot(dx, dy), o = { t: 0 }
      tl.to(o, { t: 1, duration: azar(2, 3), ease: 'power1.in', onUpdate: () => {
        const a = a0 + o.t * 11, d = d0 * (1 - o.t)
        gsap.set(c, { x: Math.cos(a) * d - dx, y: Math.sin(a) * d * (1 - o.t * .6) - dy, rotation: o.t * 720, scale: 1 - o.t })
      } }, 1.7 + azar(0, .5))
    })
    tl.add(() => { marco.classList.remove('girando'); fin() })
  }
  function llenar() {
    vacio = false; marco.classList.remove('seca'); document.body.classList.add('mojado')
    $('.cierre__tapon', sec).textContent = 'quitar el tapón'
    gsap.set(cosas, { clearProps: 'transform,opacity' }); gsap.set([$('.pata', sec), $('.tapa', sec)], { clearProps: 'all' })
    gsap.to(agua.estado, { nivel: .2, giro: 0, duration: 1.2, onUpdate: agua.seguir })
  }
  $('.cierre__tapon', sec).addEventListener('click', () => (vacio ? llenar() : vaciar()))
}
