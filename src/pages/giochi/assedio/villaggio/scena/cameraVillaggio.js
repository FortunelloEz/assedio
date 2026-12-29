// Camera libera verticale per la tavola Campo -> Porta -> Villaggio -> Castello.
import * as THREE from 'three'

const LIMITI = {
  zMin: -9.5,
  zMax: 11.2,
  xMin: -2.6,
  xMax: 2.6,
  distMin: 11.0,
  distMax: 30,
}

const PRESET = {
  campo: { x: 0, z: -6.8, dist: 21.8 },
  porta: { x: 0, z: -0.6, dist: 20.0 },
  villaggio: { x: 0, z: 6.4, dist: 25.2 },
  castello: { x: 0, z: 10.6, dist: 18.5 },
  panoramica: { x: 0, z: 0.8, dist: 28.0 },
  attacco: { x: 0, z: -5.8, dist: 22.0 },
}

export function creaCameraVillaggio(iniziale = 'villaggio') {
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 95)
  const base = PRESET[iniziale] ?? PRESET.villaggio
  const ora = { x: base.x, z: base.z, dist: base.dist }
  const meta = { x: base.x, z: base.z, dist: base.dist }
  let scossa = 0
  let marSotto = 0

  function limita() {
    meta.x = Math.max(LIMITI.xMin, Math.min(LIMITI.xMax, meta.x))
    meta.z = Math.max(LIMITI.zMin, Math.min(LIMITI.zMax, meta.z))
    meta.dist = Math.max(LIMITI.distMin, Math.min(LIMITI.distMax, meta.dist))
  }

  function applica() {
    const tilt = 0.88
    const dy = Math.sin(tilt) * ora.dist
    const dz = Math.cos(tilt) * ora.dist
    const sx = scossa > 0.002 ? (Math.random() - 0.5) * scossa : 0
    const sy = scossa > 0.002 ? (Math.random() - 0.5) * scossa : 0
    cam.position.set(ora.x + sx, dy + sy, ora.z + dz)
    cam.lookAt(ora.x, 0, ora.z - (marSotto > 0 ? 0.85 : 0))
    cam.updateMatrixWorld()
  }

  return {
    cam,
    misura(w, h, sottoPx = 0) {
      if (w < 2 || h < 2) return
      marSotto = sottoPx
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      applica()
    },
    vai(preset, subito = false) {
      const p = PRESET[preset] ?? PRESET.villaggio
      meta.x = p.x
      meta.z = p.z
      meta.dist = p.dist
      limita()
      if (subito) {
        ora.x = meta.x
        ora.z = meta.z
        ora.dist = meta.dist
        applica()
      }
    },
    centra(x3, z3, dist = null) {
      meta.x = x3
      meta.z = z3
      if (dist !== null) meta.dist = dist
      limita()
    },
    muovi(dxPx, dyPx, viewH) {
      const k = (ora.dist / Math.max(280, viewH)) * 1.15
      meta.x -= dxPx * k
      meta.z -= dyPx * k * 1.18
      limita()
    },
    zoom(fattore) {
      meta.dist *= fattore
      limita()
    },
    scuoti(k) {
      scossa = Math.min(0.24, scossa + k)
    },
    zonaAttuale() {
      if (ora.z < -2.6) return 'campo'
      return 'villaggio'
    },
    passo(dt) {
      const k = 1 - Math.exp(-dt * 8.5)
      ora.x += (meta.x - ora.x) * k
      ora.z += (meta.z - ora.z) * k
      ora.dist += (meta.dist - ora.dist) * k
      if (scossa > 0) scossa *= Math.exp(-dt * 7.5)
      applica()
    },
  }
}
