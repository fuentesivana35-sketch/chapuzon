import A from '../src/art/art.js'
import fs from 'fs'
const cell = (k, g) => `<figure><svg viewBox="${g.vb.join(' ')}">${g.svg}</svg><figcaption>${k}</figcaption></figure>`
let h = '<style>body{display:flex;flex-wrap:wrap;gap:8px;background:#2456f0;font:12px sans-serif}figure{margin:0;width:150px}svg{width:150px;height:150px;background:#8a93a8}</style>'
for (const [k, v] of Object.entries(A)) {
  if (Array.isArray(v)) v.forEach((g, i) => g && (h += cell(k + i, g)))
  else h += cell(k, v)
}
fs.writeFileSync(process.argv[2], h)
