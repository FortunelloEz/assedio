// Tronchi e botti che rotolano dalla catasta alla strada e finiscono la corsa dove colpiscono.
import * as THREE from 'three'
import { botte, tronco } from './modelli/leve'
import { X, Z } from './spazio'

const QUANTI = 4, CORSA = 0.5, RESTA = 1.1
export function creaRulli(leve, alto, materia, P) {
  const gruppo = new THREE.Group(), viste = new Map()
  leve.forEach((l, i) => {
    if (l.tipo !== 'tronchi' && l.tipo !== 'botti') return
    const g = l.tipo === 'botti' ? botte() : tronco(), [a, b] = [l.pos, l.punto], ry = Math.atan2(b[0] - a[0], b[1] - a[1])
    const pezzi = Array.from({ length: QUANTI }, () => { const o = new THREE.Mesh(g, materia); o.castShadow = true; o.visible = false; o.rotation.order = 'YXZ'; o.rotation.y = ry; gruppo.add(o); return o })
    viste.set(i, { l, pezzi, t: 9 })
  })
  return {
    gruppo,
    parte(i) { const v = viste.get(i); if (v) v.t = 0 },
    passo(dt) {
      for (const v of viste.values()) {
        if (v.t > CORSA + RESTA + 0.4) { for (const o of v.pezzi) o.visible = false; continue }
        const prima = v.t
        v.t += dt
        const [a, b] = [v.l.pos, v.l.punto]
        v.pezzi.forEach((o, i) => {
          const q = Math.min(1, Math.max(0, (v.t - i * 0.07) / CORSA)), k = q * (1 + i * 0.07), largo = (i - 1.5) * 0.16, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1
          const x = a[0] + dx * k + (dy / n) * largo, y = a[1] + dy * k - (dx / n) * largo
          o.visible = q > 0
          o.position.set(X(x), alto(x, y) + 0.13 + Math.abs(Math.sin(q * 9 + i)) * 0.16 * (1 - q) - Math.max(0, v.t - CORSA - RESTA) * 0.9, Z(y))
          o.rotation.x = q * 14
        })
        if (prima < CORSA && v.t >= CORSA) P.scoppio(X(b[0]), alto(...b) + 0.1, Z(b[1]), 22, { forza: 1.8, su: 1.3, r: 0.18, cresce: 0.3, colore: ['#a08e74', '#c7b796', '#7a5a3a'], a: 0.55, vita: 0.7, attrito: 2 })
      }
    },
  }
}
