// Le torri sulla mappa: salgono dall'incastro girando su sé stesse, puntano, tirano, bruciano.
import * as THREE from 'three'
import { modelloTorre } from './modelli/torri'
import { piazzola } from './modelli/leve'
import { conPasso } from './decoro'
import { X, Z } from './spazio'

const frena = t => 1 - (1 - t) ** 3
export function creaTorri(M, alto, materia, P) {
  const gruppo = new THREE.Group(), viste = new Map(), basi = new THREE.InstancedMesh(conPasso(piazzola(), M.piazzole.length), materia, M.piazzole.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), asse = new THREE.Vector3(0, 1, 0), uno = new THREE.Vector3(1, 1, 1)
  const quote = M.piazzole.map(([x, y]) => alto(x, y)), giri = M.piazzole.map(() => 0)
  const taglia = M.piazzole.map(([, , alta]) => (alta ? 1 : 0))
  const base = i => { basi.setMatrixAt(i, m.compose(new THREE.Vector3(X(M.piazzole[i][0]), quote[i] - 0.02, Z(M.piazzole[i][1])), q.setFromAxisAngle(asse, giri[i]), uno.setScalar(taglia[i]))); basi.instanceMatrix.needsUpdate = true }
  M.piazzole.forEach((_, i) => base(i))
  basi.castShadow = basi.receiveShadow = true; basi.frustumCulled = false; gruppo.add(basi)

  function monta(v, t) {
    if (v.corpo) v.g.remove(v.corpo)
    const T = modelloTorre(t.tipo, t.liv, t.ramo), corpo = new THREE.Group(), mesh = geo => { const o = new THREE.Mesh(geo, materia); o.castShadow = o.receiveShadow = true; return o }
    corpo.add(mesh(T.fisso))
    if (T.mobile) { v.mobile = mesh(T.mobile); v.mobile.position.set(...T.perno); corpo.add(v.mobile) } else v.mobile = null
    if (T.braccio) { v.braccio = mesh(T.braccio); v.braccio.position.set(...T.pernoB); v.mobile.add(v.braccio) } else v.braccio = null
    v.g.add(corpo); v.corpo = corpo; v.T = T; v.chiave = `${t.tipo}${t.liv}${t.ramo}`; v.nasce = 0
  }
  // Lo stendardo sta sul bordo della strada, non in mezzo ai piedi.
  const sede = w => (w.strada ? [X(w.x + w.nx * 0.52), alto(w.x + w.nx * 0.52, w.y + w.ny * 0.52), Z(w.y + w.ny * 0.52)] : [X(w.x), quote[w.p] + 0.05, Z(w.y)])

  const prove = new Map()
  return {
    gruppo, quote,
    anteprima(p, tipo) {
      for (const g of prove.values()) g.visible = false
      if (!tipo || p === null) return
      if (!prove.has(tipo)) {
        const g = new THREE.Group()
        monta({ g }, { tipo, liv: 1, ramo: null })
        const velo = new THREE.MeshBasicMaterial({ color: '#baffea', transparent: true, opacity: 0.58, depthWrite: false })
        g.traverse(o => {
          if (!o.isMesh) return
          o.material = velo
          o.castShadow = o.receiveShadow = false
          o.renderOrder = 6
        })
        prove.set(tipo, g)
        gruppo.add(g)
      }
      const g = prove.get(tipo), [x, y] = M.piazzole[p]
      g.position.set(X(x), quote[p] + 0.08, Z(y))
      g.visible = true
    },
    vista: id => viste.get(id),
    tira(id) { const v = viste.get(id); if (v) v.scatto = 1 },
    disegna(S, dt, t) {
      const vivi = new Set()
      for (const w of S.torri) {
        vivi.add(w.id)
        let v = viste.get(w.id)
        if (!v) { v = { g: new THREE.Group(), scatto: 0, ang: Math.PI / 2, p: w.p }; v.g.position.set(...sede(w)); gruppo.add(v.g); viste.set(w.id, v) }
        // Lo stendardo segue la squadra quando si sposta.
        if (w.strada) { const [a, b, c] = sede(w), k = 1 - Math.exp(-dt * 6), g = v.g.position; g.set(g.x + (a - g.x) * k, b, g.z + (c - g.z) * k); v.g.rotation.z += ((w.offesi > 0 ? 0.6 : 0) - v.g.rotation.z) * k; if (w.offesi > 0 && Math.random() < dt * 12) P.fumo(a, b + 0.8, c, 0.8, '#d2483c', 0.6) }
        if (v.chiave !== `${w.tipo}${w.liv}${w.ramo}`) monta(v, w)
        if (v.nasce < 1) {
          v.nasce = Math.min(1, v.nasce + dt / 0.75)
          const k = frena(v.nasce), salto = Math.sin(Math.min(1, v.nasce * 1.15) * Math.PI) * 0.06
          v.corpo.position.y = -(1 - k) * (v.T.alto + 0.1); v.corpo.rotation.y = (1 - k) * -2.4; v.corpo.scale.set(1 + salto, 0.4 + 0.6 * k + salto, 1 + salto)
          if (!w.strada) { giri[w.p] = k * 2.4; taglia[w.p] = Math.max(taglia[w.p], k); base(w.p) }
          if (v.nasce < 0.8 && Math.random() < 0.6) { const a = Math.random() * 6.3; P.una(v.g.position.x + Math.cos(a) * 0.4, v.g.position.y + 0.08, v.g.position.z + Math.sin(a) * 0.4, { vx: Math.cos(a) * 0.5, vz: Math.sin(a) * 0.5, vy: 0.3, vita: 0.6, r: 0.12, cresce: 0.25, colore: '#b8a488', a: 0.35 }) }
        }
        v.scatto = Math.max(0, v.scatto - dt * (w.tipo === 'mangano' ? 1.1 : 5))
        const o = v.mobile
        if (o && v.T.gira) {
          const meta = -w.ang
          v.ang += Math.atan2(Math.sin(meta - v.ang), Math.cos(meta - v.ang)) * (1 - Math.exp(-dt * 11))
          o.rotation.y = v.ang; o.position.x = w.tipo === 'arcieri' ? -Math.cos(w.ang) * 0.05 * v.scatto : 0
        }
        if (v.braccio) { const s = v.scatto; v.braccio.rotation.z = s > 0.82 ? -1.75 * (1 - (s - 0.82) / 0.18) : s > 0 ? -1.75 * (s / 0.82) ** 1.6 : 0 }
        if (v.T.ruota) { o.rotation.y += dt * v.T.ruota * (1 + v.scatto * 9); o.position.y = v.T.perno[1] + Math.sin(t * 1.8 + w.id) * 0.03 }
        if (v.T.pale) o.rotation.z += dt * 1.1
        if (w.fuoco > 0) { if (Math.random() < dt * 46) P.fiamma(v.g.position.x + (Math.random() - 0.5) * 0.4, v.g.position.y + Math.random() * v.T.alto, v.g.position.z + (Math.random() - 0.5) * 0.4, 1.5); if (Math.random() < dt * 9) P.fumo(v.g.position.x, v.g.position.y + v.T.alto, v.g.position.z, 1.5) }
        // Le torri di pece hanno sempre un braciere acceso.
        else if (w.ramo === 'b' && w.tipo === 'arcieri' && Math.random() < dt * 7) P.fiamma(v.g.position.x + 0.25, v.g.position.y + v.T.alto + 0.2, v.g.position.z + 0.2, 0.6)
      }
      for (const [id, v] of viste) if (!vivi.has(id)) { gruppo.remove(v.g); viste.delete(id); if (v.p !== null && !S.torri.some(q0 => q0.p === v.p)) { taglia[v.p] = M.piazzole[v.p][2] ? 1 : 0; base(v.p) } }
    },
  }
}
