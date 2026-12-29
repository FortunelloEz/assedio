// Ogni torre ha una sagoma sua, e ogni miglioria la cambia: più alta al secondo livello, un'altra torre al terzo.
// Restituisce `fisso` e, se si muove, `mobile` col suo perno.
import { C } from '../../arte/colori'
import { forma } from '../forma'
import { campo } from './regno'

const zoccolo = (f, liv) => { f.cil(0.43, 0.47, 0.1, 12, C.pietraS, { y: 0.05 }); if (liv > 1) f.anello(0.43, 0.022, C.ottone, { y: 0.1, rx: Math.PI / 2, metallo: 1 }, 24); if (liv > 3) maestro(f, 0.47, 0.06) }
// La mano del maestro: un cerchio d'oro e quattro lanterne accese.
const maestro = (f, r, y) => { f.anello(r, 0.03, C.oro, { y, rx: Math.PI / 2, metallo: 1 }, 24); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; f.cil(0.03, 0.04, 0.14, 6, C.ottone, { x: Math.sin(a) * r, z: Math.cos(a) * r, y: y + 0.07, metallo: 1 }); f.sfera(0.045, C.fuocoC, { x: Math.sin(a) * r, z: Math.cos(a) * r, y: y + 0.18, luce: 2 }, 0) } }
const stendardo = (f, x, y, z, c = C.rovere, s = 1) => { f.cil(0.012, 0.012, 0.42 * s, 5, C.legnoS, { x, y: y + 0.2 * s, z }); f.sagoma([[0, 0], [0.22, 0.02], [0.17, 0.075], [0.22, 0.14], [0, 0.15]], 0.012, c, { x: x + 0.01, y: y + 0.25 * s, z, s }); f.sfera(0.022, C.oro, { x, y: y + 0.42 * s, z, metallo: 1 }, 0) }
const arciere = (f, x, z, ry, c = C.rovere, y = 0) => f.gruppo({ x, y, z, ry }, g => {
  g.tronco(0.11, 0.17, 0.09, 0.75, c, { y: 0.09 }); g.sfera(0.05, C.pelle, { y: 0.215 }); g.cono(0.068, 0.11, 7, C.rovereS, { y: 0.25, rx: -0.2 })
  g.anello(0.085, 0.01, C.legnoS, { x: 0.02, y: 0.14, z: 0.1, ry: Math.PI / 2 }, 10)
})

function insegna(liv, colore, segno, ramo) {
  const f = forma(), h = 0.72 + liv * 0.1
  f.cil(0.07, 0.1, 0.07, 7, C.pietraS, { y: 0.03 }); f.cil(0.016, 0.02, h, 6, C.legnoS, { y: h / 2 })
  f.sagoma([[0, 0], [0.27, 0], [0.27, 0.3], [0.135, 0.23], [0, 0.3]].map(([x, y]) => [x, 0.3 - y]), 0.014, colore, { x: 0.01, y: h - 0.32 }); segno(f, h - 0.15)
  f.sfera(liv > 1 ? 0.04 : 0.028, C.oro, { y: h + 0.02, metallo: 1 }, 0)
  if (ramo) f.sagoma([[0, 0], [0.34, 0.03], [0, 0.07]], 0.012, C.oro, { x: 0.01, y: h - 0.02 })
  return { fisso: f.geo(), alto: h }
}
const corona = (f, y) => { f.box(0.15, 0.04, 0.02, C.oro, { x: 0.13, y: y - 0.03, z: 0.02, metallo: 1 }); for (const o of [-0.055, 0, 0.055]) f.cono(0.025, 0.09, 4, C.oro, { x: 0.13 + o, y: y + 0.03, z: 0.02, metallo: 1 }) }
const MODELLI = {
  arcieri(liv, ramo) {
    const f = forma(), m = forma(), falco = ramo === 'a', pece = ramo === 'b', h = falco ? 1.35 : liv === 1 ? 0.72 : 0.95
    zoccolo(f, liv)
    if (liv === 1) {
      for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.box(0.07, h, 0.07, C.legnoS, { x: x * 0.21, z: z * 0.21, y: h / 2 + 0.08 })
      f.box(0.36, 0.26, 0.36, C.legno, { y: 0.24 }); f.box(0.42, 0.035, 0.05, C.legnoC, { y: 0.5, z: 0.21, rz: 0.5 }); f.box(0.42, 0.035, 0.05, C.legnoC, { y: 0.5, z: -0.21, rz: -0.5 })
    } else {
      f.cil(0.25, 0.33, h * 0.62, 9, C.pietra, { y: h * 0.31 + 0.08 }); f.cil(0.265, 0.265, 0.04, 9, C.pietraS, { y: h * 0.36 }); f.box(0.09, 0.17, 0.05, C.legnoS, { y: 0.2, z: 0.3 })
      f.cil(0.24, 0.24, h * 0.4, 8, C.legno, { y: h * 0.78 + 0.08 })
      for (let i = 0; i < 4; i++) f.box(0.045, 0.1, 0.03, C.fuocoC, { x: Math.sin(i * 1.57 + 0.78) * 0.24, z: Math.cos(i * 1.57 + 0.78) * 0.24, y: h * 0.8, ry: i * 1.57 + 0.78, luce: 0.9 })
    }
    const p = h + 0.1
    f.cil(0.34, 0.27, 0.07, 9, C.legnoC, { y: p }); f.merli(0.31, 9, 0.11, falco ? C.pietraC : C.legnoS, { y: p + 0.08, w: 0.12, d: 0.035 })
    if (falco) {
      f.cil(0.02, 0.02, 0.5, 5, C.legnoS, { y: p + 0.25 }); f.cono(0.34, 0.3, 9, C.tettoV, { y: p + 0.6 }); f.sfera(0.035, C.oro, { y: p + 0.78, metallo: 1 })
      // Un falco d'ottone ad ali aperte: è l'insegna del ramo.
      f.gruppo({ y: p + 0.86 }, g => { g.sagoma([[0, 0], [0.26, 0.12], [0.2, 0.02], [0.1, -0.03], [0, -0.07], [-0.1, -0.03], [-0.2, 0.02], [-0.26, 0.12]], 0.035, C.ottone, { metallo: 1 }); g.sfera(0.035, C.ottone, { y: 0.03, z: 0.03, metallo: 1 }) })
      arciere(m, 0, 0, Math.PI / 2, C.rovere, 0)
      m.box(0.36, 0.022, 0.03, C.ferroS, { x: 0.12, y: 0.15, metallo: 1 })
    } else {
      if (pece) {
        for (const a of [0.8, 2.9, 5]) { f.cil(0.07, 0.045, 0.09, 7, C.ferroS, { x: Math.sin(a) * 0.3, z: Math.cos(a) * 0.3, y: p + 0.17, metallo: 0.7 }); f.cono(0.05, 0.13, 6, C.fuoco, { x: Math.sin(a) * 0.3, z: Math.cos(a) * 0.3, y: p + 0.27, luce: 2.2 }) }
        f.cil(0.1, 0.12, 0.16, 8, '#1b1714', { y: 0.18, x: 0.3, z: 0.18 }); f.cil(0.085, 0.085, 0.01, 8, C.fuoco, { y: 0.265, x: 0.3, z: 0.18, luce: 1.4 })
        stendardo(f, -0.26, p, -0.14, C.cremisi)
      } else stendardo(f, -0.24, p, -0.16)
      arciere(m, 0.09, 0.09, Math.PI / 2); arciere(m, 0.02, -0.11, Math.PI / 2, liv > 1 ? C.rovereS : C.cuoio)
    }
    return { fisso: f.geo(), mobile: m.geo(0), perno: [0, p + 0.035, 0], gira: true, alto: p }
  },
  // Le squadre non hanno una casa: hanno uno stendardo piantato a bordo strada, uno per mestiere.
  fanti: (liv, ramo) => insegna(liv, C.rovere, (f, y) => { f.box(0.03, 0.17, 0.02, C.ferro, { x: 0.13, y, z: 0.02, rz: 0.6, metallo: 1 }); f.box(0.03, 0.17, 0.02, C.ferro, { x: 0.13, y, z: 0.02, rz: -0.6, metallo: 1 }) }, ramo),
  scudati: (liv, ramo) => insegna(liv, C.ferroS, (f, y) => { f.cil(0.075, 0.075, 0.025, 12, C.ottone, { x: 0.13, y, z: 0.015, rx: Math.PI / 2, metallo: 1 }) }, ramo),
  tiratori: (liv, ramo) => insegna(liv, C.panna, (f, y) => { f.anello(0.065, 0.013, C.legnoS, { x: 0.13, y, z: 0.02 }, 12); f.box(0.17, 0.014, 0.014, C.legnoS, { x: 0.13, y, z: 0.03 }) }, ramo),
  spedalieri: (liv, ramo) => insegna(liv, '#e9e2d2', (f, y) => { f.cil(0.06, 0.035, 0.07, 9, C.ottone, { x: 0.13, y, z: 0.02, metallo: 1 }); f.sfera(0.035, '#4fbf78', { x: 0.13, y: y + 0.055, z: 0.02, luce: 0.8 }, 0) }, ramo),
  reali: (liv, ramo) => insegna(liv, C.rovere, corona, ramo),
  scorta: liv => insegna(liv, C.rovere, corona),
  reclute: liv => insegna(liv, C.paglia, (f, y) => f.box(0.03, 0.18, 0.02, C.legnoS, { x: 0.13, y, z: 0.02 })),
  masnada: liv => insegna(liv, '#5b4a33', (f, y) => f.box(0.17, 0.035, 0.02, C.ferro, { x: 0.13, y, z: 0.02, rz: 0.5, metallo: 1 })),
  convertiti: liv => insegna(liv, '#a9b5a4', (f, y) => f.anello(0.06, 0.013, C.panna, { x: 0.13, y, z: 0.02 }, 12)),
  campo: liv => campo(liv, zoccolo),
  mangano(liv, ramo) {
    const f = forma(), m = forma(), b = forma(), catena = ramo === 'a', punte = ramo === 'b', s = liv === 1 ? 0.9 : 1.06
    f.cil(0.42, 0.46, 0.2, 10, liv === 1 ? C.pietraS : C.pietra, { y: 0.1 }); f.cil(0.4, 0.4, 0.035, 10, C.legnoC, { y: 0.215 })
    if (liv > 1) { f.anello(0.43, 0.022, C.ottone, { y: 0.17, rx: Math.PI / 2, metallo: 1 }, 24); f.merli(0.4, 7, 0.1, C.pietraC, { y: 0.27, w: 0.12 }) }
    if (liv > 3) maestro(f, 0.47, 0.08)
    for (const z of [-0.13, 0.13]) { m.box(0.6 * s, 0.07, 0.06, C.legnoS, { z, y: 0.07 }); m.box(0.06, 0.36 * s, 0.05, C.legno, { x: 0.04, z, y: 0.22 * s, rz: 0.22 }); m.box(0.06, 0.32 * s, 0.05, C.legno, { x: 0.16, z, y: 0.2 * s, rz: -0.5 }); m.cil(0.1, 0.1, 0.045, 10, C.legnoS, { x: -0.2, z: z * 1.5, y: 0.08, rx: Math.PI / 2 }); m.cil(0.1, 0.1, 0.045, 10, C.legnoS, { x: 0.22, z: z * 1.5, y: 0.08, rx: Math.PI / 2 }) }
    m.cil(0.035, 0.035, 0.36, 7, C.ferro, { x: 0.08, y: 0.36 * s, rx: Math.PI / 2, metallo: 1 }); m.box(0.05, 0.05, 0.3, C.legnoC, { x: -0.22, y: 0.13 })
    if (liv > 1) for (const z of [-0.17, 0.17]) m.cil(0.05, 0.05, 0.03, 8, C.ottone, { x: 0.08, y: 0.36 * s, z, rx: Math.PI / 2, metallo: 1 })
    // Il braccio: riposa all'indietro, scatta in avanti.
    b.box(0.6 * s, 0.05, 0.055, C.legnoC, { x: -0.2 * s, y: 0 }); b.box(0.16, 0.15, 0.17, catena ? C.ferroS : C.pietraS, { x: 0.13, y: -0.03, metallo: catena ? 0.6 : 0 })
    b.cil(0.1, 0.06, 0.06, 8, C.legnoS, { x: -0.48 * s, y: 0.03 })
    if (catena) { b.sfera(0.1, C.ferroS, { x: -0.48 * s, y: 0.11, metallo: 0.9 }); for (let i = 0; i < 4; i++) b.anello(0.032, 0.01, C.ferro, { x: -0.38 * s + i * 0.07, y: 0.055, ry: i % 2 ? 0 : 1.57, metallo: 1 }, 8) } else if (punte) { b.sfera(0.08, C.ferro, { x: -0.48 * s, y: 0.1, metallo: 1 }, 0); for (let i = 0; i < 6; i++) b.cono(0.022, 0.1, 4, C.ferro, { x: -0.48 * s + Math.sin(i) * 0.08, y: 0.1 + Math.cos(i * 1.7) * 0.07, z: Math.cos(i) * 0.08, rx: i, rz: i * 2, metallo: 1 }) } else b.sfera(0.085, C.pietraC, { x: -0.48 * s, y: 0.1 }, 0)
    if (punte) for (let i = 0; i < 5; i++) { const a = i * 1.25 + 0.4; f.cono(0.03, 0.17, 4, C.ferro, { x: Math.sin(a) * 0.45, z: Math.cos(a) * 0.45, y: 0.16, rx: Math.cos(a) * 1.1, rz: -Math.sin(a) * 1.1, metallo: 1 }) }
    if (catena) for (let i = 0; i < 9; i++) f.anello(0.042, 0.013, C.ferro, { x: Math.sin(i * 0.7) * 0.46, z: Math.cos(i * 0.7) * 0.46, y: 0.12, ry: i * 0.7 + (i % 2 ? 0 : 1.57), metallo: 1 }, 8)
    return { fisso: f.geo(), mobile: m.geo(0.2, 0.3), braccio: b.geo(0), perno: [0, 0.23, 0], pernoB: [0.08, 0.36 * s, 0], gira: true, alto: 0.7 }
  },
  brina(liv, ramo) {
    const f = forma(), m = forma(), lastra = ramo === 'a', morsa = ramo === 'b', h = liv === 1 ? 0.6 : 0.8
    zoccolo(f, liv)
    f.cil(0.3, 0.38, 0.12, 6, C.pietra, { y: 0.16 })
    f.tronco(0.26, h, 0.26, 0.55, '#8fa3b5', { y: h / 2 + 0.2, ry: 0.78 })
    for (let i = 0; i < 4; i++) f.box(0.035, h * 0.5, 0.01, C.ghiaccio, { x: Math.sin(i * 1.57 + 0.78) * 0.115, z: Math.cos(i * 1.57 + 0.78) * 0.115, y: h * 0.5 + 0.2, ry: i * 1.57 + 0.78, luce: 1.1 })
    const quanti = liv === 1 ? 4 : 7
    for (let i = 0; i < quanti; i++) { const a = (i / quanti) * 6.28 + 0.3, q = 0.16 + (i % 3) * 0.07; f.cono(0.055, q * 1.7, 5, i % 2 ? C.ghiaccio : C.ghiaccioS, { x: Math.sin(a) * 0.32, z: Math.cos(a) * 0.32, y: 0.14 + q * 0.6, rx: Math.cos(a) * 0.35, rz: -Math.sin(a) * 0.35, luce: 0.25 }) }
    const p = h + 0.42
    const gemma = (x, y, z, q, c = C.ghiaccio) => { m.cono(q, q * 1.9, 6, c, { x, y: y + q * 0.95, z, luce: 0.75, metallo: 0.2 }); m.cono(q, q * 1.3, 6, C.ghiaccioS, { x, y: y - q * 0.65, z, rx: Math.PI, luce: 0.55, metallo: 0.2 }) }
    gemma(0, 0, 0, liv === 1 ? 0.1 : 0.14)
    if (lastra) for (let i = 0; i < 6; i++) m.box(0.26, 0.025, 0.13, C.brina, { x: Math.sin(i * 1.047) * 0.33, z: Math.cos(i * 1.047) * 0.33, ry: i * 1.047 + 1.57, y: -0.08, luce: 0.4 })
    if (morsa) {
      m.anello(0.26, 0.022, C.ferro, { rx: 1.2, metallo: 1 }, 20); m.anello(0.32, 0.018, C.ghiaccioS, { rx: 1.9, ry: 0.4, luce: 0.7 }, 20)
      for (let i = 0; i < 4; i++) { const a = i * 1.57; f.box(0.05, 0.36, 0.06, C.ferroS, { x: Math.sin(a) * 0.27, z: Math.cos(a) * 0.27, y: h * 0.75, ry: a, rx: 0.35, metallo: 0.8 }) }
    }
    if (liv === 2) for (let i = 0; i < 3; i++) gemma(Math.sin(i * 2.1) * 0.26, -0.1, Math.cos(i * 2.1) * 0.26, 0.05)
    return { fisso: f.geo(), mobile: m.geo(0), perno: [0, p, 0], ruota: 0.5, galleggia: true, alto: p + 0.2 }
  },
  specchio(liv, ramo) {
    const f = forma(), m = forma(), tre = ramo === 'a', occhio = ramo === 'b', h = liv === 1 ? 0.5 : occhio ? 0.85 : 0.68
    zoccolo(f, liv)
    f.cil(0.2, 0.32, h, 8, C.pietraC, { y: h / 2 + 0.08 }); f.cil(0.25, 0.2, 0.08, 8, C.ottone, { y: h + 0.1, metallo: 1 })
    for (let i = 0; i < 4; i++) f.box(0.05, h * 0.8, 0.07, C.pietraS, { x: Math.sin(i * 1.57) * 0.28, z: Math.cos(i * 1.57) * 0.28, y: h * 0.42, ry: i * 1.57, rx: -0.12 })
    if (liv > 1) f.anello(0.24, 0.02, C.oro, { y: h * 0.62, rx: Math.PI / 2, metallo: 1 }, 20)
    const disco = (r, o) => m.gruppo(o, g => {
      g.cil(r, r * 0.92, 0.04, 20, C.ottone, { rz: -Math.PI / 2, metallo: 1 }); g.cil(r * 0.84, r * 0.84, 0.012, 20, '#ffe9a8', { x: 0.026, rz: -Math.PI / 2, metallo: 0.6, luce: 0.55 }); g.sfera(r * 0.24, C.fuocoC, { x: 0.06, luce: 1.6 })
      for (let i = 0; i < 8; i++) g.cono(r * 0.13, r * 0.42, 4, C.oro, { y: Math.cos(i * 0.785) * r * 1.13, z: Math.sin(i * 0.785) * r * 1.13, rx: i * 0.785, metallo: 1 })
    })
    m.cil(0.05, 0.08, 0.16, 7, C.ferroS, { y: 0.06, metallo: 0.8 })
    if (tre) { disco(0.17, { y: 0.46 }); disco(0.15, { y: 0.24, z: 0.23, ry: -0.35 }); disco(0.15, { y: 0.24, z: -0.23, ry: 0.35 }); m.box(0.05, 0.05, 0.42, C.ottone, { y: 0.16, metallo: 1 }) } else disco(occhio ? 0.33 : liv === 1 ? 0.21 : 0.26, { y: occhio ? 0.42 : 0.32 })
    if (occhio) { m.anello(0.17, 0.02, C.ottone, { x: 0.3, y: 0.42, ry: Math.PI / 2, metallo: 1 }, 18); m.cil(0.155, 0.155, 0.015, 18, '#fff3c4', { x: 0.3, y: 0.42, rz: Math.PI / 2, luce: 1.1 }); for (const z of [-0.2, 0.2]) m.box(0.34, 0.025, 0.025, C.ottone, { x: 0.14, y: 0.42, z, ry: z > 0 ? 0.35 : -0.35, metallo: 1 }) }
    return { fisso: f.geo(), mobile: m.geo(0), perno: [0, h + 0.14, 0], gira: true, alto: h + (occhio ? 0.56 : 0.46), fuoco: occhio ? 0.42 : tre ? 0.46 : 0.32 }
  },
  mulino(liv) {
    const f = forma(), m = forma(), h = liv === 1 ? 0.62 : 0.78
    zoccolo(f, liv)
    f.cil(0.2, 0.31, h, 8, liv === 1 ? C.panna : C.pietraC, { y: h / 2 + 0.08 }); f.cono(0.27, 0.3, 8, liv === 1 ? C.paglia : C.tetto, { y: h + 0.23 }); f.box(0.12, 0.2, 0.04, C.legnoS, { y: 0.19, z: 0.3 }); f.box(0.08, 0.09, 0.03, C.fuocoC, { y: h * 0.68, z: 0.235, luce: 0.9 })
    for (const [x, z] of [[0.36, 0.1], [0.3, 0.27], [-0.35, 0.17]].slice(0, liv + 1)) { f.sfera(0.09, C.paglia, { x, z, y: 0.16, s: [1, 1.1, 1] }); f.cono(0.04, 0.07, 5, C.cuoio, { x, z, y: 0.27 }) }
    if (liv > 1) { f.cil(0.1, 0.1, 0.17, 9, C.legnoC, { x: -0.33, z: -0.1, y: 0.18 }); f.anello(0.1, 0.012, C.ferro, { x: -0.33, z: -0.1, y: 0.2, rx: 1.57, metallo: 1 }, 12); for (let i = 0; i < 4; i++) f.cil(0.045, 0.045, 0.018, 8, C.oro, { x: 0.3, z: 0.16, y: 0.3 + i * 0.02, metallo: 1 }) }
    m.sfera(0.045, C.legnoS, {}); for (let i = 0; i < 4; i++) m.gruppo({ rz: i * 1.5708 + 0.4 }, g => { g.box(0.03, 0.5, 0.025, C.legnoS, { y: 0.25 }); g.box(0.12, 0.36, 0.012, liv === 1 ? C.panna : C.rovere, { x: 0.075, y: 0.3 }) })
    return { fisso: f.geo(), mobile: m.geo(0), perno: [0, h + 0.1, 0.3], pale: true, alto: h + 0.45 }
  },
}
const pronti = new Map()
export function modelloTorre(tipo, liv, ramo) {
  const k = `${tipo}${liv}${ramo ?? ''}`
  if (!pronti.has(k)) pronti.set(k, MODELLI[tipo](liv, ramo))
  return pronti.get(k)
}
