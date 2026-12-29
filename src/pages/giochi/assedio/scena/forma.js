// Lo scalpello: si aggiungono solidi semplici con colore e posizione, alla fine esce una geometria sola.
import * as THREE from 'three'

const v = new THREE.Vector3(), col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler()
// Una variazione minima da faccia a faccia: sembra legno dipinto a mano e non plastica.
const grana = i => 1 + (((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1 - 0.5) * 0.09

export function forma() {
  const pos = [], nor = [], colori = [], mat = [], moto = []
  let base = new THREE.Matrix4(), n = 0
  function metti(geo, c, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, metallo = 0, luce = 0, arto = 0, perno = 0, liscia = false } = {}) {
    M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s]))).premultiply(base)
    const g = geo.index ? geo.toNonIndexed() : geo
    if (!liscia) g.computeVertexNormals()
    const p = g.attributes.position, q = g.attributes.normal, NM = new THREE.Matrix3().getNormalMatrix(M)
    col.set(c)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(q, i).applyMatrix3(NM).normalize(); nor.push(v.x, v.y, v.z)
      const k = grana(n + Math.floor(i / 6))
      colori.push(col.r * k, col.g * k, col.b * k); mat.push(metallo, luce); moto.push(arto, perno)
    }
    n += 7
    g.dispose(); if (g !== geo) geo.dispose()
    return F
  }
  const F = {
    box: (w, h, d, c, o) => metti(new THREE.BoxGeometry(w, h, d), c, o),
    // Un blocco con la cima più stretta: torri, spalle, basamenti.
    tronco: (w, h, d, k, c, o) => {
      const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) }
      return metti(g, c, o)
    },
    cil: (a, b, h, lati, c, o) => metti(new THREE.CylinderGeometry(a, b, h, lati), c, o),
    cono: (r, h, lati, c, o) => metti(new THREE.ConeGeometry(r, h, lati), c, o),
    sfera: (r, c, o, det = 1) => metti(new THREE.IcosahedronGeometry(r, det), c, { liscia: det > 1, ...o }),
    anello: (r, t, c, o, seg = 18) => metti(new THREE.TorusGeometry(r, t, 6, seg), c, o),
    // Un tetto a due falde.
    falde: (w, h, d, c, o) => {
      const a = w / 2, b = d / 2, V = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [0, h, -b], [0, h, b]], T = [[0, 4, 1], [2, 5, 3], [0, 3, 5], [0, 5, 4], [1, 4, 5], [1, 5, 2]]
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(T.flat().flatMap(i => V[i]), 3))
      return metti(g, c, o)
    },
    // Una sagoma piatta con spessore: stendardi, ali, foglie.
    sagoma: (punti, sp, c, o) => {
      const s = new THREE.Shape(punti.map(([x, y]) => new THREE.Vector2(x, y)))
      return metti(new THREE.ExtrudeGeometry(s, { depth: sp, bevelEnabled: false }).translate(0, 0, -sp / 2), c, o)
    },
    /** Tutto quello che si aggiunge dentro `f` nasce spostato e girato. */
    gruppo: ({ x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1 }, f) => {
      const prima = base
      base = prima.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s)))
      f(F); base = prima
      return F
    },
    merli: (r, quanti, h, c, o = {}) => { for (let i = 0; i < quanti; i++) { const a = (i / quanti) * Math.PI * 2; F.box(o.w ?? 0.1, h, o.d ?? 0.07, c, { x: Math.sin(a) * r, z: Math.cos(a) * r, y: o.y ?? 0, ry: a }) } return F },
    /** `ombra`: quanto si scurisce verso terra. È l'occlusione dei poveri, e fa metà del lavoro. */
    geo: (ombra = 0.42, alto = 0.55) => {
      const g = new THREE.BufferGeometry()
      for (let i = 0; i < pos.length / 3; i++) { if (mat[i * 2 + 1] > 0) continue; const k = 1 - ombra * Math.max(0, 1 - Math.max(0, pos[i * 3 + 1]) / alto) ** 1.6; for (let j = 0; j < 3; j++) colori[i * 3 + j] *= k }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
      g.setAttribute('color', new THREE.Float32BufferAttribute(colori, 3))
      g.setAttribute('mat', new THREE.Float32BufferAttribute(mat, 2))
      g.setAttribute('moto', new THREE.Float32BufferAttribute(moto, 2))
      return g
    },
  }
  return F
}
