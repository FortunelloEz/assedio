// I pezzi con cui si fa un uomo: li usano tutte le miniature.
import { C } from '../../arte/colori'

export const gambe = (f, c, h = 0.15, l = 0.055) => { f.box(0.055, h, 0.06, c, { x: -l, y: h / 2, arto: 1.1, perno: h }); f.box(0.055, h, 0.06, c, { x: l, y: h / 2, arto: -1.1, perno: h }) }
export const busto = (f, c, y = 0.24, w = 0.19, h = 0.2) => f.tronco(w, h, 0.13, 0.8, c, { y })
export const elmo = (f, y, c = C.ferroS, cresta) => { f.sfera(0.068, C.pelle, { y }); f.cil(0.045, 0.078, 0.07, 8, c, { y: y + 0.035, metallo: 0.8 }); if (cresta) f.box(0.02, 0.06, 0.13, cresta, { y: y + 0.09 }) }
export const lancia = (f, x, h = 0.6, c = C.ferro) => { f.cil(0.011, 0.011, h, 5, C.legno, { x, y: h / 2 + 0.05, z: 0.06 }); f.cono(0.027, 0.09, 4, c, { x, y: h + 0.09, z: 0.06, metallo: 1 }) }
export const bandiera = (f, x, y, c, z = -0.05) => { f.cil(0.012, 0.012, 0.6, 5, C.legnoS, { x, y: y + 0.1, z }); f.sagoma([[0, 0], [0.2, 0], [0.2, 0.22], [0.1, 0.17], [0, 0.22]], 0.012, c, { x, y: y + 0.17, z }) }
