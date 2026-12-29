// Dalle caselle della mappa (9 per 13) al tavolo: il centro della mappa è l'origine.
import { stradeDi, traccia, vicino } from '../motore/strade'
import { dado } from '../motore/dado'
import { areaDi } from '../dati/mappe/area'

export const LX = 9, LY = 13, BORDO = 0.75
export const X = x => x - LX / 2, Z = y => y - LY / 2
/** La lastra di una mappa: quanto è larga e lunga, e dove cade il suo centro. */
export function lastra(M) { const A = areaDi(M), w = A.x1 - A.x0 + BORDO * 2, h = A.y1 - A.y0 + BORDO * 2; return { ...A, w, h, cx: X((A.x0 + A.x1) / 2), cz: Z((A.y0 + A.y1) / 2), quanto: w * h / ((LX + BORDO * 2) * (LY + BORDO * 2)) } }
export const daX = x => x + LX / 2, daZ = z => z + LY / 2

function rumore(seme) {
  const r = dado(seme), t = Array.from({ length: 512 }, () => r())
  const q = (i, j) => t[(((i * 73) ^ (j * 151)) & 511)]
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w }
}
const liscio = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }

/** Tutto quello che si sa del terreno in un punto: quanto è alto, quanto dista la strada, l'acqua, le piazzole. */
export function creaTerreno(M) {
  const A = areaDi(M), N = rumore(M.n * 97 + 5), strade = Object.keys(M.strade).map(k => stradeDi(M)[k]), fiume = M.fiume && traccia(M.fiume)
  const costa = y => 7.95 + Math.sin(y * 0.7) * 0.28 + N(3, y * 1.4) * 0.35
  const dStrada = (x, y) => Math.min(...strade.map(s => vicino(s, x, y).lontano))
  const dFiume = (x, y) => (fiume ? vicino(fiume, x, y).lontano : 9)
  const dLago = (x, y) => (M.lago ? Math.hypot(x - M.lago[0], (y - M.lago[1]) * 0.92) - M.lago[2] - (N(x * 1.5, y * 1.5) - 0.5) * 0.3 : 9)
  const colle = (x, y) => {
    let h = 0
    for (const [px, py, alta] of M.piazzole) if (alta) h = Math.max(h, 0.42 * (1 - liscio(0.45, 0.8, Math.hypot(px - x, py - y))))
    return h
  }
  function quota(x, y) {
    const s = dStrada(x, y), bordo = Math.min(0.42, Math.max(0, Math.abs(x - 4.5) - (A.x1 - 5.3)) * 0.5 + Math.max(0, A.y0 + 1.4 - y) * 0.16)
    let libero = liscio(0.6, 1.6, s)
    for (const [px, py] of M.piazzole) libero *= liscio(0.42, 0.95, Math.hypot(px - x, py - y))
    for (const { pos: [px, py] } of M.feudi ?? []) libero *= liscio(0.8, 1.5, Math.hypot(px - x, py - y))
    libero *= liscio(1.2, 2.2, Math.hypot(x - 4.5, y - 12.2))
    let h = (N(x * 0.75, y * 0.75) * 0.42 + N(x * 2.1, y * 2.1) * 0.12 + bordo * (0.5 + N(x * 1.3 + 9, y * 1.3)) * (M.capitolo === 3 ? 1.5 : 0.8)) * libero
    h += colle(x, y) - 0.05 * (1 - liscio(0.46, 0.64, s))
    const f = dFiume(x, y)
    if (f < 0.75) h = Math.min(h, -0.3 + 0.36 * liscio(0.3, 0.75, f))
    const l = dLago(x, y)
    if (l < 0.35) h = l < 0 ? -0.045 : Math.min(h, 0.1 * l)
    // Dove la strada entra in mare c'è un molo: l'acqua si ferma ai suoi lati.
    if (M.mare) { const c = x - costa(y); if (c > -0.3) h = Math.min(h, 0.05 - 0.45 * liscio(-0.3, 0.4, c) * liscio(0.6, 0.76, s)) }
    return h
  }
  return { quota, dStrada, dFiume, dLago, costa, N, fiume, strade }
}
