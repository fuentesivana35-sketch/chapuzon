// Un producto gigante a la vez, cuadrícula, filtros y carrito que cae al agua
import { $, $$, el, reducido, limitar } from '../core/util.js'
import PRODUCTOS_ARTE from '../art/productos.js'
import { svg, personaje } from '../core/art.js'
import { gsap, chapuzon, sacudida } from '../core/motion.js'
import { salpicar } from '../core/fx.js'
import { plop } from '../core/sonido.js'
import { PRODUCTOS, CATEGORIAS, pesos } from '../data.js'

export function tienda() {
  const sec = $('#tienda'), escena = $('.vitrina', sec), ola = $('.vitrina__ola', sec), rejilla = $('.rejilla', sec)
  const foto = $('.vitrina__producto', sec), cachetes = $('.tienda__cachetes', sec)
  const carrito = new Map()
  let lista = PRODUCTOS, i = 0, enRejilla = false, cambiando = false
  const arte = p => PRODUCTOS_ARTE[p.i]

  function pintar() {
    const p = lista[i]
    sec.style.setProperty('--fondo', arte(p).bg)
    foto.innerHTML = svg(arte(p), '', p.nombre)
    $('.vitrina__nombre', sec).textContent = p.nombre.toLowerCase()
    $('.vitrina__nota', sec).textContent = p.nota
    $('.vitrina__precio', sec).textContent = pesos(p.precio)
    $('.vitrina__cuenta', sec).textContent = `${i + 1} de ${lista.length}`
  }
  // una ola cambia fondo, título y flotantes
  function ir(nuevo, dir = 1) {
    if (cambiando) return
    nuevo = (nuevo + lista.length) % lista.length
    if (reducido) { i = nuevo; pintar(); gsap.fromTo(escena, { opacity: 0 }, { opacity: 1, duration: .4 }); return }
    cambiando = true
    ola.style.color = arte(lista[nuevo]).bg
    gsap.timeline({ onComplete: () => (cambiando = false) })
      .fromTo(ola, { xPercent: 100 * dir, visibility: 'visible' }, { xPercent: 0, duration: .38, ease: 'power2.in' })
      .add(() => { i = nuevo; pintar() })
      .to(ola, { xPercent: -100 * dir, duration: .42, ease: 'power2.out' })
      .set(ola, { visibility: 'hidden' })
      .add(chapuzon([foto, $('.vitrina__nombre', sec)], { desde: -70 }), '-=0.4')
  }
  $('.flecha--ant', sec).addEventListener('click', () => ir(i - 1, -1))
  $('.flecha--sig', sec).addEventListener('click', () => ir(i + 1, 1))
  escena.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { ir(i + 1, 1); e.preventDefault() }
    if (e.key === 'ArrowLeft') { ir(i - 1, -1); e.preventDefault() }
  })
  let x0 = null, y0 = 0
  escena.addEventListener('pointerdown', e => { if (!e.target.closest('button')) { x0 = e.clientX; y0 = e.clientY } })
  escena.addEventListener('pointerup', e => {
    if (x0 == null) return
    const dx = e.clientX - x0; x0 = null
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - y0)) ir(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  })

  /* filtros y cuadrícula */
  const filtros = $('.filtros', sec)
  ;[{ id: 'todo', nombre: 'todo' }, ...CATEGORIAS].forEach(c => {
    const b = el('button', 'filtro', c.nombre); b.type = 'button'; b.dataset.cat = c.id
    b.setAttribute('aria-pressed', c.id === 'todo'); filtros.append(b)
  })
  filtros.addEventListener('click', e => {
    const b = e.target.closest('.filtro'); if (!b) return
    $$('.filtro', filtros).forEach(f => f.setAttribute('aria-pressed', f === b))
    lista = b.dataset.cat === 'todo' ? PRODUCTOS : PRODUCTOS.filter(p => p.cat === b.dataset.cat)
    i = 0; pintar(); if (enRejilla) pintarRejilla()
  })
  function pintarRejilla() {
    rejilla.innerHTML = lista.map(p => `<li><div class="mini" style="background:${arte(p).bg}">${svg(arte(p))}</div><h3>${p.nombre}</h3><p>${p.nota}</p><div class="mini__pie"><b>${pesos(p.precio)}</b><button type="button" class="boton boton--chico" data-add="${p.i}" aria-label="Agregar ${p.nombre} al carrito">al carrito</button></div></li>`).join('')
  }
  const verTodo = $('.ver-todo', sec)
  verTodo.addEventListener('click', () => {
    enRejilla = !enRejilla
    verTodo.textContent = enRejilla ? 'ver de uno en uno' : 'ver todo en cuadrícula'
    verTodo.setAttribute('aria-pressed', enRejilla)
    escena.hidden = enRejilla; rejilla.hidden = !enRejilla
    if (enRejilla) pintarRejilla()
    dispatchEvent(new CustomEvent('recalcular'))
  })

  /* al carrito: cae al agua, salpica y Cachetes lo guarda */
  cachetes.append(personaje('cachetes', '', 'Cachetes, encargado de la tienda'))
  function mejillas() {
    const n = [...carrito.values()].reduce((s, q) => s + q, 0)
    cachetes.style.setProperty('--cachete', (1 + Math.min(n, 10) * .085).toFixed(3))
    $('.carrito-boton b', sec).textContent = n
  }
  function caer(origen, p) {
    const meta = cachetes.getBoundingClientRect(), o = origen.getBoundingClientRect()
    if (reducido) return
    const n = el('div', 'volador', svg(arte(p))); document.body.append(n)
    const tam = Math.min(150, o.width), x1 = meta.left + meta.width / 2 - tam / 2, y1 = meta.bottom - tam * .8
    gsap.set(n, { width: tam, height: tam, x: o.left + o.width / 2 - tam / 2, y: o.top + o.height / 2 - tam / 2 })
    gsap.timeline({ onComplete: () => n.remove() })
      .to(n, { x: x1, duration: .6, ease: 'none' }, 0)
      .to(n, { y: Math.min(y1, o.top) - 90, duration: .22, ease: 'power2.out' }, 0)
      .to(n, { y: y1, rotation: 90, duration: .38, ease: 'entra' }, .22)
      .add(() => { salpicar(x1 + tam / 2, meta.bottom - 14, 34, .8); plop(.9) })
      .to(n, { y: y1 + 40, scale: .2, opacity: 0, duration: .22 })
      .add(sacudida($('.pj', cachetes), 4), '-=0.1')
  }
  function agregar(idx, origen) {
    const p = PRODUCTOS[idx]
    carrito.set(idx, (carrito.get(idx) || 0) + 1)
    caer(origen, p); mejillas(); pintarCarrito()
    $('.tienda__aviso', sec).textContent = `${p.nombre} está en tu carrito.`
  }
  $('.vitrina__agregar', sec).addEventListener('click', () => agregar(lista[i].i, foto))
  rejilla.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) agregar(+b.dataset.add, b.closest('li').firstElementChild) })

  /* carrito editable */
  const caja = $('#carrito')
  function pintarCarrito() {
    let suma = 0
    const filas = [...carrito].map(([idx, q]) => {
      const p = PRODUCTOS[idx]; suma += p.precio * q
      return `<li data-i="${idx}"><span>${p.nombre}<small>${pesos(p.precio)} c/u</small></span><div class="cant"><button type="button" data-d="-1" aria-label="Quitar un ${p.nombre}">−</button><b>${q}</b><button type="button" data-d="1" aria-label="Agregar otro ${p.nombre}">+</button></div><strong>${pesos(p.precio * q)}</strong></li>`
    })
    $('ul', caja).innerHTML = filas.join('') || '<li class="vacio">Tu carrito está seco. Échale algo.</li>'
    $('.carrito__total', caja).textContent = pesos(suma)
    $('.carrito__pedir', caja).disabled = !carrito.size
  }
  $('.carrito-boton', sec).addEventListener('click', () => { $('.carrito__ok', caja).textContent = ''; pintarCarrito(); caja.showModal() })
  $('.carrito__cerrar', caja).addEventListener('click', () => caja.close())
  $('ul', caja).addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return
    const idx = +b.closest('li').dataset.i, d = +b.dataset.d, q = carrito.get(idx) + d
    q > 0 ? carrito.set(idx, q) : carrito.delete(idx)
    pintarCarrito(); mejillas()
    $(`li[data-i="${idx}"] [data-d="${d}"]`, caja)?.focus()
  })
  $('.carrito__pedir', caja).addEventListener('click', () => {
    carrito.clear(); pintarCarrito(); mejillas()
    $('.carrito__ok', caja).textContent = 'Pedido simulado. Este es un sitio de demostración: no se cobró ni se envió nada.'
  })
  pintar(); pintarCarrito(); mejillas()
}
