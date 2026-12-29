// Semina le piazzole: ovunque ci sia posto fra strada, acqua, leve e castello. Il risultato va in dati/mappe/piazzole.js.
import { CAMPAGNA, NOTTI } from '../dati/mappe'
import { areaDi } from '../dati/mappe/area'
import { stradeDi, traccia, vicino } from '../motore/strade'

// Dalla strada quanto basta perché la torre non ci stia sopra; fra loro quanto basta a un dito su uno schermo da 320.
export const DALLA_STRADA = 0.92, FRA_LORO = 1.02, SCHIACCIA = 0.8

export function semina(M) {
  const S = stradeDi(M), A = areaDi(M), passo = M.area ? 1.16 : FRA_LORO, vie = Object.keys(M.strade), fiume = M.fiume && traccia(M.fiume)
  const strada = (x, y) => Math.min(...vie.map(k => vicino(S[k], x, y).lontano))
  const libera = (x, y) => Math.hypot(x - 4.5, y - 12.3) > 1.8 && (!fiume || vicino(fiume, x, y).lontano > 1) && (!M.lago || Math.hypot(x - M.lago[0], y - M.lago[1]) > M.lago[2] + 0.45) && (!M.mare || x < 7.2)
    && !(M.feudi ?? []).some(f => Math.hypot(f.pos[0] - x, f.pos[1] - y) < 1.25) && !(M.leve ?? []).some(l => Math.hypot(l.pos[0] - x, l.pos[1] - y) < 1)
  const buoni = []
  for (let y = A.y0 + 0.8; y <= 12; y += 0.1) for (let x = A.x0 + 0.6; x <= A.x1 - 0.59; x += 0.1) { const d = strada(x, y); if (d >= DALLA_STRADA && d < 2.5 && libera(x, y)) buoni.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, d }) }
  const prese = [], lontana = q => prese.every(p => Math.hypot(p.x - q.x, (p.y - q.y) * SCHIACCIA) >= passo)
  // I rialzi restano dov'erano, o lì vicino. Poi si riempie, partendo da chi è più a ridosso della strada.
  for (const [x, y, alta] of M.piazzole) if (alta) { const q = buoni.filter(lontana).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (q) prese.push({ ...q, alta }) }
  for (const q of buoni.sort((a, b) => Math.round(a.d * 4) - Math.round(b.d * 4) || a.y - b.y || a.x - b.x)) if (lontana(q)) prese.push(q)
  return prese.sort((a, b) => a.y - b.y || a.x - b.x).map(({ x, y, alta }) => (alta ? [x, y, alta] : [x, y]))
}
export const testo = () => `// Le piazzole: x, y e «alta» per quelle sul rialzo, che vedono più lontano. Le scrive prove/semina.mjs.\nexport const PIAZZOLE = {\n${[...CAMPAGNA, ...NOTTI].map(M => `  ${M.id}: ${JSON.stringify(semina(M)).replaceAll('"', "'").replaceAll(',', ', ')},`).join('\n')}\n}\n`
