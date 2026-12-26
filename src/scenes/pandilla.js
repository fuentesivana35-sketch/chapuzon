// Los seis en fila; cada uno reacciona a su manera
import { $, $$, reducido } from '../core/util.js'
import { svg } from '../core/art.js'
import { gsap, sacudida } from '../core/motion.js'
import { salpicar } from '../core/fx.js'

export function pandilla() {
  const sec = $('#pandilla')
  const REACCIONES = {
    espuma: { dice: 'Ni un pelo fuera de lugar.', hacer: n => gsap.fromTo(n, { scale: 1 }, { scale: 1.12, duration: .35, yoyo: true, repeat: 1, ease: 'chapuzon', transformOrigin: '50% 100%' }) },
    remojo: { dice: 'Todavía me estoy bajando del sillón.', hacer: n => gsap.fromTo(n, { scaleX: 1 }, { scaleX: 1.45, duration: .4, yoyo: true, repeat: 1, ease: 'entraSale', transformOrigin: '50% 100%' }) },
    pelon: { dice: 'La gorra no se toca.', hacer: n => { sacudida(n, 4); const r = n.getBoundingClientRect(); salpicar(r.left + r.width / 2, r.top + 20, 18, .6) } },
    niloca: { dice: 'Ni loca.', hacer: n => gsap.fromTo(n, { scaleX: 1 }, { scaleX: -1, duration: .25, yoyo: true, repeat: 1, repeatDelay: .7, transformOrigin: '50% 100%' }) },
    antena: { dice: 'Ya escuché ese chisme.', hacer: n => gsap.fromTo($('.p-cono', n), { rotation: 0, transformOrigin: '50% 85%' }, { keyframes: { rotation: [0, -16, 16, -10, 0] }, duration: .9 }) },
    cachetes: { dice: 'Yo no vi ninguna galleta.', hacer: n => gsap.fromTo($$('.p-mejillaL, .p-mejillaR', n), { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.45, duration: .3, yoyo: true, repeat: 1, ease: 'chapuzon' }) },
  }
  $$('.miembro', sec).forEach(b => {
    const n = $('.pj', b), r = REACCIONES[b.dataset.quien], globo = $('.globo', b)
    let t, ocupado = false
    const reaccionar = () => {
      globo.textContent = r.dice; b.classList.add('habla'); clearTimeout(t); t = setTimeout(() => b.classList.remove('habla'), 2200)
      if (!reducido && !ocupado) { ocupado = true; r.hacer(n); setTimeout(() => (ocupado = false), 1400) }
    }
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') reaccionar() })
    b.addEventListener('click', reaccionar)
  })
}
