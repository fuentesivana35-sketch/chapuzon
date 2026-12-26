// Antena gira el cono como radar; cada servicio es una señal captada. Sin chistes aquí.
import { $, $$, el, reducido } from '../core/util.js'
import { ARTE, svg } from '../core/art.js'
import { ScrollTrigger, gsap } from '../core/motion.js'
import { VET } from '../data.js'

export function consultorio() {
  const sec = $('#consultorio'), lista = $('.senales', sec), ficha = $('.ficha-vet', sec)
  VET.forEach((v, i) => {
    const b = el('button', 'senal', `${v.icono != null ? svg(ARTE.iconosVet[v.icono]) : '<span class="senal__punto"></span>'}<span>${v.nombre}</span>`)
    b.type = 'button'; b.setAttribute('aria-pressed', 'false')
    b.addEventListener('click', () => elegir(i))
    const li = el('li'); li.append(b); lista.append(li)
  })
  const botones = $$('.senal', lista)
  function elegir(i) {
    const v = VET[i]
    botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i))
    ficha.innerHTML = `<h3>${v.nombre}</h3><p>${v.nota}</p><p class="ficha-vet__precio">${v.precio}</p>`
  }
  elegir(0)
  if (reducido) return
  const cono = $('.radar__antena .p-cono', sec)
  lista.classList.add('escuchando')
  let n = -1
  ScrollTrigger.create({
    trigger: sec, start: 'top 75%', end: 'center 45%',
    onUpdate: s => {
      const hasta = Math.floor(s.progress * (VET.length + .5)) - 1
      if (hasta <= n) return
      for (let i = n + 1; i <= Math.min(hasta, VET.length - 1); i++) botones[i].classList.add('captada')
      n = hasta
      gsap.fromTo(cono, { rotation: -9, transformOrigin: '50% 85%' }, { rotation: 9, duration: .35, yoyo: true, repeat: 1, ease: 'sine.inOut', onComplete: () => gsap.to(cono, { rotation: 0, duration: .25 }) })
    },
  })
  // con teclado, las señales aún no captadas se muestran al recibir el foco
  lista.addEventListener('focusin', e => e.target.classList.add('captada'))
}
