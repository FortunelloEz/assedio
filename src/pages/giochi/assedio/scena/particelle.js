// Fumo, fuoco, scintille, neve: un disegno solo per tutte, con un numero massimo fisso.
import * as THREE from 'three'

const MAX = 620
export function creaParticelle() {
  const pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 4), dim = new Float32Array(MAX), vive = []
  const g = new THREE.BufferGeometry()
  const A = (n, a, k) => { const q = new THREE.BufferAttribute(a, k); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q) }
  A('position', pos, 3); A('tinta', col, 4); A('dim', dim, 1)
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { alto: { value: 800 } },
    vertexShader: 'attribute vec4 tinta; attribute float dim; varying vec4 vT; uniform float alto; void main(){ vT = tinta; vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; gl_PointSize = dim * alto * projectionMatrix[1][1] / -p.z; }',
    // tinta.a sopra 1 vuol dire «luce»: si somma invece di coprire.
    fragmentShader: 'varying vec4 vT; void main(){ float d = length(gl_PointCoord-.5)*2.; float a = smoothstep(1.,.15,d); float luce = step(1.5, vT.a); float k = a*(luce>.5 ? vT.a-2. : vT.a); gl_FragColor = vec4(vT.rgb*k, luce>.5 ? k*.15 : k); }',
  })
  const punti = new THREE.Points(g, m); punti.frustumCulled = false; punti.renderOrder = 5
  const c = new THREE.Color()
  /** `luce`: si somma a quello che c'è sotto. `cresce`: di quanto cambia la misura al secondo. */
  function una(x, y, z, { vx = 0, vy = 0, vz = 0, g: grav = 0, vita = 0.6, r = 0.1, cresce = 0, colore = '#ffffff', a = 1, luce = false, attrito = 0 } = {}) {
    if (vive.length >= MAX) vive.shift()
    c.set(colore)
    vive.push({ x, y, z, vx, vy, vz, grav, vita, t: 0, r, cresce, cr: c.r, cg: c.g, cb: c.b, a, luce, attrito })
  }
  return {
    punti, una,
    scoppio(x, y, z, n, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = (o.forza ?? 1) * (0.4 + Math.random() * 0.6); una(x, y, z, { ...o, vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: (o.su ?? 1) * (0.3 + Math.random() * 0.9), vita: (o.vita ?? 0.6) * (0.6 + Math.random() * 0.6), r: (o.r ?? 0.1) * (0.6 + Math.random() * 0.8), colore: Array.isArray(o.colore) ? o.colore[Math.floor(Math.random() * o.colore.length)] : o.colore }) } },
    fiamma(x, y, z, s = 1) { una(x + (Math.random() - 0.5) * 0.12 * s, y, z + (Math.random() - 0.5) * 0.12 * s, { vy: 0.5 * s + Math.random() * 0.5 * s, vita: 0.35 + Math.random() * 0.3, r: 0.16 * s, cresce: -0.22 * s, colore: Math.random() < 0.5 ? '#ff7a1c' : '#ffc046', a: 0.7, luce: true }) },
    fumo(x, y, z, s = 1, colore = '#3a3432', a = 0.3) { una(x, y, z, { vx: (Math.random() - 0.5) * 0.15, vy: 0.35 + Math.random() * 0.3, vita: 1.2 + Math.random(), r: 0.13 * s, cresce: 0.22 * s, colore, a }) },
    altezza(h) { m.uniforms.alto.value = h / 2 },
    passo(dt) {
      for (const p of vive) { p.t += dt; p.vy -= p.grav * dt; const k = 1 - Math.min(0.9, p.attrito * dt); p.vx *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r = Math.max(0, p.r + p.cresce * dt) }
      for (let i = vive.length - 1; i >= 0; i--) if (vive[i].t >= vive[i].vita) vive.splice(i, 1)
      vive.forEach((p, i) => { pos.set([p.x, p.y, p.z], i * 3); const f = 1 - p.t / p.vita, a = p.a * Math.min(1, f * 1.8) * Math.min(1, p.t * 12); col.set([p.cr, p.cg, p.cb, p.luce ? 2 + a : a], i * 4); dim[i] = p.r })
      g.setDrawRange(0, vive.length)
      for (const k of ['position', 'tinta', 'dim']) g.attributes[k].needsUpdate = true
    },
  }
}
