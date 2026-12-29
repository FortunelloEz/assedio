// Modelli procedurali scolpiti per gli edifici del villaggio, la Porta e le torri del campo.
import { C } from '../../arte/colori'
import { forma } from '../../scena/forma'

const cache = new Map()

function costruisciModello(tipo, coloreCasata = C.rovere) {
  const f = forma()

  if (tipo === 'cantiere') {
    f.box(0.95, 0.06, 0.95, '#8c7250', { y: 0.03 })
    for (const [x, z] of [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]]) {
      f.box(0.06, 0.45, 0.06, C.legnoS, { x, z, y: 0.24 })
    }
    f.box(0.76, 0.05, 0.05, C.legnoC, { y: 0.38, z: -0.36 })
    f.box(0.76, 0.05, 0.05, C.legnoC, { y: 0.28, z: 0.36 })
    f.box(0.28, 0.14, 0.2, C.legno, { x: -0.14, y: 0.1, z: 0.06 })
    f.box(0.2, 0.18, 0.18, C.pietra, { x: 0.18, y: 0.12, z: -0.05 })
    return { fisso: f.geo(0.3, 0.45) }
  }

  if (tipo === 'campo') {
    f.box(1.06, 0.05, 0.94, '#6d502e', { y: 0.025 })
    for (let i = -2; i <= 2; i++) {
      f.box(0.94, 0.1, 0.12, i % 2 ? '#e2bd56' : '#c99f3c', { y: 0.09, z: i * 0.165 })
    }
    // Piccola recinzione sul retro
    for (let x = -0.45; x <= 0.46; x += 0.3) f.box(0.04, 0.18, 0.04, C.legnoS, { x, y: 0.11, z: -0.44 })
    f.box(0.96, 0.035, 0.035, C.legnoC, { y: 0.16, z: -0.44 })
    return { fisso: f.geo(0.25, 0.25) }
  }

  if (tipo === 'mulino') {
    f.cil(0.28, 0.36, 0.72, 9, C.panna, { y: 0.36 })
    f.cil(0.3, 0.31, 0.1, 9, C.pietra, { y: 0.05 })
    f.cono(0.35, 0.34, 9, C.tetto, { y: 0.87 })
    f.box(0.12, 0.22, 0.04, C.legnoS, { y: 0.14, z: 0.32 })
    const p = forma()
    p.cil(0.04, 0.04, 0.12, 6, C.legnoS, { rx: Math.PI / 2 })
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      p.gruppo({ rz: a }, (g) => {
        g.box(0.05, 0.68, 0.03, C.legnoS, { y: 0.34, z: 0.05 })
        g.box(0.16, 0.48, 0.015, '#f2e6cb', { x: 0.07, y: 0.4, z: 0.055 })
      })
    }
    return { fisso: f.geo(0.35, 0.6), pale: p.geo(0.1, 0.2), palePos: [0, 0.56, 0.32] }
  }

  if (tipo === 'taglialegna') {
    f.box(0.56, 0.3, 0.46, C.legno, { x: -0.1, y: 0.15, z: -0.05 })
    f.falde(0.68, 0.26, 0.56, '#6e4726', { x: -0.1, y: 0.3, z: -0.05 })
    f.box(0.1, 0.16, 0.03, C.legnoS, { x: -0.1, y: 0.08, z: 0.19 })
    for (let i = 0; i < 3; i++) {
      f.cil(0.055, 0.055, 0.36, 7, C.legnoC, { x: 0.32, y: 0.06 + (i === 2 ? 0.08 : 0), z: -0.1 + (i % 2) * 0.12, rz: Math.PI / 2 })
    }
    f.cil(0.08, 0.09, 0.16, 7, C.legnoS, { x: 0.3, y: 0.08, z: 0.25 })
    return { fisso: f.geo(0.35, 0.4) }
  }

  if (tipo === 'casa') {
    f.box(0.62, 0.34, 0.46, C.panna, { y: 0.17 })
    for (const x of [-0.28, 0, 0.28]) f.box(0.035, 0.34, 0.48, C.legnoS, { x, y: 0.17 })
    f.falde(0.72, 0.3, 0.56, C.paglia, { y: 0.34 })
    f.box(0.11, 0.18, 0.03, C.legnoS, { y: 0.09, z: 0.24 })
    f.box(0.09, 0.09, 0.02, C.fuocoC, { x: 0.17, y: 0.2, z: 0.235, luce: 1.0 })
    return { fisso: f.geo(0.35, 0.45) }
  }

  if (tipo === 'cava') {
    f.box(0.86, 0.14, 0.72, '#8b8378', { y: 0.07 })
    f.sfera(0.24, C.pietra, { x: -0.22, y: 0.22, z: -0.12, s: [1.1, 0.85, 1] }, 0)
    f.sfera(0.19, C.pietraC, { x: 0.2, y: 0.18, z: -0.1, s: [1.1, 0.75, 0.9] }, 0)
    f.box(0.26, 0.16, 0.22, C.pietraS, { x: 0.12, y: 0.14, z: 0.2 })
    f.box(0.06, 0.42, 0.06, C.legnoS, { x: -0.32, y: 0.28, z: 0.22 })
    f.box(0.32, 0.04, 0.05, C.legnoC, { x: -0.2, y: 0.46, z: 0.22 })
    return { fisso: f.geo(0.35, 0.4) }
  }

  if (tipo === 'miniera') {
    f.sfera(0.42, '#5c5955', { y: 0.22, z: -0.12, s: [1.2, 0.9, 0.85] }, 0)
    f.box(0.34, 0.28, 0.14, '#1b1714', { y: 0.14, z: 0.16 })
    f.box(0.06, 0.34, 0.08, C.legnoS, { x: -0.19, y: 0.17, z: 0.2 })
    f.box(0.06, 0.34, 0.08, C.legnoS, { x: 0.19, y: 0.17, z: 0.2 })
    f.box(0.46, 0.06, 0.1, C.legnoS, { y: 0.33, z: 0.2 })
    f.box(0.22, 0.1, 0.16, '#8b3e28', { x: 0.34, y: 0.08, z: 0.28 })
    f.sfera(0.07, '#c76b48', { x: -0.26, y: 0.09, z: 0.3, metallo: 0.7 }, 0)
    return { fisso: f.geo(0.35, 0.45) }
  }

  if (tipo === 'fucina') {
    f.box(0.68, 0.36, 0.5, C.pietraS, { y: 0.18 })
    f.falde(0.76, 0.26, 0.58, '#4a3d38', { y: 0.36 })
    f.box(0.18, 0.62, 0.18, '#5a524c', { x: -0.24, y: 0.42, z: -0.18 })
    f.box(0.22, 0.14, 0.06, C.fuoco, { x: 0.06, y: 0.12, z: 0.255, luce: 2.2 })
    f.box(0.2, 0.12, 0.12, C.ferroS, { x: 0.28, y: 0.1, z: 0.32, metallo: 0.9 })
    return { fisso: f.geo(0.35, 0.55) }
  }

  if (tipo === 'caserma') {
    f.box(0.78, 0.4, 0.56, C.pietra, { y: 0.2 })
    f.box(0.84, 0.07, 0.62, C.pietraC, { y: 0.42 })
    f.falde(0.76, 0.26, 0.52, coloreCasata, { y: 0.46 })
    f.box(0.18, 0.24, 0.04, C.legnoS, { y: 0.12, z: 0.285 })
    f.cil(0.015, 0.015, 0.72, 5, C.legnoS, { x: 0.36, y: 0.4, z: 0.26 })
    f.sagoma([[0, 0], [0.22, 0.03], [0.16, 0.1], [0, 0.15]], 0.015, coloreCasata, { x: 0.36, y: 0.58, z: 0.26 })
    return { fisso: f.geo(0.35, 0.55) }
  }

  if (tipo === 'mercato') {
    f.box(0.92, 0.06, 0.72, '#a89678', { y: 0.03 })
    for (const [x, c] of [[-0.22, '#c4472f'], [0.22, '#d89b2d']]) {
      f.box(0.34, 0.16, 0.24, C.legno, { x, y: 0.12 })
      for (const sx of [-0.15, 0.15]) f.box(0.03, 0.42, 0.03, C.legnoS, { x: x + sx, y: 0.24, z: -0.1 })
      f.box(0.38, 0.03, 0.3, c, { x, y: 0.44, rx: 0.22 })
    }
    return { fisso: f.geo(0.3, 0.4) }
  }

  if (tipo === 'covo') {
    f.cil(0.24, 0.32, 0.68, 8, '#3b333f', { y: 0.34 })
    f.cono(0.3, 0.42, 8, '#201a24', { y: 0.86 })
    f.box(0.11, 0.18, 0.04, C.legnoS, { y: 0.1, z: 0.29 })
    f.box(0.07, 0.09, 0.02, '#a46bff', { y: 0.52, z: 0.25, luce: 1.5 })
    return { fisso: f.geo(0.35, 0.6) }
  }

  if (tipo === 'mura') {
    f.box(0.94, 0.48, 0.28, C.pietra, { y: 0.24 })
    for (let i = -3; i <= 3; i += 2) f.box(0.14, 0.14, 0.3, C.pietraC, { x: i * 0.13, y: 0.55 })
    return { fisso: f.geo(0.35, 0.48) }
  }

  if (tipo === 'arcieri') {
    f.box(0.56, 0.72, 0.56, C.legno, { y: 0.36 })
    f.box(0.68, 0.1, 0.68, C.legnoC, { y: 0.76 })
    f.merli(0.32, 8, 0.14, C.legnoS, { y: 0.86, w: 0.14, d: 0.06 })
    f.cono(0.38, 0.28, 4, coloreCasata, { y: 1.05, ry: Math.PI / 4 })
    return { fisso: f.geo(0.35, 0.75) }
  }

  if (tipo === 'trabucco') {
    f.cil(0.38, 0.44, 0.14, 10, C.pietraS, { y: 0.07 })
    f.box(0.64, 0.1, 0.46, C.legno, { y: 0.18 })
    for (const x of [-0.2, 0.2]) f.box(0.08, 0.58, 0.08, C.legnoS, { x, y: 0.48 })
    f.box(0.09, 0.1, 0.9, C.legnoC, { y: 0.68, rx: -0.45 })
    f.sfera(0.14, C.pietraC, { y: 0.5, z: -0.34 }, 0)
    return { fisso: f.geo(0.35, 0.55) }
  }

  if (tipo === 'brina') {
    f.cil(0.36, 0.42, 0.14, 8, C.pietraS, { y: 0.07 })
    f.cono(0.24, 1.05, 6, C.ghiaccioS, { y: 0.64, luce: 0.45 })
    f.cono(0.15, 0.45, 6, C.brina, { y: 1.24, luce: 0.85 })
    return { fisso: f.geo(0.3, 0.8) }
  }

  if (tipo === 'specchio') {
    f.cil(0.32, 0.4, 0.62, 10, C.pietraC, { y: 0.31 })
    f.cil(0.38, 0.32, 0.12, 10, C.ottone, { y: 0.66, metallo: 0.85 })
    f.sfera(0.2, '#ffd86b', { y: 0.98, luce: 2.0, metallo: 0.7 }, 1)
    f.anello(0.28, 0.03, C.ottone, { y: 0.98, metallo: 0.9 }, 18)
    return { fisso: f.geo(0.3, 0.8) }
  }

  // Porta del campo
  if (tipo === 'porta') {
    f.box(2.55, 0.72, 0.42, C.pietra, { x: -2.05, y: 0.36 })
    f.box(2.55, 0.72, 0.42, C.pietra, { x: 2.05, y: 0.36 })
    for (const sx of [-1, 1]) {
      f.cil(0.36, 0.42, 1.15, 10, C.pietraS, { x: sx * 0.95, y: 0.58 })
      f.cono(0.42, 0.42, 10, coloreCasata, { x: sx * 0.95, y: 1.32 })
    }
    f.box(1.5, 0.86, 0.48, C.pietraC, { y: 0.43 })
    f.box(0.86, 0.56, 0.54, C.legnoS, { y: 0.28 })
    for (const x of [-0.28, -0.09, 0.09, 0.28]) f.box(0.04, 0.56, 0.58, C.ferro, { x, y: 0.28, metallo: 0.9 })
    return { fisso: f.geo(0.35, 0.85) }
  }

  // Castello principale
  f.box(2.6, 0.62, 0.34, C.pietra, { z: -0.62, y: 0.31 })
  for (let i = -5; i <= 5; i++) f.box(0.16, 0.16, 0.38, C.pietraC, { x: i * 0.23, z: -0.62, y: 0.68 })
  for (const sx of [-1.22, 1.22]) {
    f.cil(0.34, 0.4, 1.22, 10, C.pietra, { x: sx, z: -0.58, y: 0.61 })
    f.cono(0.4, 0.52, 10, coloreCasata, { x: sx, z: -0.58, y: 1.46 })
  }
  for (const x of [-1.22, 1.22]) {
    f.cil(0.37, 0.37, 0.09, 10, C.pietraC, { x, z: -0.58, y: 1.19 })
    f.box(0.07, 0.25, 0.05, C.legnoS, { x, z: -0.22, y: 0.84 })
  }
  f.box(0.035, 0.94, 0.035, C.ottone, { x: 0.45, z: 0.22, y: 2.43 })
  f.box(0.55, 0.3, 0.035, coloreCasata, { x: 0.72, z: 0.22, y: 2.72 })
  f.box(0.1, 0.16, 0.04, '#ffdc80', { x: 0.7, z: 0.22, y: 2.72 })
  f.box(0.38, 0.46, 0.08, C.legnoS, { z: 0.74, y: 0.23 })
  f.box(1.38, 1.05, 0.92, C.pietraC, { z: 0.26, y: 0.52 })
  f.falde(1.52, 0.45, 1.06, coloreCasata, { z: 0.26, y: 1.05 })
  f.cil(0.3, 0.36, 1.72, 10, C.pietraC, { x: 0.45, z: 0.22, y: 0.86 })
  f.cono(0.36, 0.56, 10, coloreCasata, { x: 0.45, z: 0.22, y: 1.98 })
  f.box(0.56, 0.62, 0.4, C.pietraS, { z: -0.68, y: 0.31 })
  f.box(0.34, 0.42, 0.44, C.legnoS, { z: -0.7, y: 0.21 })
  for (const x of [-0.36, 0.36]) f.box(0.12, 0.22, 0.04, C.fuocoC, { x, y: 0.58, z: 0.74, luce: 1.2 })
  return { fisso: f.geo(0.35, 1.1) }
}

export function modelloVillaggio(tipo, coloreCasata = C.rovere) {
  const key = `${tipo}|${coloreCasata}`
  if (!cache.has(key)) cache.set(key, costruisciModello(tipo, coloreCasata))
  return cache.get(key)
}

export function pulisciModelli() {
  for (const m of cache.values()) {
    m.fisso?.dispose()
    m.pale?.dispose()
  }
  cache.clear()
}
