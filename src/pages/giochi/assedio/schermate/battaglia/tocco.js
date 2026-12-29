// Che cosa ha toccato il dito. Si ragiona in pixel: una torre alta si tocca anche sul tetto.
import { posto } from '../../motore/schieramento'
import { mirabile } from '../../motore/danno'
import { NEMICI } from '../../dati/nemici'

const LARGO = 30
export function toccato(S, scena, px, punto) {
  const lontano = (x, y, alti = [0.1]) => Math.min(...alti.map(h => { const q = scena.schermo(x, y, h); return Math.hypot(q.x - px.x, q.y - px.y) }))
  const via = posto(S, punto.x, punto.y)
  const trovati = [
    ...S.torri.map(t => ({ tipo: 'torre', id: t.id, d: lontano(t.x, t.y, t.strada ? [0.1, 0.4] : [0.15, 0.5, 0.9]) - (t.fuoco > 0 || t.offesi > 0 ? 8 : 0) })),
    ...S.mappa.piazzole.map(([x, y], p) => ({ tipo: 'piazzola', p, d: lontano(x, y) })).filter(q => !S.torri.some(t => t.p === q.p)),
    ...(S.mappa.feudi ?? []).map((f, i) => ({ tipo: 'feudo', i, d: lontano(...f.pos, [0.1, 0.5]) - 4 })),
    ...S.leve.map((l, i) => ({ tipo: 'leva', i, d: lontano(...l.pos, [0.1, 0.45]) - 3 })),
    ...(S.comandante.morto > 0 ? [] : [{ tipo: 'capo', d: lontano(S.comandante.x, S.comandante.y, [0.1, 0.5]) + 5 }]),
    // I nemici si toccano per sapere chi sono, ma cedono il passo a tutto quello che si comanda.
    ...S.nemici.filter(mirabile).map(n => ({ tipo: 'nemico', di: n.tipo, strada: n.strada, d: lontano(n.x, n.y, NEMICI[n.tipo].vola ? [0.9] : [0.1, 0.4]) + 2 })),
    // La strada cede il passo a chi ci sta camminando sopra.
    ...(via ? [{ tipo: 'strada', q: via, d: Math.max(12, lontano(via.x, via.y) + 4) }] : []),
  ].filter(q => q.d < LARGO).sort((a, b) => a.d - b.d)
  return trovati[0] ?? null
}
