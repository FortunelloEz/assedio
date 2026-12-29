// Le trappole sulla strada e la pece che brucia.
import * as THREE from 'three'
import { conPasso } from './decoro'
import { TRAPPOLE } from './modelli/regno'
import { X, Z } from './spazio'

export function creaTrappole(alto, materia, P) {
  const gruppo = new THREE.Group(), geo = Object.fromEntries(Object.entries(TRAPPOLE).map(([k, f]) => [k, f().geo(0)])), viste = new Map()
  return {
    gruppo,
    disegna(S, dt) {
      const vive = new Set()
      for (const t of S.trappole) {
        vive.add(t.id)
        let o = viste.get(t.id)
        if (!o) { o = new THREE.Mesh(conPasso(geo[t.tipo], 1), materia); o.position.set(X(t.x), alto(t.x, t.y) + 0.02, Z(t.y)); o.rotation.y = t.id; o.scale.setScalar(0.1); o.castShadow = o.receiveShadow = true; gruppo.add(o); viste.set(t.id, o) }
        o.scale.setScalar(Math.min(1, o.scale.x + dt * 3))
      }
      for (const [id, o] of viste) if (!vive.has(id)) { gruppo.remove(o); viste.delete(id) }
      for (const z of S.zone) if (z.fuoco) for (let i = 0; i < 3; i++) if (Math.random() < dt * 34) { const a = Math.random() * 6.3, q = Math.sqrt(Math.random()) * z.r, x = z.x + Math.cos(a) * q, y = z.y + Math.sin(a) * q; P.fiamma(X(x), alto(x, y) + 0.05, Z(y), 1.5) }
    },
  }
}
