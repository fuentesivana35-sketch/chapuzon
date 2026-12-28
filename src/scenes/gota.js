import { $ } from '../core/util.js'
import { crearAgua } from '../core/agua.js'

export function gota() {
  const sec = $('#gota'), agua = crearAgua($('.gota__fondo', sec), { nivel: 1.15, ondasCursor: true })
  // las ondas responden en toda la portada, también sobre los textos
  let ultimo = 0
  sec.addEventListener('pointermove', e => { if (performance.now() - ultimo > 110) { ultimo = performance.now(); agua.onda(e.clientX, e.clientY, .55) } }, { passive: true })
  sec.addEventListener('pointerdown', e => agua.onda(e.clientX, e.clientY, 1.2), { passive: true })

  // la entrada ya la hizo el CSS; al terminar, el agua viva toma su lugar
  setTimeout(() => $('.gota__marea', sec)?.remove(), Math.max(0, 1400 - performance.now()))
}
