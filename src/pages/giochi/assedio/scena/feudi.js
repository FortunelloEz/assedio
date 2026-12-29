// I villaggi sulla mappa: tre case, uno stendardo che cambia colore col consenso, e le opere che ci costruisci.
import * as THREE from 'three'
import { fedele, ostile } from '../dati/feudi'
import { conPasso } from './decoro'
import { pezzo } from './modelli/paese'
import { OPERE, asta, stendardo } from './modelli/regno'
import { X, Z } from './spazio'

const TINTE = { fedele: '#2fbf71', incerto: '#e8b23a', ostile: '#d2293a' }, CASE = [[-0.42, -0.22, 0.4], [0.4, -0.3, -0.5], [-0.32, 0.4, 1.2]], POSTI = { pozzo: [0.1, 0.38], granaio: [0.55, 0.22], ospedale: [-0.02, -0.52] }
export function creaFeudi(M, alto, materia, P) {
  const gruppo = new THREE.Group()
  const mesh = (geo, x, y, ry = 0, m = materia) => { const o = new THREE.Mesh(conPasso(geo, 1), m); o.position.set(X(x), alto(x, y) - 0.01, Z(y)); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; gruppo.add(o); return o }
  const geo = Object.fromEntries(Object.entries(OPERE).map(([k, f]) => [k, f().geo(0.35, 0.3)]))
  const palo = asta().geo(0.2), telo = stendardo().geo(0)
  const villaggi = (M.feudi ?? []).map(({ pos: [x, y] }) => {
    CASE.forEach(([a, b, ry], i) => mesh(pezzo(i === 2 && M.id === 'lazzaretto' ? 'roccia' : 'casa'), x + a, y + b, ry))
    mesh(palo, x, y)
    const drappo = mesh(telo, x, y, 0, new THREE.MeshStandardMaterial({ color: TINTE.incerto, roughness: 0.7, side: THREE.DoubleSide }))
    return { x, y, drappo, opere: {}, colore: new THREE.Color() }
  })
  return {
    gruppo,
    disegna(S, dt, t) {
      S.feudi.forEach((f, i) => {
        const v = villaggi[i]
        if (!v) return
        v.colore.set(TINTE[fedele(f) ? 'fedele' : ostile(f) ? 'ostile' : 'incerto']); v.drappo.material.color.lerp(v.colore, Math.min(1, dt * 3))
        v.drappo.rotation.y = Math.sin(t * 1.3 + i) * 0.22
        for (const k of Object.keys(POSTI)) {
          if (f.opere[k] && !v.opere[k]) { const [a, b] = POSTI[k]; v.opere[k] = mesh(geo[k], v.x + a, v.y + b, a); v.opere[k].scale.setScalar(0.01) }
          const o = v.opere[k]
          if (o) { o.visible = !!f.opere[k]; o.scale.setScalar(o.scale.x + (1.05 - o.scale.x) * Math.min(1, dt * 5)) }
        }
        if (ostile(f) && Math.random() < dt * 5) P.fumo(X(v.x - 0.42), alto(v.x, v.y) + 0.35, Z(v.y - 0.22), 1.1)
      })
    },
  }
}
