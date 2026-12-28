import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { transform } from 'lightningcss'
import ARTE from './src/art/art.js'

/** Deja la portada dibujada en el HTML y el CSS en línea: se pinta sin esperar a ningún script. */
function portada() {
  let n = 0
  const svg = (nombre, titulo) => {
    const g = ARTE[nombre], suf = `-h${n++}`
    const cuerpo = g.svg.replace(/id="(k\d+)"/g, `id="$1${suf}"`).replace(/url\(#(k\d+)\)/g, `url(#$1${suf})`)
    const a11y = titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true" focusable="false"'
    return `<svg class="" viewBox="${g.vb.join(' ')}" ${a11y}>${cuerpo}</svg>`
  }
  const dibujar = trozo => trozo.replace(/<(div|span)([^>]*?) data-(arte|pj)="(\w+)"([^>]*)><\/\1>/g, (_, tag, antes, tipo, nombre, despues) => {
    let attrs = antes + despues
    const titulo = /data-titulo="([^"]*)"/.exec(attrs)?.[1] || ''
    if (tipo === 'pj') attrs = attrs.replace(/class="([^"]*)"/, `class="$1 pj pj--${nombre}" style="--desfase:-${(n * 1.3 % 5).toFixed(2)}s"`)
    if (tipo !== 'pj') return `<${tag}${attrs}>${svg(nombre, titulo)}</${tag}>`
    // los personajes llegan como imagen; app.js los cambia por el SVG animable (data-pj se conserva)
    const [, , w, h] = ARTE[nombre].vb
    return `<${tag}${attrs} data-pj="${nombre}"><img src="./arte/${nombre}.svg" width="${Math.round(w)}" height="${Math.round(h)}" alt="${titulo}"></${tag}>`
  })
  return {
    name: 'portada',
    buildStart() {
      mkdirSync('public/arte', { recursive: true })
      for (const [, nombre] of readFileSync('index.html', 'utf8').matchAll(/data-pj="(\w+)"/g))
        writeFileSync(`public/arte/${nombre}.svg`, svg(nombre, '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        n = 0
        const fuente = readFileSync('src/styles.css', 'utf8') + readFileSync('node_modules/lenis/dist/lenis.css', 'utf8')
        const css = transform({ filename: 'estilo.css', code: Buffer.from(fuente), minify: true }).code.toString()
        // las dos fuentes de la portada van dentro del HTML: el texto sale bien a la primera
        const enLinea = css.replace(/\.\/fonts\/(bagel-fat-one-latin-400|figtree-latin-700)-normal\.woff2/g, (_, f) => `data:font/woff2;base64,${readFileSync(`public/fonts/${f}-normal.woff2`, 'base64')}`)
        const corte = html.indexOf('<section id="agua"')
        return (dibujar(html.slice(0, corte)) + html.slice(corte)).replace('</head>', () => `<style>${enLinea}</style></head>`)
      },
    },
    handleHotUpdate({ file, server }) { if (file.endsWith('styles.css')) server.ws.send({ type: 'full-reload' }) },
  }
}

export default { base: './', plugins: [portada()], build: { chunkSizeWarningLimit: 900 } }
