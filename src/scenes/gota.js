import { $, reducido } from '../core/util.js'
import { gsap, chapuzon } from '../core/motion.js'
import { crearAgua } from '../core/agua.js'
import { salpicar } from '../core/fx.js'
import { plop } from '../core/sonido.js'

export function gota() {
  const sec = $('#gota'), agua = crearAgua($('.gota__fondo', sec), { ondasCursor: true })
  // las ondas responden en toda la portada, también sobre los textos
  let ultimo = 0
  sec.addEventListener('pointermove', e => { if (performance.now() - ultimo > 110) { ultimo = performance.now(); agua.onda(e.clientX, e.clientY, .55) } }, { passive: true })
  sec.addEventListener('pointerdown', e => agua.onda(e.clientX, e.clientY, 1.2), { passive: true })

  const inundar = () => { sec.classList.add('mojada'); document.body.classList.add('mojado') }
  const flotan = ['.gota__pelon', '.gota__espuma', '.gota__patito']
  if (reducido || scrollY > innerHeight * .5) {
    agua.estado.nivel = 1.15; agua.seguir(); inundar()
    gsap.from(['.gota__texto', '.gota__piso'], { opacity: 0, duration: .5 })
    return
  }
  const logo = $('.gota__logo', sec), acento = $('.p-gota', logo), u = $('.p-orejaL', logo)
  gsap.set([...flotan, '.gota__piso'], { yPercent: 130 })
  gsap.set('.gota__titulo', { opacity: 0 })
  requestAnimationFrame(() => {
    const a = acento.getBoundingClientRect(), b = u.getBoundingClientRect()
    const caeX = b.right - a.left + 4, caeY = b.top - a.top
    // gota del libro: 900 ms, ease-in
    const escala = logo.querySelector('svg').viewBox.baseVal.width / logo.getBoundingClientRect().width
    const tl = gsap.timeline({ delay: .25 })
    tl.to(acento, { y: -20 * escala, duration: .2, ease: 'power1.out' })
      .to(acento, { x: caeX * escala, y: caeY * escala, scale: 1.5, transformOrigin: '50% 50%', duration: .7, ease: 'entra' })
      .add(() => { salpicar(b.right + 4, b.top, 44, 1.25); plop(1); agua.onda(b.right, b.top, 2) })
      .to(acento, { opacity: 0, duration: .05 })
      .to(agua.estado, { nivel: 1.15, duration: .65, ease: 'power3.in', onUpdate: agua.seguir }, '<')
      .add(inundar, '-=0.2')
      .set(acento, { x: 0, y: 0, scale: 1 })
      .to(acento, { opacity: 1, duration: .2 })
      .to('.gota__piso', { yPercent: 0, duration: .6, ease: 'chapuzon' }, '-=0.35')
      .to(flotan, { yPercent: 0, duration: .7, ease: 'chapuzon', stagger: .1 }, '-=0.45')
      .add(() => { gsap.set('.gota__titulo', { opacity: 1 }); chapuzon('.gota__titulo span', { stagger: .08, desde: -60 }) }, '-=0.6')
  })
}
