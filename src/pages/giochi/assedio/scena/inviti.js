// Un anello su ogni piazzola dove adesso si può costruire, e uno più grande su quella scelta.
import * as THREE from 'three'
import { X, Z } from './spazio'

export function creaInviti(M, quote, ridotto) {
  const gruppo = new THREE.Group(), n = M.piazzole.length, m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3()
  const materia = () => new THREE.MeshBasicMaterial({ color: '#ffd36b', transparent: true, opacity: 0, depthWrite: false })
  const tutti = new THREE.InstancedMesh(new THREE.RingGeometry(0.3, 0.36, 28).rotateX(-Math.PI / 2), materia(), n), uno = new THREE.Mesh(new THREE.RingGeometry(0.47, 0.54, 32).rotateX(-Math.PI / 2), materia())
  tutti.frustumCulled = false; tutti.renderOrder = uno.renderOrder = 4; uno.visible = false; gruppo.add(tutti, uno)
  const consigli = new THREE.Group()
  gruppo.add(consigli)
  if (M.id === 'sentiero') {
    const oro = new THREE.MeshBasicMaterial({ color: '#ffda62', toneMapped: false })
    const bruno = new THREE.MeshBasicMaterial({ color: '#563314', toneMapped: false })
    const disco = new THREE.CircleGeometry(0.39, 32).rotateX(-Math.PI / 2)
    const bordo = new THREE.RingGeometry(0.34, 0.41, 32).rotateX(-Math.PI / 2)
    const tratto = new THREE.BoxGeometry(0.44, 0.02, 0.1)
    for (const [cx, cy] of [[5.8, 4.2], [3.4, 7.8]]) {
      const distanza = ([x, y]) => Math.hypot(x - cx, y - cy)
      const i = M.piazzole.reduce((best, p, j) => distanza(p) < distanza(M.piazzole[best]) ? j : best, 0)
      const [x, y] = M.piazzole[i], g = new THREE.Group()
      const a = new THREE.Mesh(tratto, oro), b = a.clone()
      b.rotation.y = Math.PI / 2
      a.position.y = b.position.y = 0.025
      const anello = new THREE.Mesh(bordo, oro)
      anello.position.y = 0.01
      g.add(new THREE.Mesh(disco, bruno), anello, a, b)
      g.position.set(X(x), quote[i] + 0.1, Z(y))
      consigli.add(g)
    }
  }
  let prima = null
  return {
    gruppo,
    passo(dt, t, { invita, occupate, scelta, insegna }) {
      consigli.visible = insegna
      if (insegna && !ridotto) for (const g of consigli.children) g.scale.setScalar(1.05 + Math.sin(t * 4) * 0.09)
      const k = [...occupate, scelta].join()
      if (k !== prima) {
        prima = k
        M.piazzole.forEach(([x, y], i) => { const g = occupate.has(i) || scelta === i ? 0 : 1; tutti.setMatrixAt(i, m.compose(p.set(X(x), quote[i] + 0.07, Z(y)), q, s.set(g, g, g))) })
        tutti.instanceMatrix.needsUpdate = true
        uno.visible = scelta !== null
        if (uno.visible) uno.position.set(X(M.piazzole[scelta][0]), quote[scelta] + 0.08, Z(M.piazzole[scelta][1]))
      }
      const meta = invita ? 0.58 : 0.24
      tutti.material.opacity += (meta - tutti.material.opacity) * Math.min(1, dt * 8); uno.material.opacity = ridotto ? 1 : 0.85 + Math.sin(t * 6) * 0.15
    },
  }
}
