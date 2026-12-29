// Quello che si costruisce per governare: l'accampamento, le trappole, e le opere che compaiono nei villaggi.
import { C } from '../../arte/colori'
import { forma } from '../forma'

export function campo(liv, zoccolo) {
  const f = forma(), n = liv > 1 ? 14 : 10
  zoccolo(f, liv)
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.283; if (Math.abs(a - Math.PI) < 0.32) continue; f.cono(0.035, liv > 1 ? 0.34 : 0.26, 5, i % 2 ? C.legno : C.legnoC, { x: Math.sin(a) * 0.42, z: Math.cos(a) * 0.42, y: 0.22, rx: Math.cos(a) * 0.2, rz: -Math.sin(a) * 0.2 }) }
  f.cono(0.2, 0.32, 6, C.panna, { x: -0.1, y: 0.27, z: 0.05 }); f.cono(0.205, 0.08, 6, C.rovere, { x: -0.1, y: 0.15, z: 0.05 }); f.box(0.08, 0.14, 0.02, C.legnoS, { x: -0.1, y: 0.17, z: 0.21, rx: -0.45 })
  if (liv > 1) f.cono(0.14, 0.24, 6, C.panna, { x: 0.2, y: 0.23, z: -0.12 })
  f.cil(0.07, 0.08, 0.03, 7, C.pietraS, { x: 0.19, y: 0.12, z: 0.18 }); f.cono(0.045, 0.13, 5, C.fuoco, { x: 0.19, y: 0.19, z: 0.18, luce: 2.2 })
  f.cil(0.013, 0.013, 0.7, 5, C.legnoS, { x: -0.1, y: 0.62, z: 0.05 }); f.sagoma([[0, 0], [0.24, 0.03], [0.18, 0.09], [0.24, 0.16], [0, 0.17]], 0.012, C.rovere, { x: -0.09, y: 0.78, z: 0.05 }); f.sfera(0.024, C.oro, { x: -0.1, y: 0.98, z: 0.05, metallo: 1 }, 0)
  return { fisso: f.geo(), alto: 0.9 }
}
export const TRAPPOLE = {
  pali() { const f = forma(); f.cil(0.4, 0.34, 0.03, 12, '#1a120d', { y: 0.012 }); f.anello(0.4, 0.04, '#6b4a2f', { y: 0.02, rx: Math.PI / 2 }, 16); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 0.1 + (i % 3) * 0.09 : 0; f.cono(0.032, 0.3, 5, C.legnoC, { x: Math.sin(a) * q, z: Math.cos(a) * q, y: 0.14, rx: Math.cos(a) * 0.25, rz: -Math.sin(a) * 0.25 }) } return f },
  pece() { const f = forma(); f.sfera(0.44, '#0e0b0d', { y: 0.005, s: [1.15, 0.05, 0.95], metallo: 0.5 }, 2); f.sfera(0.2, '#0e0b0d', { x: 0.35, y: 0.005, z: 0.22, s: [1, 0.09, 1], metallo: 0.5 }, 1); for (const [x, z] of [[-0.42, -0.16], [0.36, -0.3]]) { f.cil(0.075, 0.065, 0.15, 8, C.legnoS, { x, z, y: 0.08 }); f.cil(0.06, 0.06, 0.01, 8, C.fuoco, { x, z, y: 0.16, luce: 0.7 }) } return f },
}
export const OPERE = {
  pozzo() { const f = forma(); f.cil(0.12, 0.13, 0.13, 10, C.pietraC, { y: 0.065 }); f.cil(0.09, 0.09, 0.01, 10, '#3f8fae', { y: 0.132 }); for (const x of [-0.11, 0.11]) f.box(0.025, 0.3, 0.025, C.legnoS, { x, y: 0.2 }); f.falde(0.32, 0.12, 0.24, C.tetto, { y: 0.34 }); return f },
  granaio() { const f = forma(); f.box(0.34, 0.24, 0.26, '#a5452f', { y: 0.12 }); f.falde(0.4, 0.2, 0.32, C.paglia, { y: 0.23 }); f.box(0.13, 0.16, 0.02, C.panna, { y: 0.08, z: 0.135 }); f.cil(0.07, 0.07, 0.36, 9, C.legnoC, { x: 0.25, y: 0.18 }); f.cono(0.09, 0.1, 9, C.paglia, { x: 0.25, y: 0.41 }); return f },
  ospedale() { const f = forma(); f.box(0.42, 0.24, 0.26, '#f3ecdc', { y: 0.12 }); f.falde(0.48, 0.16, 0.33, C.tettoV, { y: 0.23 }); f.box(0.12, 0.4, 0.12, '#f3ecdc', { x: -0.24, y: 0.2 }); f.cono(0.1, 0.18, 4, C.tettoV, { x: -0.24, y: 0.49, ry: 0.78 }); for (const x of [-0.08, 0.05, 0.17]) f.box(0.05, 0.08, 0.02, '#7ef0a0', { x, y: 0.13, z: 0.132, luce: 0.7 }); return f },
}
/** Lo stendardo del villaggio: bianco, lo tinge il consenso. */
export function stendardo() { const f = forma(); f.sagoma([[0, 0], [0.5, 0.04], [0.4, 0.17], [0.5, 0.32], [0, 0.34]], 0.02, '#ffffff', { y: 0.72 }); return f }
export function asta() { const f = forma(); f.cil(0.09, 0.12, 0.08, 8, C.pietraS, { y: 0.04 }); f.cil(0.018, 0.022, 1.1, 6, C.legnoS, { y: 0.55 }); f.sfera(0.04, C.oro, { y: 1.12, metallo: 1 }, 0); return f }
