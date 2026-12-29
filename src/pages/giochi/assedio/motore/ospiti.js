// Chi combatte con noi per poco: reclute, briganti pagati, scorta del Re, convertiti. Sono squadre vere, con una data di partenza.
import { TORRI } from '../dati/torri'
import { tira, uno } from './caso'
import { muovi } from './feudi'
import { postiStrada, posto, squadraVicina } from './schieramento'
import { schiera } from './soldati'

export const RICHIAMI = 2, PREZZO_RICHIAMO = 5
/** Il tratto libero più vicino, mai a ridosso dell'ingresso. */
const libero = (S, x, y) => postiStrada(S).map(p => posto(S, p.x, p.y)).filter(q => q && q.d > 3 && !squadraVicina(S, q)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]

export function ospita(S, tipo, ondate, dove = S.comandante) {
  const q = libero(S, dove.x, dove.y)
  if (!q) return null
  const t = { id: S.id++, p: null, tipo, ...q, alta: false, liv: 1, ramo: null, speso: 0, pronta: 0, fuoco: 0, ang: Math.PI / 2, nuova: false, mira: null, fino: (S.fase === 'attesa' ? S.ondata : S.ondata - 1) + ondate }
  S.torri.push(t); schiera(S, t)
  S.ev.push({ t: 'ospiti', tipo, a: t.id, x: q.x, y: q.y })
  return t
}
export const puoiRichiamare = S => !S.esito && S.richiami > 0 && !S.torri.some(t => t.tipo === 'reclute')
/** Alle armi: sei uomini vicino al Comandante, per due ondate. I campi restano vuoti, e nei feudi se ne ricordano. */
export function richiama(S) {
  if (!puoiRichiamare(S) || !ospita(S, 'reclute', 2)) return false
  S.richiami--
  for (const f of S.feudi) muovi(f, -PREZZO_RICHIAMO)
  return true
}
export function congeda(S) {
  const via = S.torri.filter(t => TORRI[t.tipo].ospite && t.fino < S.ondata)
  if (!via.length) return
  S.torri = S.torri.filter(t => !via.includes(t))
  S.soldati = S.soldati.filter(u => !via.some(t => t.id === u.torre))
}
/** A ogni ondata i briganti decidono: chi è pagato viene più o meno una volta su due, chi non lo è assale una volta su tre. */
export function briganti(S) {
  const s = Object.keys(S.mappa.strade).filter(k => k !== S.mappa.cambia?.apre || S.ondata >= S.mappa.cambia.ondata)
  if (S.patto > 0 && tira(S) < 0.55) ospita(S, 'masnada', 1)
  if (S.patto < 0 && tira(S) < 0.34) S.agguati.push({ quando: S.t + 5 + tira(S) * 5, tipo: 'brigante', strada: uno(S, s), quanti: 3 + Math.round(S.ondata / 3) })
}
/** Col predicatore dalla nostra, metà dei Velati in arrivo cambia parte. */
export function converti(S) {
  if (!S.velo) return
  let i = 0
  const prima = S.coda.length
  S.coda = S.coda.filter(a => a.tipo !== 'velato' || i++ % 2 === 0)
  if (S.coda.length < prima) ospita(S, 'convertiti', 1)
}
