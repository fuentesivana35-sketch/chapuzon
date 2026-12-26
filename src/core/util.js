export const $ = (s, el = document) => el.querySelector(s)
export const $$ = (s, el = document) => [...el.querySelectorAll(s)]
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }
export const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
export const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4
export const azar = (a, b) => a + Math.random() * (b - a)
export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** Llama cb(visible) cuando el elemento entra o sale de pantalla. */
export function alVerse(nodo, cb, margen = '80px') {
  new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margen }).observe(nodo)
}
