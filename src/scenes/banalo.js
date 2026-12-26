// "báñalo tú": elegir, mojar, tallar, enjuagar y sacudir
import { Application, Sprite, Texture, Container } from 'pixi.js'
import { $, $$, el, reducido, lento, azar, alVerse, limitar } from '../core/util.js'
import { ARTE, svg, personaje } from '../core/art.js'
import { mono } from '../art/accesorios.js'
import { gsap, sacudida } from '../core/motion.js'
import { empaparPantalla, salpicar, secar } from '../core/fx.js'
import { plop } from '../core/sonido.js'
import { TAMANOS, BANOS, EXTRAS, pesos } from '../data.js'

export const seleccion = { tam: 1, bano: 0, extras: new Set() }
export const extrasCobrados = () => EXTRAS.filter(e => seleccion.extras.has(e.id) && !(e.id === 'unas' && BANOS[seleccion.bano].id === 'corte'))
export const total = () => BANOS[seleccion.bano].precios[seleccion.tam] + extrasCobrados().reduce((s, e) => s + e.precio, 0)
export const resumen = () => [`${BANOS[seleccion.bano].nombre} ${TAMANOS[seleccion.tam].nombre}`, ...EXTRAS.filter(e => seleccion.extras.has(e.id)).map(e => e.nombre)].join(' + ')

const PASOS = [
  { id: 'mojar', ayuda: 'Pasa el cursor o el dedo para mojarlo.', boton: 'mojar' },
  { id: 'tallar', ayuda: 'Talla donde quieras que salga espuma.', boton: 'tallar' },
  { id: 'enjuagar', ayuda: 'Pasa el agua por la espuma para quitarla.', boton: 'enjuagar' },
  { id: 'sacudir', ayuda: 'Ya casi. Que se sacuda.', boton: '¡sacúdete!' },
  { id: 'listo', ayuda: 'Quedó de salir a presumir.', boton: 'otro baño' },
]
const META = .7

function textura(dibujar, w = 64, h = 64) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibujar(c.getContext('2d')); return Texture.from(c)
}

export function banalo() {
  const sec = $('#banalo'), zona = $('.tina__zona', sec), perro = $('.tina__perro', sec), lienzo = $('.tina__fx', sec)
  const barra = $('.medidor__barra', sec), medidor = $('.medidor', sec), ayuda = $('.tina__ayuda', sec)
  const accion = $('.tina__accion', sec), aviso = $('.tina__aviso', sec)
  let paso = 0, avance = 0, bloqueo = 0

  /* ───── elegir ───── */
  const grupo = (cont, tipo, lista, nombre, pinta) => lista.forEach((o, i) => {
    const l = el('label', 'ficha', `<input type="${tipo}" name="${nombre}" value="${tipo === 'radio' ? i : o.id}"><span>${pinta(o, i)}</span>`)
    cont.append(l)
  })
  grupo($('#op-tam'), 'radio', TAMANOS, 'tam', o => `<b>${o.nombre}</b><small>${o.peso}</small>`)
  grupo($('#op-bano'), 'radio', BANOS, 'bano', o => `<b>${o.nombre}</b><small>${o.nota}</small>`)
  grupo($('#op-extra'), 'checkbox', EXTRAS, 'extra', o => `<b>${o.nombre}</b><small data-precio-extra="${o.id}">+${pesos(o.precio)}</small>`)
  $(`input[name=tam][value="1"]`, sec).checked = true
  $(`input[name=bano][value="0"]`, sec).checked = true

  function ticket(animar) {
    const b = BANOS[seleccion.bano], t = TAMANOS[seleccion.tam]
    const filas = [[`${b.nombre} ${t.nombre}`, pesos(b.precios[seleccion.tam])],
      ...EXTRAS.filter(e => seleccion.extras.has(e.id)).map(e => [e.nombre, e.id === 'unas' && b.id === 'corte' ? 'incluido' : pesos(e.precio)])]
    $('.ticket__filas', sec).innerHTML = filas.map(([a, c]) => `<li><span>${a}</span><b>${c}</b></li>`).join('')
    const n = $('.ticket__total', sec), desde = +n.dataset.v || 0, hasta = total(), o = { v: desde }
    n.dataset.v = hasta
    if (!animar || reducido) n.textContent = pesos(hasta)
    else gsap.to(o, { v: hasta, duration: .45, onUpdate: () => (n.textContent = pesos(Math.round(o.v))) })
    $('.tina__total', sec).textContent = `total ${pesos(hasta)}`
    const u = $('[data-precio-extra=unas]', sec)
    u.textContent = b.id === 'corte' ? 'incluido en este baño' : '+$80'
  }

  /* ───── el perro ───── */
  let mascara = null, celdas = [], app, burbujas, texEspuma, texGota, clave = ''
  const esp = [], agua = []
  function ponerPerro() {
    const b = BANOS[seleccion.bano], t = TAMANOS[seleccion.tam], cambia = clave !== b.perro
    clave = b.perro
    if (cambia) {
      perro.innerHTML = ''
      const p = personaje(b.perro, 'tina__pj', `${b.quien}, listo para su baño`)
      perro.append(p)
      if (!reducido) gsap.from(p, { y: -120, duration: .7, ease: 'chapuzon' })
    }
    perro.dataset.perro = b.perro
    zona.style.setProperty('--escala', t.escala)
    $('.tina__nombre', sec).textContent = `${b.quien} · ${t.nombre}`
    ponerMono()
    reiniciar()
    setTimeout(leerMascara, 750)
  }
  function ponerMono() {
    const s = $('.tina__pj svg', perro); if (!s) return
    $('.p-mono', s)?.remove()
    if (seleccion.extras.has('mono')) s.insertAdjacentHTML('beforeend', mono(clave))
  }
  // silueta del perro para saber dónde se puede tallar
  function leerMascara() {
    const nodo = $('svg', perro); if (!nodo) return
    const z = zona.getBoundingClientRect(), r = nodo.getBoundingClientRect()
    if (!z.width || !r.width) return
    const vb = nodo.viewBox.baseVal, k = Math.min(r.width / vb.width, r.height / vb.height)
    const w = vb.width * k, h = vb.height * k
    const x = r.left - z.left + (r.width - w) / 2, y = r.top - z.top + (r.height - h)   // pegado abajo
    const copia = nodo.cloneNode(true)
    copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copia.setAttribute('width', Math.round(w)); copia.setAttribute('height', Math.round(h))
    $$('[style]', copia).forEach(n => n.removeAttribute('style'))
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.round(z.width); c.height = Math.round(z.height)
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, x, y, w, h)
      const data = g.getImageData(0, 0, c.width, c.height).data
      const lleno = (px, py) => px >= 0 && py >= 0 && px < c.width && py < c.height && data[((py | 0) * c.width + (px | 0)) * 4 + 3] > 40
      // solo cuenta lo que queda fuera de la tina
      const borde = $('.tina__mueble', zona).getBoundingClientRect().top - z.top + 12
      mascara = lleno; celdas = []
      const paso = Math.max(14, Math.min(z.width, z.height) / 24)
      for (let cy = y; cy < Math.min(y + h, borde); cy += paso) for (let cx = x; cx < x + w; cx += paso)
        if (lleno(cx + paso / 2, cy + paso / 2)) celdas.push({ x: cx + paso / 2, y: cy + paso / 2, mojada: 0, espuma: [], lavada: 0 })
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copia))
  }
  const dentro = (x, y) => mascara && (mascara(x, y) || celdas.some(c => Math.hypot(c.x - x, c.y - y) < 16))

  /* ───── Pixi: espuma y agua sobre el perro ───── */
  async function iniciarPixi() {
    if (app !== undefined) return
    app = null
    const a = new Application()
    try { await a.init({ backgroundAlpha: 0, resizeTo: zona, antialias: true, preference: 'webgl', autoDensity: true, resolution: Math.min(devicePixelRatio, lento ? 1 : 1.5) }) }
    catch { return }
    app = a; lienzo.append(a.canvas); burbujas = new Container(); a.stage.addChild(burbujas)
    texEspuma = textura(g => {
      g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill()
      g.strokeStyle = '#cfe3ff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(32, 32, 17, 3.5, 5.3); g.stroke()
    })
    texGota = textura(g => { g.fillStyle = '#8dc2ff'; g.beginPath(); g.ellipse(32, 32, 9, 24, 0, 0, 7); g.fill() })
    a.ticker.add(tk => {
      const dt = Math.min(tk.deltaMS / 1000, .033)
      for (let i = esp.length - 1; i >= 0; i--) {
        const e = esp[i], s = e.s
        if (e.cae) { e.vy += 620 * dt; s.y += e.vy * dt; s.alpha -= dt * 1.5; if (s.alpha <= 0) { s.destroy(); esp.splice(i, 1) } }
        else if (e.t < 1) { e.t = Math.min(1, e.t + dt * 4); const k = e.t; s.scale.set(e.fin * (1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2)) }
      }
      for (let i = agua.length - 1; i >= 0; i--) {
        const g = agua[i]; g.vy += 1100 * dt; g.s.y += g.vy * dt; g.v -= dt
        if (g.v <= 0) { g.s.destroy(); agua.splice(i, 1) }
      }
    })
    alVerse(sec, v => (v ? a.start() : a.stop()))
  }
  function chorro(x, y, n) {
    if (!app || reducido) return
    for (let i = 0; i < n && agua.length < 90; i++) {
      const s = new Sprite(texGota); s.anchor.set(.5); s.scale.set(azar(.3, .55)); s.position.set(x + azar(-28, 28), y + azar(-70, -20))
      app.stage.addChild(s); agua.push({ s, vy: azar(120, 300), v: azar(.25, .45) })
    }
  }
  function ponerEspuma(c) {
    if (!app || c.espuma.length >= (lento ? 1 : 2) || esp.length > 420) return
    const s = new Sprite(texEspuma); s.anchor.set(.5); s.position.set(c.x + azar(-6, 6), c.y + azar(-6, 6)); s.scale.set(0)
    burbujas.addChild(s)
    const e = { s, t: 0, fin: azar(.3, .62), vy: 0, cae: false }
    if (reducido) { e.t = 1; s.scale.set(e.fin) }
    esp.push(e); c.espuma.push(e)
  }

  /* ───── pasos ───── */
  const radio = () => Math.max(30, Math.min(zona.clientWidth, zona.clientHeight) * .09)
  function medir() {
    const hechas = celdas.filter(c => [c.mojada >= 1, c.espuma.length > 0, c.lavada >= 1][paso]).length
    avance = celdas.length ? limitar(hechas / celdas.length / META) : 0
    pintarMedidor()
    if (avance >= 1) siguiente()
  }
  function pintarMedidor() {
    barra.style.transform = `scaleX(${avance})`
    medidor.setAttribute('aria-valuenow', Math.round(avance * 100))
    $('.medidor__num', sec).textContent = paso < 3 ? `${Math.round(avance * 100)}%` : ''
  }
  function frotar(x, y) {
    if (paso > 2 || !dentro(x, y)) return false
    if (performance.now() < bloqueo) return true   // respiro entre pasos
    const R = radio()
    for (const c of celdas) {
      if (Math.hypot(c.x - x, c.y - y) > R) continue
      if (paso === 0) c.mojada += .5
      else if (paso === 1) ponerEspuma(c)
      else { c.lavada += .5; if (c.lavada >= 1) c.espuma.forEach(e => (e.cae = true)) }
    }
    if (paso === 0 || paso === 2) chorro(x, y, 4)
    if (Math.random() < .12) plop(.2)
    medir()
    return true
  }
  function verPaso() {
    const p = PASOS[paso]
    ayuda.textContent = p.ayuda
    accion.textContent = p.boton
    zona.dataset.paso = p.id
    $$('.pasos li', sec).forEach((li, i) => { li.classList.toggle('hecho', i < paso); li.toggleAttribute('aria-current', i === paso) })
    aviso.textContent = `Paso: ${p.id === 'listo' ? 'baño terminado' : p.id}. ${p.ayuda}`
    medidor.hidden = paso > 2
    $('.tina__saltar', sec).hidden = paso === 4
  }
  function siguiente() {
    if (paso === 1) celdas.forEach(c => c.lavada = 0)
    if (paso === 2) esp.forEach(e => (e.cae = true))
    paso = Math.min(4, paso + 1); avance = 0; bloqueo = performance.now() + 900
    if (paso === 2) celdas.forEach(c => { if (!c.espuma.length) c.lavada = 1 })
    verPaso(); pintarMedidor()
    if (!reducido) gsap.fromTo(ayuda, { y: -14 }, { y: 0, duration: .7, ease: 'chapuzon' })
  }
  function sacudir() {
    const p = $('.tina__pj', sec), r = p.getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height * .35
    esp.forEach(e => (e.cae = true))
    sacudida(p, 4)
    gsap.delayedCall(.12, () => { empaparPantalla(x, y); salpicar(x, y, 30, 1.1); plop(1) })
    if (!reducido) gsap.delayedCall(.46, () => sacudida(p, 4))
    paso = 4; verPaso()
    zona.classList.add('limpio')
  }
  function reiniciar() {
    paso = 0; avance = 0; zona.classList.remove('limpio')
    esp.splice(0).forEach(e => e.s.destroy())
    celdas.forEach(c => { c.mojada = 0; c.espuma = []; c.lavada = 0 })
    verPaso(); pintarMedidor()
  }

  // botón: la vía completa para teclado; cada pulsación hace una pasada
  function pasada() {
    const pendientes = celdas.filter(c => [c.mojada < 1, !c.espuma.length, c.lavada < 1][paso])
    const n = Math.ceil(celdas.length * .26)
    pendientes.sort(() => Math.random() - .5).slice(0, n).forEach((c, i) => setTimeout(() => {
      if (paso === 0) { c.mojada = 1; chorro(c.x, c.y, 2) }
      else if (paso === 1) ponerEspuma(c)
      else { c.lavada = 1; c.espuma.forEach(e => (e.cae = true)); chorro(c.x, c.y, 2) }
    }, reducido ? 0 : i * 6))
    const de = paso
    setTimeout(() => { if (paso === de) medir() }, reducido ? 10 : n * 6 + 30)
    plop(.5)
  }
  accion.addEventListener('click', () => {
    if (paso === 4) return reiniciar()
    if (paso === 3) return sacudir()
    if (!app || !celdas.length) { siguiente(); return }   // sin WebGL: avanza directo
    pasada()
  })
  $('.tina__saltar', sec).addEventListener('click', () => { esp.forEach(e => (e.cae = true)); paso = 4; verPaso(); zona.classList.add('limpio') })

  // cursor y dedo. Con el dedo solo se bloquea el scroll si el toque empieza sobre el perro.
  const punto = e => { const r = zona.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  zona.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') frotar(...punto(e)) })
  let tocando = false
  zona.addEventListener('touchstart', e => {
    const [x, y] = punto(e.touches[0])
    tocando = paso < 3 && dentro(x, y)
    if (tocando) { e.preventDefault(); frotar(x, y) }
  }, { passive: false })
  zona.addEventListener('touchmove', e => { if (tocando) { e.preventDefault(); frotar(...punto(e.touches[0])) } }, { passive: false })
  zona.addEventListener('touchend', () => (tocando = false))

  $('.tina__opciones', sec).addEventListener('change', e => {
    const i = e.target
    if (i.name === 'tam') seleccion.tam = +i.value
    else if (i.name === 'bano') seleccion.bano = +i.value
    else i.checked ? seleccion.extras.add(i.value) : seleccion.extras.delete(i.value)
    ticket(true)
    if (i.name === 'extra') ponerMono()
    else ponerPerro()
  })
  alVerse(zona, v => { if (!v) secar() }, '0px')
  $('.ticket__cta', sec).addEventListener('click', () => secar())
  $('.ticket__cta', sec).addEventListener('click', () => dispatchEvent(new CustomEvent('agendar-bano')))

  ticket(false)
  alVerse(sec, async v => { if (v && app === undefined) { await iniciarPixi(); ponerPerro() } }, '600px')
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (app && Math.abs(zona.clientWidth - ancho) > 4) { ancho = zona.clientWidth; reiniciar(); leerMascara() } }, 250) })
  let ancho = zona.clientWidth
}
