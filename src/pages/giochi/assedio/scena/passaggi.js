// Chi attraversa la mappa senza fermarsi: i cavalieri della carica e l'ombra che passa sulla valle.
import * as THREE from 'three'
import { dove, verso } from '../motore/strade'
import { miniatura } from './modelli/miniature'
import { X, Z } from './spazio'

const FILA = [[0, 0], [0.42, 0.24], [0.42, -0.24], [0.88, 0.12], [0.94, -0.3]]
export function creaPassaggi(alto, materia, P) {
  const gruppo = new THREE.Group(), cavalli = FILA.map(() => { const o = new THREE.Mesh(miniatura('cavaliere'), materia); o.castShadow = true; o.visible = false; o.scale.setScalar(1.25); gruppo.add(o); return o })
  const ombra = new THREE.Mesh(miniatura('viverna'), new THREE.MeshBasicMaterial({ color: '#05070c', transparent: true, opacity: 0, depthWrite: false, fog: false }))
  ombra.scale.set(3.6, 0.01, 3.6); ombra.renderOrder = 6; ombra.visible = false; ombra.frustumCulled = false; gruppo.add(ombra)
  let volo = 0, d = null
  return {
    gruppo,
    vola() { volo = 4.6 },
    disegna(S, dt, t) {
      const c = S.carica, s = c && S.strade[c.strada]
      // Il motore va a scatti di un trentesimo: qui il galoppo si rincorre, così non trema.
      d = c ? (d === null || Math.abs(d - c.d) > 1 ? c.d : d + (c.d - d) * (1 - Math.exp(-dt * 30))) : null
      cavalli.forEach((o, i) => {
        const q = c && d + FILA[i][0]
        o.visible = !!c && q < s.lung
        if (!o.visible) return
        const p = dove(s, q), v = verso(s, q), x = p.x - v.y * FILA[i][1], y = p.y + v.x * FILA[i][1], salto = Math.abs(Math.sin(t * 11 + i * 1.7))
        o.position.set(X(x), alto(x, y) + salto * 0.09, Z(y)); o.rotation.set(Math.sin(t * 11 + i * 1.7) * 0.14, Math.atan2(-v.x, -v.y), 0, 'YXZ')
        if (Math.random() < dt * 26) P.fumo(o.position.x, o.position.y, o.position.z, 0.7, '#c9b594', 0.4)
      })
      if (volo > 0) {
        volo -= dt
        const k = 1 - volo / 4.6
        ombra.visible = volo > 0; ombra.position.set(-3 + k * 6, 0.62, -10 + k * 20); ombra.rotation.y = 0.29; ombra.material.opacity = 0.5 * Math.min(1, Math.sin(k * Math.PI) * 3)
      }
    },
  }
}
