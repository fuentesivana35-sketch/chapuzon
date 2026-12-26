// El nivel sube con el scroll; burbujas y patitos flotan y chocan (Matter.js)
import Matter from 'matter-js'
import { $, $$, el, reducido, lento, azar, alVerse, limitar } from '../core/util.js'
import { svg } from '../core/art.js'
import { ScrollTrigger, gsap } from '../core/motion.js'
import { crearAgua } from '../core/agua.js'
import { salpicar } from '../core/fx.js'

export function escenaAgua() {
  const sec = $('#agua'), marco = $('.marco', sec), agua = crearAgua(marco, { nivel: .04, ondasCursor: true })
  const niloca = $('.agua__niloca', sec)
  // título por letras para que Niloca trepe
  const h = $('h2', sec), texto = h.textContent
  h.setAttribute('aria-label', texto)
  h.innerHTML = texto.split(' ').map(p => `<span class="palabra" aria-hidden="true">${[...p].map(l => `<i>${l}</i>`).join('')}</span>`).join(' ')
  const letras = $$('i', h)
  if (reducido) { agua.estado.nivel = .3; agua.seguir(); return }

  const { Engine, Bodies, Body, Composite } = Matter
  const motor = Engine.create(); motor.gravity.y = 1
  const capa = $('.agua__cosas', sec)
  let W = 0, H = 0, muros = [], cosas = [], nivel = .04, visible = false, raf = 0

  function crear() {
    W = marco.clientWidth; H = marco.clientHeight
    Composite.clear(motor.world); capa.innerHTML = ''; cosas = []
    const op = { isStatic: true }
    muros = [Bodies.rectangle(W / 2, H + 40, W * 2, 80, op), Bodies.rectangle(-40, H / 2, 80, H * 4, op), Bodies.rectangle(W + 40, H / 2, 80, H * 4, op)]
    const chico = W < 700
    const lista = [
      ...Array.from({ length: chico ? 3 : 5 }, () => ({ t: 'patito', r: chico ? 26 : 40 })),
      ...Array.from({ length: lento ? 4 : chico ? 6 : 12 }, () => ({ t: 'burbuja', r: azar(12, chico ? 22 : 34) })),
    ]
    for (const o of lista) {
      const n = el('div', `cosa cosa--${o.t}`, o.t === 'patito' ? svg('patito') : '')
      n.style.width = n.style.height = o.r * 2 + 'px'
      capa.append(n)
      const c = Bodies.circle(azar(o.r, W - o.r), H - o.r - azar(0, 60), o.r, { restitution: .5, friction: .02, frictionAir: .02 })
      cosas.push({ n, c, r: o.r, t: o.t })
    }
    Composite.add(motor.world, [...muros, ...cosas.map(o => o.c)])
  }
  let ant = 0
  function ciclo(ms) {
    raf = 0
    const dt = Math.min(ms - (ant || ms - 16), 16.66); ant = ms
    const superficie = H * (1 - nivel)
    for (const { c, r, t } of cosas) {
      const hundido = limitar((c.position.y + r - superficie) / (r * 2))
      if (hundido > 0) {
        const empuje = t === 'burbuja' ? 2.1 : 1.75
        Body.applyForce(c, c.position, { x: Math.sin(ms / 900 + c.id) * c.mass * .00006, y: -c.mass * .001 * empuje * hundido })
        Body.setVelocity(c, { x: c.velocity.x * .985, y: c.velocity.y * .94 })
      }
      if (t !== 'burbuja') Body.setAngularVelocity(c, c.angularVelocity * .9 - c.angle * .006)
      // los de arriba no escapan por el techo
      if (c.position.y < -r) Body.setPosition(c, { x: c.position.x, y: -r })
    }
    Engine.update(motor, dt)
    for (const o of cosas) o.n.style.transform = `translate3d(${o.c.position.x - o.r}px,${o.c.position.y - o.r}px,0) rotate(${o.c.angle}rad)`
    if (visible && !document.hidden) raf = requestAnimationFrame(ciclo)
  }
  const seguir = () => { if (!raf && visible) { ant = 0; raf = requestAnimationFrame(ciclo) } }
  crear()
  alVerse(sec, v => { visible = v; seguir() }, '0px')
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (marco.clientWidth !== W) crear() }, 300) })

  // empujar cosas con el cursor o el dedo
  marco.addEventListener('pointermove', e => {
    const r = marco.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
    for (const { c, r: rad } of cosas) {
      const d = Math.hypot(c.position.x - x, c.position.y - y)
      if (d < rad + 30) Body.setVelocity(c, { x: (c.position.x - x) / d * 6, y: (c.position.y - y) / d * 6 })
    }
  }, { passive: true })

  let letraActual = -1, arriba = letras
  function trepar(p) {
    // solo pisa la primera línea, así nunca tapa texto
    const techo = Math.min(...letras.map(l => l.offsetTop))
    arriba = letras.filter(l => l.offsetTop < techo + 10)
    // mientras sube el agua, Niloca salta a letras cada vez más altas
    const i = Math.round(limitar((p - .12) / .7) * (letras.length - 1))
    const L = arriba[Math.round(i / (letras.length - 1) * (arriba.length - 1))], a = L.getBoundingClientRect(), m = marco.getBoundingClientRect()
    const x = a.left - m.left + a.width / 2 - niloca.offsetWidth / 2, y = a.top - m.top - niloca.offsetHeight + a.height * .22
    if (i !== letraActual) {
      const primero = letraActual < 0; letraActual = i
      if (primero) gsap.set(niloca, { x, y })
      else {
        gsap.to(niloca, { x, duration: .45, ease: 'power1.inOut', overwrite: true })
        gsap.to(niloca, { keyframes: [{ y: y - 60, duration: .22, ease: 'power2.out' }, { y, duration: .23, ease: 'power2.in' }] })
        gsap.fromTo(L, { y: 0 }, { y: 10, duration: .15, delay: .4, yoyo: true, repeat: 1 })
      }
    }
  }
  let abajo = false
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom',
    onUpdate: s => {
      const p = s.progress
      nivel = .04 + limitar(p / .85) * 1.08
      agua.estado.nivel = nivel; agua.seguir(); seguir()
      const t = h.getBoundingClientRect(), m = marco.getBoundingClientRect()
      marco.classList.toggle('tapado', nivel > 1 - (t.top - m.top + t.height * .5) / m.height)
      const sub = nivel > .86
      if (sub !== abajo) { abajo = sub; marco.classList.toggle('sumergida', sub); if (sub) salpicar(innerWidth / 2, innerHeight * .2, 30) }
      trepar(p)
    },
  })
  ScrollTrigger.addEventListener('refresh', () => { letraActual = -1; trepar(0) })
  requestAnimationFrame(() => trepar(0))
}
