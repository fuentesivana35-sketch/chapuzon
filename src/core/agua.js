// Agua estilizada con volumen: olas, refracción sutil y ondas al tocar. WebGL; olas SVG si no hay.
import { lento, reducido, alVerse, limitar, el } from './util.js'

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `precision mediump float;
uniform vec2 res;uniform float t,nivel,giro;uniform vec4 ondas[8];
const vec3 azul=vec3(.141,.337,.941),celeste=vec3(.553,.761,1.),hondo=vec3(.10,.25,.76);
void main(){
  vec2 uv=gl_FragCoord.xy/res; float asp=res.x/res.y; vec2 q=vec2(uv.x*asp,uv.y);
  float anillo=0., empuje=0.;
  for(int i=0;i<8;i++){
    float edad=t-ondas[i].z; if(ondas[i].w<=0.||edad<0.||edad>2.2) continue;
    float d=distance(q,vec2(ondas[i].x*asp,ondas[i].y));
    float w=sin((d-edad*.38)*55.)*exp(-pow((d-edad*.38)*11.,2.))*(1.-edad/2.2)*ondas[i].w;
    anillo+=w; empuje+=w*exp(-abs(uv.x-ondas[i].x)*4.);
  }
  // remolino del desagüe
  vec2 c=q-vec2(.5*asp,0.); float rad=length(c);
  float espiral=giro*sin(atan(c.y,c.x)*3.+rad*28.-t*9.)*exp(-rad*2.2);
  float amp=.012+giro*.012;
  float s=nivel+sin(q.x*5.+t*1.3)*amp+sin(q.x*11.-t*1.9)*amp*.5+empuje*.025-giro*.14*exp(-abs(q.x-.5*asp)*5.);
  float s2=nivel+.028+sin(q.x*4.-t*1.1+2.)*amp*1.3;
  float borde=1.5/res.y;
  if(uv.y>s){
    float a=1.-smoothstep(s2-borde,s2+borde,uv.y);
    gl_FragColor=vec4(celeste*a,a); return;
  }
  float prof=s-uv.y;
  vec2 r=q+vec2(sin(q.y*14.+t*1.2),cos(q.x*12.-t))*.012+anillo*.03;
  float ca=sin(r.x*9.+sin(r.y*7.+t*.8))*sin(r.y*10.-sin(r.x*6.-t*.7));
  vec3 col=mix(azul,hondo,smoothstep(.25,1.1,prof));
  col+=celeste*smoothstep(.72,1.,ca)*.16*(1.-smoothstep(0.,.9,prof));
  col=mix(col,celeste,(1.-smoothstep(.006,.014,prof)));
  col=mix(col,vec3(1.),(1.-smoothstep(0.,.004,prof)));
  col+=anillo*.22+espiral*.16;
  gl_FragColor=vec4(col,1.);
}`

export function crearAgua(host, { nivel = 0, ondasCursor = false } = {}) {
  const estado = { nivel, giro: 0 }
  const canvas = el('canvas', 'agua'); canvas.setAttribute('aria-hidden', 'true'); host.prepend(canvas)
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true })
  if (!gl) return aguaSVG(host, canvas, estado)
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return aguaSVG(host, canvas, estado)
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  const u = n => gl.getUniformLocation(pr, n)
  const [uRes, uT, uNivel, uGiro, uOndas] = ['res', 't', 'nivel', 'giro', 'ondas'].map(u)
  const ondas = new Float32Array(32); let k = 0, visible = false, raf = 0
  const t0 = performance.now(), ahora = () => (performance.now() - t0) / 1000
  const escala = lento ? .5 : Math.min(devicePixelRatio, 1.5) * .75
  function medir() {
    const w = Math.round(canvas.clientWidth * escala), h = Math.round(canvas.clientHeight * escala)
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
  }
  function pintar() {
    medir()
    gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform1f(uT, reducido ? 0 : ahora())
    gl.uniform1f(uNivel, estado.nivel); gl.uniform1f(uGiro, estado.giro); gl.uniform4fv(uOndas, ondas)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function ciclo() { raf = 0; pintar(); if (visible && !document.hidden && !reducido) raf = requestAnimationFrame(ciclo) }
  const seguir = () => { if (!raf && visible) raf = requestAnimationFrame(ciclo) }
  alVerse(host, v => { visible = v; seguir() })
  document.addEventListener('visibilitychange', seguir)
  addEventListener('resize', seguir)
  const api = {
    estado, seguir,
    /** onda en coordenadas de pantalla */
    onda(cx, cy, fuerza = 1) {
      if (reducido) return
      const r = canvas.getBoundingClientRect()
      ondas.set([(cx - r.left) / r.width, 1 - (cy - r.top) / r.height, ahora(), fuerza], k * 4); k = (k + 1) % 8; seguir()
    },
  }
  if (ondasCursor) {
    let ultimo = 0
    host.addEventListener('pointermove', e => { if (performance.now() - ultimo > 110) { ultimo = performance.now(); api.onda(e.clientX, e.clientY, .55) } }, { passive: true })
    host.addEventListener('pointerdown', e => api.onda(e.clientX, e.clientY, 1.2), { passive: true })
  }
  return api
}

function aguaSVG(host, canvas, estado) {
  canvas.remove()
  const d = el('div', 'agua agua--svg', `<svg viewBox="0 0 200 20" preserveAspectRatio="none"><path fill="#8dc2ff" d="M0 8Q25 0 50 8T100 8T150 8T200 8V20H0Z"/><path fill="#2456f0" d="M0 12Q25 5 50 12T100 12T150 12T200 12V20H0Z"/></svg><i></i>`)
  d.setAttribute('aria-hidden', 'true'); host.prepend(d)
  const seguir = () => { d.style.height = `${limitar(estado.nivel) * 100}%` }
  seguir()
  return { estado, seguir, onda() {} }
}
