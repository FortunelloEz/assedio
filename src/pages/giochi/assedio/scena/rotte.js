// Le frecce seguono le strade in ingresso. I punti mostrano la portata anche sulle altre strade.
import * as THREE from 'three'
import { dove, verso } from '../motore/strade'
import { X, Z } from './spazio'

const MAX = 240, PASSO = 1.65
export function creaRotte(strade, alto, ridotto) {
  const gruppo = new THREE.Group()
  const forma = new THREE.Shape()
  forma.moveTo(-0.15, 0.14)
  forma.lineTo(0, -0.02)
  forma.lineTo(0.15, 0.14)
  forma.lineTo(0.15, 0)
  forma.lineTo(0, -0.17)
  forma.lineTo(-0.15, 0)
  forma.closePath()
  const coperta = new THREE.InstancedMesh(new THREE.CircleGeometry(0.095, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#11734b', toneMapped: false }), MAX)
  coperta.visible = false
  coperta.count = 0
  coperta.frustumCulled = false
  const im = new THREE.InstancedMesh(new THREE.ShapeGeometry(forma).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, toneMapped: false }), MAX)
  gruppo.add(im, coperta)
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color('#fff')); im.frustumCulled = false; im.renderOrder = 5; im.count = 0; im.visible = false
  const m = new THREE.Matrix4(), c = new THREE.Color()
  let vie = [], t = 0, zonaAttiva = null
  return {
    punti: gruppo,
    copri(zona) {
      zonaAttiva = zona
      let k = 0
      if (zona) {
        const { centro: [x, y], r, minimo } = zona
        for (const [nome, s] of Object.entries(strade)) {
          if (nome.endsWith('^')) continue
          for (let d = 0; d < s.lung && k < MAX; d += 0.22) {
            const p = dove(s, d), dist = Math.hypot(p.x - x, p.y - y)
            if (dist >= minimo && dist <= r) coperta.setMatrixAt(k++, m.makeTranslation(X(p.x), alto(p.x, p.y) + 0.09, Z(p.y)))
          }
        }
      }
      coperta.visible = k > 0
      coperta.count = k
      coperta.instanceMatrix.needsUpdate = true
    },
    mostra(lista) { vie = lista },
    passo(dt) {
      if (!ridotto) t += dt
      let k = 0
      for (const via of vie) {
        const s = strade[via], vola = via.endsWith('^')
        if (!s) continue
        for (let d = (t * 0.6) % PASSO; d < s.lung && k < MAX; d += PASSO) {
          const p = dove(s, d), dir = verso(s, d)
          if (!vola && zonaAttiva && Math.hypot(p.x - zonaAttiva.centro[0], p.y - zonaAttiva.centro[1]) <= zonaAttiva.r) continue
          im.setMatrixAt(k, m.makeRotationY(Math.atan2(dir.x, dir.y)).setPosition(X(p.x), alto(p.x, p.y) + (vola ? 0.85 : 0.08), Z(p.y)))
          im.setColorAt(k++, c.set(vola ? '#e43130' : '#894523'))
        }
      }
      im.count = k; im.visible = k > 0
      if (k) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true }
    },
  }
}
