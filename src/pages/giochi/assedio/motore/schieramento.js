// Dove si può mettere una squadra: un punto della strada, coi suoi uomini in riga da un bordo all'altro.
import { sullaStrada, verso, dove } from './strade'

export const SPAZIO = 0.75
const LARGA = 0.36

/** Il punto della strada più vicino a dove si è toccato, o niente se è fuori strada, all'ingresso o contro il castello. */
export function posto(S, x, y) {
  const v = sullaStrada(S.mappa, x, y), s = S.strade[v.strada]
  if (v.lontano > 0.75 || s.lung < 4) return null
  const d = Math.min(s.lung - 1.3, Math.max(1.7, v.d)), p = dove(s, d), w = verso(s, d)
  return Math.hypot(p.x - x, p.y - y) > 1.1 ? null : { x: p.x, y: p.y, strada: v.strada, d, nx: -w.y, ny: w.x }
}
export const squadraVicina = (S, q, tranne = null) => S.torri.find(t => t.strada && t.id !== tranne && Math.hypot(t.x - q.x, t.y - q.y) < SPAZIO) ?? null
/** Il punto di strada libero più vicino: serve a chi cerca i fanti toccando una piazzola. */
export const postoVicino = (S, x, y) => postiStrada(S).map(p => posto(S, p.x, p.y)).filter(q => q && !squadraVicina(S, q)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null
/** Il posto di ognuno nella riga. */
export function riga(t, i, quanti) {
  const o = quanti < 2 ? 0 : (i / (quanti - 1) - 0.5) * 2 * LARGA
  return { x: t.x + t.nx * o, y: t.y + t.ny * o }
}
/** I posti sulla strada già pronti, uno ogni casella: servono ai difensori automatici. */
export function postiStrada(S) {
  const out = []
  for (const k of Object.keys(S.mappa.strade)) for (let d = 2; d < S.strade[k].lung - 1.3; d += 0.9) { const p = dove(S.strade[k], d); if (!out.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.8)) out.push(p) }
  return out
}
