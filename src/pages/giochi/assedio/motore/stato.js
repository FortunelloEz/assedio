import { COMANDANTE, NEMICI } from '../dati/nemici'
import { ammesso, giuramento } from '../dati/giuramenti'
import { IMPREVISTI } from '../dati/imprevisti'
import { MAPPA } from '../dati/mappe'
import { TORRI } from '../dati/torri'
import { entrate, furto } from '../dati/feudi'
import { mescola, tira } from './caso'
import { leggi, ondataNotte } from './ondate'
import { stradeDi } from './strade'

export const MODI = {
  storia: { nome: 'Racconto', dice: 'Per vedere le mappe. Vale al massimo una stella.', vita: 0.62, oro: 1.25 },
  guerra: { nome: 'Guerra', dice: 'Il gioco com’è pensato. Ogni tanto si perde.', vita: 1, oro: 1 },
  ferro: { nome: 'Di ferro', dice: 'Una sola pietra di mura, niente mulini, niente consiglio.', vita: 1.06, oro: 1.1 },
}
/** Le torri che qui non si possono costruire. */
export const vietate = S => Object.keys(TORRI).filter(t => TORRI[t].ospite || (TORRI[t].regno && !S.mappa.regno?.includes(t)) || (S.modo === 'ferro' && t === 'mulino') || !!S.mappa.senza?.includes(t))
export const MURA = 12, ATTESA = 14

export function nuova({ mappa, modo = 'guerra', giuramenti = [], seme = 1 }) {
  const M = MAPPA[mappa], D = MODI[modo]
  const S = {
    v: 1, mappa: M, modo, giuramenti, seme, dado: seme | 0, strade: stradeDi(M),
    t: 0, id: 1, ondata: 0, fase: 'attesa', conto: null, campoVuoto: true, esito: null,
    oro: 0, mura: 0, muraMax: 0, torri: [], nemici: [], soldati: [], colpi: [], zone: [], coda: [], ev: [],
    leve: (M.leve ?? []).map(l => ({ ...l, pronta: 0, attiva: 0, muta: 0 })),
    comandante: null, bonus: [], mk: {}, sorte: [], evento: null, carica: null, breve: [], carta: null, usate: [], aperta: false,
    conti: { uccisi: 0, passati: {}, riprese: 0, speso: 0, leve: 0, combo: 0, danni: {} }, prossime: [], sentiti: 0, seguito: [],
    // Il regno: vuoto fuori dai feudi.
    trappole: [], agguati: [], opere: [], corruzione: 0, legge: null, patto: 0, velo: false, tregua: null, richiami: M.regno ? 2 : 0, sfondate: {},
    feudi: (M.feudi ?? []).map(({ nome, strada, consenso }) => ({ nome, strada, consenso, opere: {}, spiata: -1, mossa: 0 })),
  }
  for (const id of giuramenti) { const g = giuramento(id); if (g && ammesso(g, modo)) S.bonus.push({ k: g.k, fino: null }) }
  ricalcola(S)
  S.muraMax = S.mura = modo === 'ferro' ? 1 : MURA + somma(S, '+mura')
  S.oro = Math.round(M.oro * D.oro) + somma(S, '+oro')
  const c = M.raduno ?? [4.5, 10.6]
  S.comandante = { id: 'C', x: c[0], y: c[1], meta: { x: c[0], y: c[1] }, vita: 0, vitaMax: 0, morto: 0, colpo: 0, prede: [] }
  S.comandante.vita = S.comandante.vitaMax = vitaComandante(S)
  preparaSorte(S)
  preparaOndata(S)
  return S
}
export const totale = S => (S.mappa.notte ? Infinity : S.mappa.ondate.length)

export function ricalcola(S) {
  const mk = {}
  for (const b of [...S.bonus, ...(S.breve ?? [])]) for (const [k, v] of Object.entries(b.k)) mk[k] = k[0] === '+' ? (mk[k] ?? 0) + v : (mk[k] ?? 1) * v
  S.mk = mk
}
export const molt = (S, k) => S.mk[k] ?? 1
export const somma = (S, k) => S.mk[k] ?? 0
export const vitaComandante = S => Math.round(COMANDANTE.vita * COMANDANTE.cresce[S.mappa.capitolo] * molt(S, 'vita.comandante'))

// Quando capitano gli imprevisti: si decide all'inizio, al massimo uno per ondata, mai nella prima. Nell'ultima solo chi aiuta.
function preparaSorte(S) {
  const pozzo = S.mappa.imprevisti ?? []
  if (!pozzo.length || S.mappa.notte) return
  const fine = S.mappa.ondate.length
  let giro = mescola(S, pozzo)
  for (let n = 2; n <= fine; n += tira(S) < 0.35 ? 2 : 1) {
    if (n === fine) giro = mescola(S, pozzo.filter(k => IMPREVISTI[k].aiuta))
    else if (!giro.length) giro = mescola(S, pozzo)
    if (giro.length) S.sorte.push({ ondata: n, tipo: giro.pop(), dopo: 4 + tira(S) * 6 })
  }
}
export function preparaOndata(S) {
  const n = S.ondata + 1
  if (S.mappa.notte) {
    S.prossime = leggi(ondataNotte(S, n))
    if (n > 2 && tira(S) < 0.4) S.sorte = [{ ondata: n, tipo: S.mappa.imprevisti[Math.floor(tira(S) * S.mappa.imprevisti.length)], dopo: 6 }]
  } else S.prossime = n <= S.mappa.ondate.length ? leggi(S.mappa.ondate[n - 1]) : []
  if (S.tregua && S.tregua.fino >= n) S.prossime = sfoltisci(S.prossime, S.tregua.quota)
}
/** In tregua arrivano in meno. I capi non firmano niente. */
export const sfoltisci = (gruppi, quota) => gruppi.map(g => (NEMICI[g.tipo].boss ? g : { ...g, quanti: Math.max(1, Math.round(g.quanti * (1 - quota))) }))
/** Quanta vita hanno i nemici adesso, rispetto alle tabelle. */
export function scala(S) {
  const n = Math.max(1, S.ondata)
  const cresce = S.mappa.notte ? 0.9 * 1.075 ** (n - 1) : S.mappa.k * (1 + (S.mappa.sale ?? 0.14) * (n - 1))
  return cresce * MODI[S.modo].vita * molt(S, 'vitaNemici')
}
export function rendita(S) {
  if (molt(S, 'rendita') === 0) return 0
  const mulini = S.torri.reduce((s, t) => s + (t.tipo === 'mulino' ? [0, 20, 42][t.liv] : 0), 0)
  const tutto = Math.round((S.mappa.rendita + S.ondata * 3) * MODI[S.modo].oro * molt(S, 'rendita')) + somma(S, '+rendita') + mulini + entrate(S.feudi)
  return Math.max(0, Math.round(tutto * (1 - furto(S.corruzione))))
}
export function stelle(S) {
  if (S.esito !== 'vinta') return 0
  if (S.modo === 'storia') return 1
  const q = S.mura / S.muraMax
  return Math.min(q >= 0.8 ? 3 : q >= 0.45 ? 2 : 1, S.conti.riprese ? 2 : 3)
}
