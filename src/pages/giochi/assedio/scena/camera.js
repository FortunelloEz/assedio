// La camera di gioco è ferma e tiene dentro tutta la mappa. Nel menu gira bassa intorno al tavolo.
import * as THREE from 'three'
import { areaDi } from '../dati/mappe/area'

/** Quello che deve restare sempre in vista: i quattro angoli, e le cime in fondo. */
const punti = A => { const l = A.x1 - 4.55, su = A.y0 - 6.9; return [[-l, 0, su], [l, 0, su], [-l, 0, 7], [l, 0, 7], [0.45 - l, 0.9, su + 0.2], [l - 0.45, 0.9, su + 0.2]].map(p => new THREE.Vector3(...p)) }
export function creaCamera(M) {
  const PUNTI = punti(areaDi(M))
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 90)
  const gioco = { pos: new THREE.Vector3(0, 20, 12), meta: new THREE.Vector3() }, ora = { pos: gioco.pos.clone(), meta: new THREE.Vector3() }
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3()
  let vittoria = null
  let modo = 'gioco', t = 0, volo = 1, durata = 2.6, scossa = 0, w = 1, h = 1, mar = { sopra: 0, sotto: 0, destra: 0 }
  const partenza = { pos: new THREE.Vector3(), meta: new THREE.Vector3() }

  function inquadra() {
    const alt = Math.max(60, h - mar.sopra - mar.sotto), lar = Math.max(60, w - mar.destra), stretto = lar / alt < 0.85
    cam.aspect = lar / alt
    cam.setViewOffset(lar, alt, 0, -mar.sopra, w, h)
    const tilt = stretto ? 1.03 : 0.95, dir = new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt))
    let dist = 24, mz = 0
    for (let i = 0; i < 40; i++) {
      cam.position.set(0, 0, mz).addScaledVector(dir, dist); cam.lookAt(0, 0, mz); cam.updateMatrixWorld(); cam.updateProjectionMatrix()
      const f = Math.tan(cam.fov * Math.PI / 360)
      let x = 0, su = -9, giu = 9
      for (const p of PUNTI) { v.copy(p).applyMatrix4(cam.matrixWorldInverse); const d = -v.z; x = Math.max(x, Math.abs(v.x) / d / f / cam.aspect); su = Math.max(su, v.y / d / f); giu = Math.min(giu, v.y / d / f) }
      mz -= (su + giu) / 2 * dist * f * 0.7
      dist *= 1 + (Math.max(x, (su - giu) / 2) * 1.005 - 1) * 0.7
    }
    gioco.pos.set(0, 0, mz).addScaledVector(dir, dist); gioco.meta.set(0, 0, mz)
    gioco.dist = dist
  }
  const vetrina = () => { const q = -0.5 + Math.sin(t * 0.11) * 0.55, stretto = w / h < 0.9, r = stretto ? 15.5 : 12.5; a.set(Math.sin(q) * r, 6.2 + Math.sin(t * 0.17) * 0.7, Math.cos(q) * r); b.set(stretto ? 0 : -2.6, stretto ? -2.6 : -0.6, 0.6) }
  return {
    cam,
    get dist() { return gioco.dist ?? 24 },
    misura(W, H, m = mar) { w = W; h = H; mar = { ...mar, ...m }; inquadra(); if (volo >= 1 && modo === 'gioco') { ora.pos.copy(gioco.pos); ora.meta.copy(gioco.meta) } },
    modo(m, subito) { modo = m; if (subito) { volo = 1; if (m === 'vetrina') { vetrina(); ora.pos.copy(a); ora.meta.copy(b) } else { ora.pos.copy(gioco.pos); ora.meta.copy(gioco.meta) } return } partenza.pos.copy(ora.pos); partenza.meta.copy(ora.meta); volo = 0 },
    /** L'apertura della battaglia: si parte bassi dalla porta del castello e si sale. */
    apri(secondi = 2.6) { ora.pos.set(-3.4, 2.4, 10.5); ora.meta.set(0, 0.4, 1.5); durata = secondi; modo = 'gioco'; partenza.pos.copy(ora.pos); partenza.meta.copy(ora.meta); volo = 0 },
    celebra() { vittoria = 0 },
    scuoti(k) { scossa = Math.min(0.22, scossa + k) },
    passo(dt) {
      t += dt
      if (modo === 'vetrina') vetrina(); else { a.copy(gioco.pos); b.copy(gioco.meta) }
      if (volo < 1) { volo = Math.min(1, volo + dt / durata); const k = volo < 0.5 ? 4 * volo ** 3 : 1 - (-2 * volo + 2) ** 3 / 2; ora.pos.lerpVectors(partenza.pos, a, k); ora.meta.lerpVectors(partenza.meta, b, k) } else { ora.pos.copy(a); ora.meta.copy(b) }
      if (vittoria !== null) {
        vittoria = Math.min(1, vittoria + dt / 1.35)
        const k = vittoria * vittoria * (3 - 2 * vittoria)
        ora.pos.lerp(a.set(-3.2, 5, 12), k)
        ora.meta.lerp(b.set(0, 0.6, 5.5), k)
      }
      cam.position.copy(ora.pos)
      if (scossa > 0.001) { cam.position.x += (Math.random() - 0.5) * scossa; cam.position.y += (Math.random() - 0.5) * scossa; scossa *= Math.exp(-dt * 7) }
      cam.lookAt(ora.meta); cam.updateMatrixWorld()
      cam.updateProjectionMatrix()
    },
  }
}
