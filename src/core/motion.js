// Gestos, duraciones y curvas del libro de marca (p. 29)
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reducido } from './util.js'
gsap.registerPlugin(CustomEase, ScrollTrigger)
CustomEase.create('chapuzon', '.34,1.56,.64,1')
CustomEase.create('entraSale', '.42,0,.58,1')
CustomEase.create('entra', '.42,0,1,1')
export { gsap, ScrollTrigger }

/** Chapuzón: cae, se hunde un poco y sube. 700 ms */
export function chapuzon(t, opts = {}) {
  if (reducido) return gsap.fromTo(t, { opacity: 0 }, { opacity: 1, duration: .4, delay: opts.delay || 0 })
  return gsap.fromTo(t, { y: opts.desde ?? -90, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'chapuzon', delay: opts.delay || 0, stagger: opts.stagger || 0 })
}
/** Sacudida: ±4° tres veces. 450 ms */
export function sacudida(t, grados = 4) {
  if (reducido) return gsap.fromTo(t, { opacity: .4 }, { opacity: 1, duration: .3 })
  return gsap.timeline({ defaults: { duration: .45 / 7, ease: 'entraSale' } })
    .to(t, { rotation: grados }).to(t, { rotation: -grados }).to(t, { rotation: grados }).to(t, { rotation: -grados })
    .to(t, { rotation: grados }).to(t, { rotation: -grados }).to(t, { rotation: 0 })
}
