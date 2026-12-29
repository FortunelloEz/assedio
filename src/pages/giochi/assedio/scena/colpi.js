// Quello che vola: frecce, pietre, raggi, punte a terra. E i cerchi disegnati sul terreno.
import * as THREE from 'three'
import { C } from '../arte/colori'
import { dado } from '../motore/dado'
import { conPasso } from './decoro'
import { forma } from './forma'
import { X, Z } from './spazio'

export function creaColpi(alto, materia, P, torri, schiere) {
  const gruppo = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), su = new THREE.Vector3(0, 0, 1), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color()
  const serie = (geo, mat, n) => { const im = new THREE.InstancedMesh(geo, mat, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; gruppo.add(im); return im }
  const fr = forma(); fr.cil(0.011, 0.011, 0.34, 4, C.legnoC, { rx: Math.PI / 2 }); fr.cono(0.026, 0.09, 4, C.ferro, { z: 0.2, rx: Math.PI / 2, metallo: 1 }); fr.box(0.06, 0.006, 0.07, C.panna, { z: -0.15 }); fr.box(0.006, 0.06, 0.07, C.panna, { z: -0.15 })
  const pt = forma(); pt.sfera(0.095, C.pietraC, {}, 0)
  const tr = forma(), r = dado(6); for (let i = 0; i < 12; i++) { const an = r() * 6.3, l = Math.sqrt(r()) * 0.85; for (let k = 0; k < 3; k++) tr.cono(0.018, 0.11, 3, C.ferro, { x: Math.cos(an) * l, z: Math.sin(an) * l, y: 0.03, rx: k * 2.1, rz: k * 2.1 + 0.7, metallo: 1 }) }
  const frecce = serie(conPasso(fr.geo(0), 60), materia, 60), pietre = serie(conPasso(pt.geo(0), 20), materia, 20), triboli = serie(conPasso(tr.geo(0), 12), materia, 12)
  pietre.castShadow = true
  const raggi = serie(new THREE.CylinderGeometry(1, 0.55, 1, 7, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 26)
  raggi.setColorAt(0, c.set('#fff')); raggi.renderOrder = 6

  const anelli = Array.from({ length: 10 }, () => { const o = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false })); o.visible = false; o.renderOrder = 4; gruppo.add(o); return { o, t: 1, dura: 1, r: 1 } })
  const cerchio = new THREE.Group()
  const disco = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0.13, depthWrite: false, depthTest: false })), orlo = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.012, 90).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0.9, depthWrite: false, depthTest: false }))
  cerchio.add(disco, orlo); cerchio.visible = false; cerchio.renderOrder = 3; disco.renderOrder = orlo.renderOrder = 3; gruppo.add(cerchio)
  const punta = (im, i, da, meta) => { d.subVectors(meta, da); q.setFromUnitVectors(su, d.clone().normalize()); im.setMatrixAt(i, m.compose(da, q, s.set(1, 1, 1))) }

  return {
    gruppo,
    onda(x, z, y, raggio, colore, dura = 0.5) { const w = anelli.find(k => k.t >= k.dura) ?? anelli[0]; w.t = 0; w.dura = dura; w.r = raggio; w.o.position.set(x, y + 0.05, z); w.o.material.color.set(colore) },
    raggio(p, r, colore = '#ffd98a') { cerchio.visible = !!p; if (!p) return; cerchio.position.set(p[0], p[1] + 0.06, p[2]); cerchio.scale.set(r, 1, r); orlo.material.color.set(colore); disco.material.color.set(colore) },
    disegna(S, dt, t, avanzo = 0) {
      let nf = 0, np = 0, nr = 0
      for (const k of S.colpi) {
        const f = Math.min(1, (k.t + avanzo) / k.dura), pietra = k.tipo === 'mangano', T = S.torri.find(w => w.x === k.x && w.y === k.y), h0 = alto(k.x, k.y) + (k.basso ? 0.32 : T ? torri.vista(T.id)?.T.alto ?? 0.7 : 0.7), n = k.a && S.nemici.find(w => w.id === k.a), h1 = alto(k.bx, k.by) + (n && /stormo|viverna/.test(n.tipo) ? 0.95 : 0.22), arco = pietra ? 1.5 : 0.25
        const v = n && schiere.dove(n.id), mx = v ? v.x : X(k.bx), mz = v ? v.z : Z(k.by), ox = X(k.x), oz = Z(k.y)
        const qui = (g, o) => o.set(ox + (mx - ox) * g, h0 + (h1 - h0) * g + Math.sin(g * Math.PI) * arco, oz + (mz - oz) * g)
        qui(f, a); qui(Math.min(1, f + 0.04), b)
        if (pietra) { if (np < 20) { q.setFromAxisAngle(d.set(0.6, 0.4, 0.7).normalize(), t * 9); pietre.setMatrixAt(np++, m.compose(a, q, s.setScalar(k.ramo === 'a' ? 1.35 : 1))) } if (Math.random() < 0.5) P.una(a.x, a.y, a.z, { vita: 0.35, r: 0.07, cresce: 0.1, colore: '#b5aa9a', a: 0.3 }) } else if (nf < 60 && f < 1) { punta(frecce, nf++, a, b); if (k.ramo === 'b') P.una(a.x, a.y, a.z, { vita: 0.25, r: 0.09, cresce: -0.2, colore: '#ff8a2a', a: 0.8, luce: true }) }
      }
      for (const w of S.torri) {
        if (!w.raggi?.length) continue
        const v = torri.vista(w.id); if (!v) continue
        for (const g of w.raggi) {
          const o = schiere.dove(g.id), n = S.nemici.find(z => z.id === g.id); if (!o || !n || nr > 24) continue
          a.set(X(w.x), v.g.position.y + v.T.perno[1] + v.T.fuoco, Z(w.y)); b.set(o.x, alto(n.x, n.y) + (/stormo|viverna/.test(n.tipo) ? 0.95 : 0.26), o.z)
          d.subVectors(b, a); const l = d.length(), grosso = w.ramo === 'b' ? 1.7 : 1, tremo = 0.85 + Math.sin(t * 31 + w.id) * 0.15
          a.addScaledVector(d, 0.13 / l); q.setFromUnitVectors(su, d.normalize())
          for (const [r0, k0] of [[0.05, 0.4], [0.017, 1.6]]) { raggi.setMatrixAt(nr, m.compose(a, q, s.set(r0 * grosso * (0.5 + g.caldo) * tremo, r0 * grosso * (0.5 + g.caldo) * tremo, l))); raggi.setColorAt(nr++, c.set(g.caldo > 0.6 ? '#ffd9a0' : '#ffb545').multiplyScalar(k0 * (0.45 + g.caldo * 0.9))) }
          if (Math.random() < dt * 26 * (0.3 + g.caldo)) P.una(b.x, b.y, b.z, { vx: (Math.random() - 0.5) * 1.2, vz: (Math.random() - 0.5) * 1.2, vy: Math.random() * 1.4, g: 3, vita: 0.35, r: 0.06, colore: '#ffcf6b', luce: true })
        }
      }
      let nz = 0
      for (const z of S.zone) { if (z.fuoco) continue; if (nz >= 12) break; q.identity(); triboli.setMatrixAt(nz++, m.compose(a.set(X(z.x), alto(z.x, z.y) + 0.02 - Math.max(0, 0.4 - z.t) * 0.3, Z(z.y)), q, s.set(z.r, 1, z.r))) }
      frecce.count = nf; pietre.count = np; triboli.count = nz; raggi.count = nr
      for (const im of [frecce, pietre, triboli, raggi]) { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true }
      if (raggi.instanceColor) raggi.instanceColor.needsUpdate = true
      for (const w of anelli) { if (w.t >= w.dura) { w.o.visible = false; continue } w.t += dt; const k = Math.min(1, w.t / w.dura), g = w.r * (1 - (1 - k) ** 2.4); w.o.visible = true; w.o.scale.set(g, 1, g); w.o.material.opacity = (1 - k) * 0.6 }
      if (cerchio.visible) orlo.material.opacity = 0.7 + Math.sin(t * 4) * 0.2
    },
  }
}
