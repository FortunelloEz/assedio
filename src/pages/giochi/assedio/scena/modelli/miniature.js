// Le miniature: pezzi da tavolo di guerra che marciano. Guardano verso +z. Malerba è nera e cremisi, i Gelidi sono pallidi, Rovere è verde.
// `arto` fa oscillare le gambe nello shader, i nemici si distinguono dalla sola sagoma.
import { C } from '../../arte/colori'
import { forma } from '../forma'
import { bandiera, busto, elmo, gambe, lancia } from './corpi'
import { GENTE } from './genti'

const cavaliere = g => { g.tronco(0.27, 0.3, 0.2, 1.15, C.nero, { y: 0.15, metallo: 0.5 }); g.box(0.4, 0.09, 0.17, C.ferroS, { y: 0.3, metallo: 1 }); g.cil(0.075, 0.095, 0.17, 8, C.ferroS, { y: 0.43, metallo: 1 }); g.box(0.11, 0.02, 0.05, C.fuoco, { y: 0.44, z: 0.075, luce: 2 }); for (const s of [-1, 1]) g.cono(0.035, 0.22, 5, C.osso, { x: s * 0.11, y: 0.55, rz: -s * 0.6 }); g.sagoma([[-0.17, 0], [0.17, 0], [0.24, -0.42], [-0.24, -0.42]], 0.02, C.cremisiS, { y: 0.32, z: -0.14, rx: 0.35 }); g.cil(0.018, 0.018, 1, 6, C.legnoS, { x: 0.26, y: 0.33, z: 0.05, rx: 0.3 }); g.sagoma([[0, -0.16], [0.2, -0.2], [0.25, 0], [0.2, 0.2], [0, 0.16]], 0.03, C.ferro, { x: 0.27, y: 0.74, z: 0.17, ry: -1.57, metallo: 1 }) }

const M = {
  appiedato() { const f = forma(); gambe(f, C.nero, 0.27, 0.08); f.gruppo({ y: 0.25 }, cavaliere); return f },
  fante() { const f = forma(); gambe(f, C.nero); busto(f, C.cremisi); elmo(f, 0.4); lancia(f, 0.13); f.cil(0.085, 0.085, 0.025, 10, C.nero, { x: -0.12, y: 0.25, z: 0.09, rx: 1.57 }); f.sfera(0.025, C.osso, { x: -0.12, y: 0.25, z: 0.11 }, 0); return f },
  mastino() {
    const f = forma()
    f.box(0.12, 0.13, 0.34, C.nero, { y: 0.2 }); f.box(0.13, 0.05, 0.14, C.cremisi, { y: 0.26, z: 0.08 }); f.tronco(0.12, 0.13, 0.14, 0.8, C.neroC, { y: 0.27, z: 0.22 }); f.box(0.07, 0.06, 0.11, C.nero, { y: 0.24, z: 0.32 })
    for (const x of [-0.04, 0.04]) { f.cono(0.025, 0.07, 4, C.nero, { x, y: 0.36, z: 0.2 }); f.sfera(0.012, C.fuoco, { x: x * 0.9, y: 0.285, z: 0.295, luce: 2 }, 0) }
    for (const [x, z, a] of [[-0.05, 0.13, 1.7], [0.05, 0.13, -1.7], [-0.05, -0.13, -1.7], [0.05, -0.13, 1.7]]) f.box(0.035, 0.15, 0.04, C.nero, { x, z, y: 0.075, arto: a, perno: 0.15 })
    f.box(0.03, 0.03, 0.17, C.neroC, { y: 0.28, z: -0.23, rx: 0.6 })
    return f
  },
  scudato() { const f = forma(); gambe(f, C.nero, 0.15, 0.06); busto(f, C.ferroS, 0.25, 0.22); elmo(f, 0.42, C.ferro, C.cremisi); f.box(0.29, 0.38, 0.035, C.cremisiS, { y: 0.25, z: 0.16 }); f.box(0.31, 0.03, 0.045, C.ferro, { y: 0.44, z: 0.16, metallo: 1 }); f.box(0.31, 0.03, 0.045, C.ferro, { y: 0.07, z: 0.16, metallo: 1 }); f.box(0.05, 0.34, 0.045, C.ferro, { y: 0.25, z: 0.165, metallo: 1 }); f.sfera(0.045, C.osso, { y: 0.27, z: 0.19 }, 0); return f },
  testuggine() {
    const f = forma()
    for (const [x, z, a] of [[-0.15, 0.15, 1], [0.15, 0.15, -1], [-0.15, -0.15, -1], [0.15, -0.15, 1]]) f.box(0.06, 0.16, 0.06, C.nero, { x, z, y: 0.08, arto: a, perno: 0.16 })
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) f.box(0.19, 0.035, 0.19, (i + j) % 2 ? C.cremisi : C.cremisiS, { x: (i - 1) * 0.175, z: (j - 1) * 0.175, y: 0.4 - Math.abs(i - 1) * 0.035, rz: -(i - 1) * 0.28, rx: (j - 1) * 0.12 })
    for (let i = 0; i < 3; i++) { f.box(0.17, 0.27, 0.03, i % 2 ? C.cremisiS : C.cremisi, { x: (i - 1) * 0.175, y: 0.25, z: 0.28 }); f.sfera(0.028, C.ferro, { x: (i - 1) * 0.175, y: 0.26, z: 0.3, metallo: 1 }, 0) }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) f.box(0.03, 0.25, 0.17, i % 2 ? C.cremisi : C.cremisiS, { x: s * 0.27, y: 0.24, z: (i - 1) * 0.175 })
    lancia(f, -0.09, 0.5); lancia(f, 0.12, 0.55)
    return f
  },
  stormo() {
    const f = forma()
    for (const [x, y, z, s] of [[0, 0, 0.1, 1], [0.17, 0.09, -0.08, 0.75], [-0.18, 0.05, -0.05, 0.8]]) { f.sfera(0.05 * s, C.nero, { x, y, z, s: [0.9, 0.8, 1.9] }, 0); f.cono(0.02 * s, 0.07 * s, 4, C.fuocoC, { x, y, z: z + 0.11 * s, rx: 1.57 }); f.sagoma([[0, -0.04], [0.2, -0.07], [0.27, 0], [0.13, 0.05], [0, 0.05], [-0.13, 0.05], [-0.27, 0], [-0.2, -0.07]], 0.012, C.neroC, { x, y: y + 0.02, z, rx: 1.57, s, arto: 0.9, perno: -1 }) }
    return f
  },
  tamburino() { const f = forma(); gambe(f, C.nero); busto(f, C.neroC); f.sfera(0.066, C.pelle, { y: 0.4 }); f.cono(0.085, 0.14, 7, C.cremisi, { y: 0.48, rx: -0.25 }); f.cil(0.13, 0.13, 0.16, 12, C.osso, { y: 0.24, z: 0.17, rx: 0.35 }); f.anello(0.13, 0.016, C.ottone, { y: 0.315, z: 0.2, rx: 1.92, metallo: 1 }, 14); f.anello(0.13, 0.016, C.cremisi, { y: 0.165, z: 0.145, rx: 1.92 }, 14); f.box(0.02, 0.02, 0.17, C.legnoC, { x: 0.09, y: 0.4, z: 0.13, rx: 0.5 }); f.box(0.02, 0.02, 0.17, C.legnoC, { x: -0.09, y: 0.38, z: 0.13, rx: 0.7 }); return f },
  guaritore() { const f = forma(); f.cono(0.15, 0.4, 8, C.osso, { y: 0.2 }); f.sfera(0.06, C.pelle, { y: 0.4 }); f.cono(0.09, 0.17, 7, C.osso, { y: 0.45, rx: -0.15 }); f.box(0.09, 0.03, 0.02, C.cremisi, { y: 0.27, z: 0.1 }); f.box(0.03, 0.09, 0.02, C.cremisi, { y: 0.27, z: 0.1 }); f.cil(0.012, 0.012, 0.58, 5, C.legnoS, { x: 0.15, y: 0.32, z: 0.05 }); f.sfera(0.05, '#7ef0a0', { x: 0.15, y: 0.64, z: 0.05, luce: 1.8 }, 0); f.anello(0.07, 0.01, C.ottone, { x: 0.15, y: 0.64, z: 0.05, metallo: 1 }, 12); return f },
  zappatore() { const f = forma(); gambe(f, C.cuoio); busto(f, C.cuoio, 0.23, 0.21, 0.19); f.sfera(0.066, C.pelle, { y: 0.37 }); f.cil(0.05, 0.09, 0.05, 8, C.ferro, { y: 0.42, metallo: 1 }); f.sfera(0.028, C.fuocoC, { y: 0.43, z: 0.07, luce: 2.2 }, 0); f.cil(0.014, 0.014, 0.5, 5, C.legnoC, { x: 0.13, y: 0.32, rx: 0.4 }); f.sagoma([[-0.17, -0.05], [0, 0.04], [0.17, -0.05], [0, 0]], 0.03, C.ferro, { x: 0.13, y: 0.54, z: 0.1, ry: 1.57, metallo: 1 }); f.sfera(0.09, C.legnoS, { y: 0.27, z: -0.12, s: [1, 1.1, 0.8] }); return f },
  incendiario() { const f = forma(); gambe(f, C.nero); busto(f, '#5a2a18'); f.sfera(0.065, C.nero, { y: 0.39 }); f.box(0.09, 0.03, 0.03, C.osso, { y: 0.4, z: 0.05 }); f.cil(0.015, 0.012, 0.32, 5, C.legnoS, { x: 0.15, y: 0.4, z: 0.08, rx: 0.3 }); f.cono(0.055, 0.17, 6, C.fuoco, { x: 0.15, y: 0.62, z: 0.13, luce: 2.4 }); f.cono(0.03, 0.1, 5, C.fuocoC, { x: 0.15, y: 0.6, z: 0.14, luce: 2.6 }); f.cil(0.05, 0.06, 0.12, 7, C.legno, { x: -0.13, y: 0.2, z: 0.02 }); return f },
  ariete() {
    const f = forma()
    for (const [x, z] of [[-0.24, 0.28], [0.24, 0.28], [-0.24, -0.28], [0.24, -0.28]]) { f.cil(0.11, 0.11, 0.05, 12, C.legnoS, { x, z, y: 0.11, rz: 1.57 }); f.cil(0.04, 0.04, 0.06, 8, C.ferro, { x, z, y: 0.11, rz: 1.57, metallo: 1 }) }
    f.box(0.42, 0.06, 0.8, C.legno, { y: 0.17 }); for (const z of [-0.33, 0.33]) for (const x of [-0.18, 0.18]) f.box(0.05, 0.36, 0.05, C.legnoS, { x, z, y: 0.36 })
    f.falde(0.6, 0.24, 0.9, C.neroC, { y: 0.52 }); for (const z of [-0.3, 0, 0.3]) f.falde(0.625, 0.25, 0.05, C.cremisi, { y: 0.525, z })
    f.cil(0.07, 0.07, 0.95, 9, C.legnoC, { y: 0.32, z: 0.14, rx: 1.57 }); f.cil(0.09, 0.075, 0.12, 9, C.ferroS, { y: 0.32, z: 0.6, rx: 1.57, metallo: 1 })
    for (const x of [-1, 1]) f.anello(0.075, 0.026, C.osso, { x: x * 0.1, y: 0.36, z: 0.62, ry: 1.2 * x }, 12)
    return f
  },
  gelido() { const f = forma(); gambe(f, '#5f7f90', 0.17); busto(f, '#6d8fa0', 0.26, 0.17); f.sfera(0.065, C.gelido, { y: 0.415 }); for (const x of [-0.026, 0.026]) f.sfera(0.014, '#6fe4ff', { x, y: 0.42, z: 0.058, luce: 3 }, 0); for (const [x, r] of [[-0.05, 0.3], [0, 0], [0.05, -0.3]]) f.cono(0.018, 0.1, 4, C.ghiaccio, { x, y: 0.5, rz: r, luce: 0.3 }); f.box(0.04, 0.05, 0.24, '#7d9dac', { x: -0.11, y: 0.32, z: 0.1, rx: 0.15 }); f.box(0.04, 0.05, 0.22, '#7d9dac', { x: 0.11, y: 0.3, z: 0.09 }); f.box(0.022, 0.36, 0.045, C.ghiaccioS, { x: 0.12, y: 0.42, z: 0.2, rx: 0.5, luce: 0.25, metallo: 0.4 }); f.cono(0.13, 0.17, 6, '#4b6473', { y: 0.2 }); return f },
  carro() { const f = forma(); for (const [x, z] of [[-0.2, 0.16], [0.2, 0.16], [-0.2, -0.2], [0.2, -0.2]]) f.cil(0.1, 0.1, 0.04, 12, C.legnoS, { x, z, y: 0.1, rz: 1.57 }); f.box(0.36, 0.2, 0.56, C.legnoC, { y: 0.24 }); f.box(0.38, 0.03, 0.58, C.ottone, { y: 0.34, metallo: 1 }); for (let i = 0; i < 9; i++) f.cil(0.05, 0.05, 0.02, 8, C.oro, { x: Math.sin(i * 2.4) * 0.11, z: Math.cos(i * 1.7) * 0.18, y: 0.37 + (i % 3) * 0.025, rx: (i % 4) * 0.3, metallo: 1, luce: 0.25 }); f.box(0.13, 0.14, 0.26, C.cuoio, { y: 0.23, z: 0.48 }); f.box(0.08, 0.1, 0.13, C.cuoio, { y: 0.35, z: 0.62, rx: -0.4 }); for (const [x, z, a] of [[-0.04, 0.4, 1.5], [0.04, 0.4, -1.5], [-0.04, 0.56, -1.5], [0.04, 0.56, 1.5]]) f.box(0.035, 0.16, 0.035, C.cuoio, { x, z, y: 0.08, arto: a, perno: 0.16 }); return f },
  cinghiale() {
    const f = forma(), pelo = '#3b2a24'
    f.sfera(0.3, pelo, { y: 0.42, s: [0.85, 0.85, 1.35] }); f.sfera(0.2, pelo, { y: 0.4, z: 0.42, s: [0.9, 0.9, 1.1] }); f.cil(0.07, 0.1, 0.16, 8, '#6b4a3c', { y: 0.35, z: 0.66, rx: 1.57 })
    for (const s of [-1, 1]) { f.cono(0.035, 0.24, 6, C.osso, { x: s * 0.11, y: 0.42, z: 0.66, rx: 0.5, rz: -s * 0.5 }); f.sfera(0.022, C.fuoco, { x: s * 0.11, y: 0.5, z: 0.56, luce: 2.4 }, 0); f.cono(0.05, 0.12, 4, pelo, { x: s * 0.13, y: 0.59, z: 0.4 }) }
    for (const [x, z, a] of [[-0.16, 0.24, 0.9], [0.16, 0.24, -0.9], [-0.16, -0.24, -0.9], [0.16, -0.24, 0.9]]) f.box(0.1, 0.24, 0.11, '#2a1d19', { x, z, y: 0.12, arto: a, perno: 0.24 })
    f.box(0.5, 0.06, 0.4, C.ferroS, { y: 0.62, metallo: 0.8 }); f.box(0.52, 0.22, 0.34, C.cremisi, { y: 0.5 }); for (let i = 0; i < 5; i++) f.cono(0.04, 0.13, 4, pelo, { y: 0.66, z: 0.42 - i * 0.05, x: 0, rx: -0.3 })
    f.gruppo({ y: 0.64 }, cavaliere)
    bandiera(f, -0.24, 0.95, C.cremisi, -0.2)
    return f
  },
  viverna() {
    const f = forma(), sq = '#3f5a3a', v = '#8a9a4a'
    f.sfera(0.2, sq, { s: [0.9, 0.85, 1.8] }); f.sfera(0.15, v, { y: -0.07, s: [0.8, 0.6, 1.9] })
    for (let i = 0; i < 5; i++) f.sfera(0.12 - i * 0.013, sq, { y: 0.04 + i * 0.045, z: 0.36 + i * 0.09 }, 0)
    f.tronco(0.14, 0.24, 0.13, 0.6, sq, { y: 0.27, z: 0.9, rx: 1.75 }); f.box(0.09, 0.03, 0.18, C.fuoco, { y: 0.2, z: 0.93, luce: 1.2 })
    for (const s of [-1, 1]) { f.cono(0.03, 0.2, 5, C.osso, { x: s * 0.06, y: 0.38, z: 0.76, rx: -1 }); f.sfera(0.02, C.fuocoC, { x: s * 0.06, y: 0.31, z: 0.88, luce: 3 }, 0) }
    for (let i = 0; i < 8; i++) f.sfera(0.11 - i * 0.012, sq, { y: Math.sin(i * 0.5) * 0.05, z: -0.35 - i * 0.12 }, 0)
    f.cono(0.09, 0.2, 4, v, { z: -1.35, rx: -1.57 }); for (let i = 0; i < 8; i++) f.cono(0.03, 0.1, 4, C.osso, { y: 0.17 - i * 0.012, z: 0.3 - i * 0.11 })
    for (const s of [-1, 1]) { f.sagoma([[0, -0.3], [0, 0.28], [s * 0.5, 0.42], [s * 1.15, 0.2], [s * 0.98, -0.08], [s * 0.78, -0.02], [s * 0.6, -0.3], [s * 0.38, -0.14]], 0.02, v, { y: 0.08, rx: 1.57, arto: 0.34, perno: -1 }); f.box(1.1, 0.04, 0.045, sq, { x: s * 0.58, y: 0.1, z: 0.31, ry: s * 0.06, arto: 0.34, perno: -1 }) }
    return f
  },
  remuto() {
    const f = forma(), g = '#54707f'
    f.cono(0.3, 0.75, 9, '#2b3c49', { y: 0.37 }); f.tronco(0.34, 0.4, 0.22, 1.2, g, { y: 0.78, metallo: 0.5 }); f.box(0.58, 0.12, 0.24, C.ghiaccioS, { y: 0.98, metallo: 0.4 })
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) f.cono(0.045, 0.22 + i * 0.05, 5, C.ghiaccio, { x: s * (0.2 + i * 0.07), y: 1.1, rz: -s * (0.25 + i * 0.25), luce: 0.4 })
    f.tronco(0.17, 0.22, 0.17, 1.05, C.gelido, { y: 1.15 }); for (const s of [-1, 1]) f.sfera(0.025, '#7feaff', { x: s * 0.045, y: 1.18, z: 0.09, luce: 4 }, 0)
    f.box(0.13, 0.06, 0.02, C.ferroS, { y: 1.08, z: 0.09, metallo: 1 })
    for (let i = 0; i < 8; i++) f.cono(0.026, i % 2 ? 0.17 : 0.27, 4, C.ghiaccio, { x: Math.sin(i * 0.785) * 0.1, z: Math.cos(i * 0.785) * 0.1, y: 1.33, luce: 0.9 })
    f.sagoma([[-0.28, 0], [0.28, 0], [0.42, -0.92], [0.14, -0.8], [0, -0.95], [-0.2, -0.82], [-0.42, -0.92]], 0.025, '#1c2833', { y: 1, z: -0.17, rx: 0.16 })
    f.box(0.05, 1.05, 0.03, C.ghiaccio, { x: 0.38, y: 0.75, z: 0.2, luce: 0.6, metallo: 0.4 }); f.cono(0.05, 0.2, 4, C.brina, { x: 0.38, y: 1.36, z: 0.2, luce: 0.8 }); f.box(0.24, 0.05, 0.06, C.ferroS, { x: 0.38, y: 0.28, z: 0.2, metallo: 1 })
    return f
  },
  // Casa Rovere
  guardia() { const f = forma(); gambe(f, C.cuoio); busto(f, C.rovere); elmo(f, 0.4, C.ferro, C.oro); f.box(0.025, 0.3, 0.035, C.ferro, { x: 0.13, y: 0.36, z: 0.1, rx: 0.5, metallo: 1 }); f.cil(0.09, 0.09, 0.028, 10, C.rovereS, { x: -0.12, y: 0.25, z: 0.09, rx: 1.57 }); f.sfera(0.026, C.oro, { x: -0.12, y: 0.25, z: 0.11, metallo: 1 }, 0); return f },
  picchiere() { const f = forma(); gambe(f, C.cuoio); busto(f, C.rovereS); elmo(f, 0.4, C.ottone, C.panna); f.cil(0.012, 0.012, 0.95, 5, C.legnoC, { x: 0.12, y: 0.42, z: 0.2, rx: 0.75 }); f.cono(0.03, 0.13, 4, C.ferro, { x: 0.12, y: 0.8, z: 0.55, rx: 0.75, metallo: 1 }); return f },
  scudiero() { const f = forma(); gambe(f, C.ferroS, 0.14, 0.06); busto(f, C.ferro, 0.24, 0.23); elmo(f, 0.41, C.ferro, C.rovere); f.box(0.3, 0.36, 0.04, C.rovere, { y: 0.24, z: 0.15 }); f.box(0.32, 0.03, 0.05, C.oro, { y: 0.42, z: 0.15, metallo: 1 }); f.box(0.32, 0.03, 0.05, C.oro, { y: 0.06, z: 0.15, metallo: 1 }); f.sfera(0.045, C.oro, { y: 0.25, z: 0.18, metallo: 1 }, 0); return f },
  spadone() { const f = forma(); gambe(f, C.cuoio, 0.15, 0.06); busto(f, C.rovere, 0.24, 0.22); elmo(f, 0.4, C.ferroS, C.cremisi); f.box(0.32, 0.06, 0.15, C.ferro, { y: 0.35, metallo: 1 }); f.box(0.045, 0.56, 0.03, C.ferro, { x: 0.1, y: 0.5, z: 0.18, rx: 0.7, metallo: 1 }); f.box(0.15, 0.03, 0.04, C.oro, { x: 0.1, y: 0.29, z: 0.02, metallo: 1 }); return f },
  tiratore() { const f = forma(); gambe(f, C.cuoio); busto(f, C.legnoC, 0.24, 0.17); f.sfera(0.066, C.pelle, { y: 0.4 }); f.cono(0.088, 0.14, 7, C.rovereS, { y: 0.45, rx: -0.2 }); f.anello(0.15, 0.013, C.legnoS, { x: 0.05, y: 0.3, z: 0.15, ry: Math.PI / 2 }, 14); f.cil(0.035, 0.03, 0.2, 6, C.cuoio, { x: -0.05, y: 0.32, z: -0.1, rz: 0.4 }); f.box(0.01, 0.01, 0.3, C.panna, { x: 0.05, y: 0.3, z: 0.16 }); return f },
  cavaliere() {
    const f = forma(), pelo = '#6b4326'
    f.box(0.17, 0.19, 0.46, pelo, { y: 0.31 }); f.tronco(0.1, 0.28, 0.13, 0.75, pelo, { y: 0.5, z: 0.24, rx: 0.5 }); f.box(0.085, 0.1, 0.22, pelo, { y: 0.63, z: 0.36, rx: 0.35 }); f.box(0.2, 0.13, 0.3, C.rovere, { y: 0.33, z: -0.03 })
    for (const [x, z] of [[-0.06, 0.17], [0.06, 0.17], [-0.06, -0.17], [0.06, -0.17]]) f.box(0.045, 0.24, 0.05, '#4a2d1a', { x, y: 0.12, z, rx: z > 0 ? -0.35 : 0.35 })
    f.cono(0.035, 0.26, 5, '#2e1c10', { y: 0.3, z: -0.29, rx: 2.5 }); f.tronco(0.18, 0.22, 0.13, 0.85, C.ferro, { y: 0.52, z: -0.02, metallo: 0.6 }); elmo(f, 0.68, C.ferro, C.oro)
    f.cil(0.014, 0.014, 0.85, 5, C.legnoC, { x: 0.14, y: 0.55, z: 0.3, rx: 1.35 }); f.cono(0.03, 0.12, 4, C.ferro, { x: 0.14, y: 0.65, z: 0.75, rx: 1.35, metallo: 1 }); bandiera(f, -0.08, 0.6, C.rovere, -0.12)
    return f
  },
  comandante(c1 = C.rovere, c2 = C.rovereS) {
    const f = forma(); gambe(f, C.ferroS, 0.2, 0.065); f.tronco(0.25, 0.27, 0.16, 1.05, c1, { y: 0.32, metallo: 0.2 }); f.box(0.26, 0.04, 0.17, C.oro, { y: 0.22, metallo: 1 }); f.box(0.36, 0.08, 0.17, C.ferro, { y: 0.45, metallo: 1 })
    f.sfera(0.075, C.pelle, { y: 0.55 }); f.sfera(0.082, '#4a2d1a', { y: 0.57, z: -0.018 }); f.anello(0.078, 0.014, C.oro, { y: 0.595, rx: 1.45, metallo: 1 }, 14); f.box(0.09, 0.05, 0.04, '#4a2d1a', { y: 0.505, z: 0.055 })
    f.sagoma([[-0.15, 0], [0.15, 0], [0.24, -0.44], [0, -0.38], [-0.24, -0.44]], 0.02, c2, { y: 0.47, z: -0.12, rx: 0.3 })
    f.box(0.035, 0.5, 0.05, C.ferro, { x: 0.21, y: 0.55, z: 0.16, rx: 0.5, metallo: 1, luce: 0.12 }); f.box(0.14, 0.03, 0.04, C.oro, { x: 0.21, y: 0.33, z: 0.04, metallo: 1 })
    bandiera(f, -0.2, 0.5, c1, -0.08)
    return f
  },
}
Object.assign(M, GENTE)
M.alfiere = M.cinghiale
M.campione = () => M.comandante(C.cremisi, C.nero)
export const SCALA_MINI = { alfiere: 0.86, cinghiale: 1.1, appiedato: 1.25, viverna: 1.05, remuto: 1, comandante: 1.12, campione: 1.2, ariete: 1.15, testuggine: 1.15, carro: 1.2, ratto: 1.25, reale: 1.4, duca: 1.15, corazza: 1.4 }
const pronte = new Map()
export function miniatura(tipo) {
  if (!pronte.has(tipo)) pronte.set(tipo, M[tipo]().geo(0.3, 0.25))
  return pronte.get(tipo)
}
