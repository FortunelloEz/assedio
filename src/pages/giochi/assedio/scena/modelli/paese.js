// Quello che rende abitata la mappa: alberi, rocce, case, tende nemiche, navi. E i tre castelli da difendere.
import { C } from '../../arte/colori'
import { forma } from '../forma'

const P = {
  pino() { const f = forma(); f.cil(0.035, 0.05, 0.18, 6, C.legnoS, { y: 0.09 }); for (let i = 0; i < 4; i++) f.cono(0.23 - i * 0.05, 0.24, 7, ['#2f4f2c', '#38602f', '#457336', '#58863f'][i], { y: 0.24 + i * 0.13, ry: i }); return f },
  quercia() { const f = forma(); f.cil(0.04, 0.06, 0.24, 6, C.legnoS, { y: 0.12 }); for (const [x, y, z, r, c] of [[0, 0.4, 0, 0.19, '#5c7a30'], [0.12, 0.33, 0.06, 0.13, '#6f8f38'], [-0.11, 0.35, -0.04, 0.14, '#7d973c'], [0.02, 0.5, -0.03, 0.12, '#94a845']]) f.sfera(r, c, { x, y, z }, 1); return f },
  autunno() { const f = forma(); f.cil(0.035, 0.055, 0.24, 6, C.legnoS, { y: 0.12 }); for (const [x, y, z, r, c] of [[0, 0.4, 0, 0.18, '#b9622a'], [0.11, 0.33, 0.05, 0.12, '#d08a33'], [-0.1, 0.36, -0.04, 0.13, '#c4742c'], [0.01, 0.5, 0, 0.1, '#dba23f']]) f.sfera(r, c, { x, y, z }, 1); return f },
  cipresso() { const f = forma(); f.cil(0.025, 0.035, 0.1, 5, C.legnoS, { y: 0.05 }); f.cono(0.085, 0.62, 7, '#3f5e35', { y: 0.38 }); f.cono(0.07, 0.4, 7, '#56783f', { y: 0.52 }); return f },
  ulivo() { const f = forma(); f.cil(0.03, 0.055, 0.2, 5, '#7a6246', { y: 0.1, rz: 0.15 }); for (const [x, y, z, r] of [[0, 0.32, 0, 0.15], [0.12, 0.28, 0.05, 0.1], [-0.12, 0.29, 0, 0.11]]) f.sfera(r, '#8c9a5c', { x, y, z, s: [1, 0.75, 1] }, 1); return f },
  nevoso() { const f = forma(); f.cil(0.035, 0.05, 0.18, 6, '#4a3a32', { y: 0.09 }); for (let i = 0; i < 4; i++) { f.cono(0.22 - i * 0.05, 0.22, 7, '#3c5a58', { y: 0.23 + i * 0.13, ry: i }); f.cono(0.185 - i * 0.045, 0.14, 7, '#eef6fa', { y: 0.285 + i * 0.13, ry: i }) } return f },
  morto() { const f = forma(); f.cil(0.022, 0.05, 0.5, 5, '#57483f', { y: 0.25, rz: 0.06 }); for (const [a, y, l] of [[0.4, 0.3, 0.24], [2.3, 0.38, 0.2], [4.2, 0.44, 0.17]]) f.cil(0.009, 0.017, l, 4, '#57483f', { x: Math.sin(a) * l * 0.4, z: Math.cos(a) * l * 0.4, y: y + l * 0.3, rx: Math.cos(a) * 0.9, rz: -Math.sin(a) * 0.9 }); return f },
  roccia() { const f = forma(); f.sfera(0.17, C.pietra, { y: 0.07, s: [1.2, 0.8, 1] }, 0); f.sfera(0.1, C.pietraS, { x: 0.15, y: 0.04, z: 0.08 }, 0); return f },
  rocciaN() { const f = forma(); f.sfera(0.18, '#77818c', { y: 0.08, s: [1.2, 0.95, 1] }, 0); f.sfera(0.14, '#f1f7fa', { y: 0.17, s: [1.2, 0.45, 1] }, 0); return f },
  monte() { const f = forma(); f.cono(0.62, 1.25, 6, '#6f7985', { y: 0.55 }); f.cono(0.36, 0.72, 6, '#f3f8fb', { y: 0.84 }); f.cono(0.42, 0.8, 5, '#7f8994', { x: 0.42, y: 0.33, z: 0.14, ry: 1 }); f.cono(0.22, 0.42, 5, '#f3f8fb', { x: 0.42, y: 0.54, z: 0.14, ry: 1 }); return f },
  cespuglio() { const f = forma(); f.sfera(0.09, '#6b8035', { y: 0.05 }, 0); f.sfera(0.07, '#84983f', { x: 0.09, y: 0.04, z: 0.03 }, 0); return f },
  casa() { const f = forma(); f.box(0.36, 0.22, 0.28, C.panna, { y: 0.11 }); for (const x of [-0.17, 0, 0.17]) f.box(0.025, 0.22, 0.29, C.legnoS, { x, y: 0.11 }); f.falde(0.42, 0.2, 0.36, C.paglia, { y: 0.21 }); f.box(0.07, 0.12, 0.02, C.legnoS, { y: 0.06, z: 0.145 }); f.box(0.06, 0.06, 0.02, C.fuocoC, { x: 0.1, y: 0.13, z: 0.142, luce: 0.9 }); return f },
  casaMare() { const f = forma(); f.box(0.34, 0.3, 0.3, '#efe0c2', { y: 0.15 }); f.tronco(0.4, 0.13, 0.36, 0.35, '#c2603c', { y: 0.36 }); f.box(0.22, 0.2, 0.22, '#e6cfa6', { x: 0.23, y: 0.1, z: 0.06 }); f.box(0.25, 0.03, 0.25, '#c2603c', { x: 0.23, y: 0.215, z: 0.06 }); for (const x of [-0.08, 0.07]) f.box(0.05, 0.07, 0.02, '#3f6f80', { x, y: 0.2, z: 0.152 }); return f },
  casaNeve() { const f = forma(); f.box(0.34, 0.2, 0.28, '#6b4e39', { y: 0.1 }); f.falde(0.44, 0.24, 0.38, '#eef5f9', { y: 0.19 }); f.box(0.06, 0.07, 0.02, C.fuocoC, { x: 0.08, y: 0.11, z: 0.142, luce: 1.5 }); f.box(0.06, 0.16, 0.06, '#5d5f66', { x: -0.1, y: 0.38 }); return f },
  guado() { const f = forma(); f.cil(0.1, 0.12, 0.07, 7, C.pietraC, {}); return f },
  banco() { const f = forma(); f.box(0.34, 0.1, 0.16, C.legno, { y: 0.09 }); for (const x of [-0.15, 0.15]) f.box(0.02, 0.32, 0.02, C.legnoS, { x, y: 0.16, z: -0.07 }); for (let i = 0; i < 5; i++) f.box(0.076, 0.015, 0.26, i % 2 ? '#f1e6cc' : '#c4472f', { x: -0.152 + i * 0.076, y: 0.33, rx: 0.3 }); for (let i = 0; i < 5; i++) f.sfera(0.028, ['#e0a030', '#b8402c', '#6f9a3a'][i % 3], { x: -0.12 + i * 0.06, y: 0.16 }, 0); return f },
  tenda() { const f = forma(); f.cono(0.27, 0.36, 6, C.nero, { y: 0.18 }); f.cono(0.275, 0.1, 6, C.cremisi, { y: 0.05 }); f.box(0.12, 0.17, 0.03, '#0f0d10', { y: 0.08, z: 0.2, rx: -0.5 }); f.cil(0.01, 0.01, 0.4, 4, C.legnoS, { y: 0.45 }); f.sagoma([[0, 0], [0.2, 0.05], [0, 0.12]], 0.01, C.cremisi, { y: 0.51 }); return f },
  nave() { const f = forma(); f.tronco(0.26, 0.15, 0.72, 0.8, C.legno, { y: 0.02, rx: Math.PI }); f.box(0.24, 0.02, 0.6, C.legnoC, { y: 0.09 }); f.cil(0.014, 0.018, 0.62, 5, C.legnoS, { y: 0.38 }); f.sagoma([[-0.2, 0], [0.2, 0], [0.17, 0.36], [-0.17, 0.36]], 0.015, C.panna, { y: 0.24, z: 0.03, rx: -0.12 }); f.box(0.1, 0.1, 0.016, C.rovere, { y: 0.42, z: 0.04 }); f.cono(0.03, 0.16, 4, C.ottone, { z: 0.4, y: 0.12, rx: 1.2, metallo: 1 }); return f },
  braciere() { const f = forma(); for (let i = 0; i < 3; i++) f.cil(0.01, 0.01, 0.26, 4, C.ferroS, { x: Math.sin(i * 2.1) * 0.05, z: Math.cos(i * 2.1) * 0.05, y: 0.12, rx: -Math.cos(i * 2.1) * 0.3, rz: Math.sin(i * 2.1) * 0.3 }); f.cil(0.09, 0.05, 0.07, 8, C.ferroS, { y: 0.27, metallo: 0.8 }); f.cono(0.06, 0.18, 6, C.fuoco, { y: 0.38, luce: 2.4 }); f.cono(0.035, 0.1, 5, C.fuocoC, { y: 0.36, luce: 3 }); return f },
  assi() { const f = forma(); for (let i = 0; i < 9; i++) f.box(0.86, 0.04, 0.13, i % 2 ? C.legno : C.legnoC, { z: (i - 4) * 0.15, y: 0.02 }); for (const x of [-0.42, 0.42]) { f.box(0.05, 0.05, 1.4, C.legnoS, { x, y: 0.17 }); for (const z of [-0.6, 0, 0.6]) f.box(0.06, 0.24, 0.06, C.legnoS, { x, z, y: 0.09 }) } return f },
}

const torre = (f, x, z, r, h, c, tetto, { lati = 9, merli = true, neve } = {}) => {
  f.cil(r * 0.92, r * 1.08, h, lati, c, { x, z, y: h / 2 }); f.cil(r * 1.12, r * 0.95, 0.1, lati, C.pietraC, { x, z, y: h })
  if (merli) f.gruppo({ x, z }, g => g.merli(r * 1.02, 7, 0.12, C.pietraC, { y: h + 0.1, w: r * 0.46, d: 0.06 }))
  if (tetto) { f.cono(r * 1.06, r * 1.9, lati, tetto, { x, z, y: h + r * 0.95 + 0.06 }); if (neve) f.cono(r * 0.72, r * 1.28, lati, '#f1f7fa', { x, z, y: h + r * 1.32 + 0.06 }) }
  for (const a of [0.3, -0.5]) f.box(0.05, 0.12, 0.03, C.fuocoC, { x: x + Math.sin(a) * r * 1.0, z: z + Math.cos(a) * r * 1.0, y: h * 0.62, ry: a, luce: 1.3 })
}
const insegna = (f, x, y, z, s = 1) => { f.cil(0.014, 0.014, 0.6 * s, 5, C.legnoS, { x, y: y + 0.3 * s, z }); f.sagoma([[0, 0], [0.34, 0.03], [0.27, 0.11], [0.34, 0.2], [0, 0.22]], 0.014, C.rovere, { x, y: y + 0.36 * s, z, s }); f.sfera(0.028, C.oro, { x, y: y + 0.61 * s, z, metallo: 1 }, 0) }
/** I castelli guardano verso l'alto della mappa, da dove si arriva. */
export function castello(cap) {
  const f = forma()
  if (cap === 1 || cap === 4) {
    f.box(1.7, 0.42, 0.18, C.pietra, { z: -0.35, y: 0.21 }); for (let i = 0; i < 9; i++) f.box(0.11, 0.1, 0.2, C.pietraC, { x: -0.76 + i * 0.19, y: 0.47, z: -0.35 })
    f.box(0.46, 0.5, 0.26, C.pietraS, { z: -0.36, y: 0.25 }); f.box(0.3, 0.36, 0.28, C.legnoS, { z: -0.37, y: 0.18 }); for (const x of [-0.08, 0, 0.08]) f.box(0.02, 0.36, 0.3, C.ferro, { x, z: -0.37, y: 0.18, metallo: 1 })
    torre(f, -0.85, -0.3, 0.2, 0.72, C.pietra, C.tettoV); torre(f, 0.85, -0.3, 0.2, 0.72, C.pietra, C.tettoV)
    f.box(0.9, 0.62, 0.62, C.pietraC, { z: 0.24, y: 0.31 }); f.falde(0.72, 0.36, 1, C.tettoV, { z: 0.24, y: 0.62, ry: Math.PI / 2 }); torre(f, 0.3, 0.3, 0.19, 1.28, C.pietraC, C.tettoV); torre(f, -0.36, 0.1, 0.13, 0.98, C.pietra, C.tettoV, { merli: false })
    for (const x of [-0.28, 0, 0.28]) f.box(0.08, 0.16, 0.03, C.fuocoC, { x, y: 0.36, z: 0.556, luce: 1 })
    f.box(1, 0.05, 0.7, C.legnoS, { z: 0.24, y: 0.62 }); f.box(0.94, 0.08, 0.66, C.pietraS, { z: 0.24, y: 0.04 }); for (const [x, z, r] of [[-0.75, 0.45, 0.09], [0.8, 0.35, 0.1], [0.72, 0.62, 0.07]]) { f.cil(r, r, 0.16, 9, C.legnoC, { x, z, y: 0.08 }); f.anello(r, 0.01, C.ferro, { x, z, y: 0.1, rx: 1.57, metallo: 1 }, 10) }
    insegna(f, -0.36, 1.2, 0.1); insegna(f, 0.3, 1.6, 0.3, 0.8)
  } else if (cap === 2) {
    f.box(1.8, 0.46, 0.2, '#d8c49a', { z: -0.36, y: 0.23 }); for (let i = 0; i < 9; i++) f.box(0.12, 0.1, 0.22, '#efe0be', { x: -0.8 + i * 0.2, y: 0.5, z: -0.36 })
    f.box(0.5, 0.62, 0.28, '#e9d8b0', { z: -0.38, y: 0.31 }); f.cil(0.16, 0.16, 0.3, 12, C.legnoS, { z: -0.38, y: 0.3, rx: 1.57 }); f.box(0.32, 0.3, 0.3, C.legnoS, { z: -0.38, y: 0.15 }); f.anello(0.17, 0.025, C.ottone, { z: -0.53, y: 0.3, metallo: 1 }, 16)
    for (const s of [-1, 1]) { torre(f, s * 0.88, -0.32, 0.21, 0.78, '#e0cda2', null, { lati: 12 }); f.sfera(0.2, C.ottone, { x: s * 0.88, z: -0.32, y: 0.88, s: [1, 0.95, 1], metallo: 0.9 }, 2); f.cono(0.03, 0.18, 5, C.ottone, { x: s * 0.88, z: -0.32, y: 1.12, metallo: 1 }) }
    f.box(1.02, 0.55, 0.6, '#efdfba', { z: 0.24, y: 0.27 }); f.cil(0.34, 0.36, 0.34, 12, '#e6d3a6', { z: 0.24, y: 0.7 }); f.sfera(0.36, C.ottone, { z: 0.24, y: 0.88, metallo: 0.9 }, 2); f.cil(0.05, 0.06, 0.14, 8, '#efdfba', { z: 0.24, y: 1.28 }); torre(f, -0.5, 0.36, 0.12, 1.3, '#e6d3a6', '#b9552f', { lati: 10, merli: false }); torre(f, 0.52, 0.36, 0.12, 1.1, '#e6d3a6', '#b9552f', { lati: 10, merli: false })
    insegna(f, 0, 1.33, 0.24)
  } else {
    // L'ultima porta: un muro di pietra e ghiaccio largo quanto la strada, e niente dietro.
    f.tronco(2.3, 0.78, 0.4, 0.93, '#76828e', { z: -0.25, y: 0.39 }); f.box(2.2, 0.1, 0.5, '#eef6fa', { z: -0.25, y: 0.81 }); for (let i = 0; i < 11; i++) f.box(0.12, 0.13, 0.1, '#96a2ad', { x: -1 + i * 0.2, y: 0.92, z: -0.43 })
    for (let i = 0; i < 12; i++) f.cono(0.05, 0.22 + (i % 3) * 0.1, 5, C.ghiaccio, { x: -1.05 + i * 0.19, y: 0.66 - (i % 3) * 0.05, z: -0.46, rx: Math.PI, luce: 0.25 })
    f.box(0.62, 0.9, 0.56, '#5f6b77', { z: -0.25, y: 0.45 }); f.box(0.38, 0.56, 0.6, '#2b3038', { z: -0.25, y: 0.28 }); for (const x of [-0.12, 0, 0.12]) f.box(0.03, 0.56, 0.63, C.ferro, { x, z: -0.25, y: 0.28, metallo: 1 }); f.falde(0.74, 0.32, 0.7, '#eef6fa', { z: -0.25, y: 0.9 })
    torre(f, -0.95, 0.02, 0.24, 1.16, '#76828e', '#44515e', { neve: true }); torre(f, 0.95, 0.02, 0.24, 1.16, '#76828e', '#44515e', { neve: true }); torre(f, 0, 0.36, 0.26, 1.4, '#818d99', '#44515e', { neve: true })
    insegna(f, -0.6, 0.85, -0.2, 1.1); insegna(f, 0.6, 0.85, -0.2, 1.1)
  }
  return f.geo(0.35, 0.7)
}
const pronti = new Map()
export function pezzo(nome) { if (!pronti.has(nome)) pronti.set(nome, P[nome]().geo(0.35, 0.3)); return pronti.get(nome) }
