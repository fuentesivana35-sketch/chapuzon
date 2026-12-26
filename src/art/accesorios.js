// Accesorios dibujados para este sitio (no vienen en el libro ni en el catálogo).
// Color plano y línea redonda de tinta, como pide el libro (p. 24). Sustituir si llegan los oficiales.

/** Moño centrado en (x, y) del arte de cada perro; `a` es su ancho. */
const CUELLOS = { antena: [190, 645, 46], espuma: [314, 513, 44], pelon: [114, 551, 40], remojo: [400, 655, 58] }
export function mono(perro) {
  const [x, y, a] = CUELLOS[perro]
  return `<g class="p-mono" transform="translate(${x} ${y}) scale(${a / 100})">
    <path d="M-6 0C-22-24-50-32-50-18V18C-50 32-22 24-6 0ZM6 0C22-24 50-32 50-18V18C50 32 22 24 6 0Z" fill="#f2452d"/>
    <circle cx="-34" cy="-9" r="5" fill="#ffd23f"/><circle cx="-30" cy="12" r="4" fill="#ffd23f"/>
    <circle cx="34" cy="-9" r="5" fill="#ffd23f"/><circle cx="30" cy="12" r="4" fill="#ffd23f"/>
    <rect x="-13" y="-14" width="26" height="28" rx="11" fill="#c92f1c"/>
  </g>`
}
export const PATA = `<svg viewBox="0 0 80 150" aria-hidden="true">
  <path d="M18 22Q18 0 40 0Q62 0 62 22V108C74 116 76 148 40 148S6 116 18 108Z" fill="#ffc21f"/>
  <path d="M29 124V142M40 127V145M51 124V142" fill="none" stroke="#1c1720" stroke-width="4.5" stroke-linecap="round"/>
</svg>`
export const TAPON = `<svg viewBox="0 0 130 70" aria-hidden="true">
  <circle cx="65" cy="17" r="13" fill="none" stroke="#1c1720" stroke-width="6"/>
  <rect x="26" y="28" width="78" height="16" rx="8" fill="#f2452d"/>
  <path d="M36 42H94L86 62Q84 68 76 68H54Q46 68 44 62Z" fill="#c92f1c"/>
</svg>`
