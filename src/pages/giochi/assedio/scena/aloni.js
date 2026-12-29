// L'alone sotto chi è rallentato (azzurro) o appestato (viola): sulle divise la tinta da sola non si vede.
import * as THREE from 'three'

const MAX = 160
export function creaAlone(colore) {
  const im = new THREE.InstancedMesh(new THREE.CircleGeometry(0.27, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.78, depthWrite: false, toneMapped: false }), MAX)
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.renderOrder = 3; im.count = 0; im.visible = false
  const m = new THREE.Matrix4()
  let k = 0
  return {
    im,
    inizia() { k = 0 },
    /** `quanto` va da 0 a 1: l'alone si stringe mentre l'effetto passa. */
    sotto(x, y, z, quanto, grande) { if (k < MAX) { const s = (0.55 + 0.45 * quanto) * grande; im.setMatrixAt(k++, m.makeScale(s, 1, s).setPosition(x, y + 0.05, z)) } },
    finisci() { im.count = k; im.visible = k > 0; if (k) im.instanceMatrix.needsUpdate = true },
  }
}
