import { CARTE, DONI } from '../dati/consiglio'
import { TORRI, VENDITA, prossimi } from '../dati/torri'
import { mescola, tira } from './caso'
import { pronte } from './passo'
import { posto, squadraVicina } from './schieramento'
import { rischiera, schiera } from './soldati'
import { muovi } from './feudi'
import { ospita } from './ospiti'
import { molt, ricalcola, sfoltisci, vietate } from './stato'
import { sullaStrada } from './strade'

export { vietate }
export const costo = (S, tipo, base) => Math.round(base * molt(S, `costo.${tipo}`) * molt(S, 'costo'))
/** Le prime due torri uguali costano il giusto, poi ognuna sette decimi in più della precedente: una difesa di una torre sola non conviene.
 *  Salgono anche le migliorie, se no bastava costruirne due alla volta e portarle in cima. */
export const RINCARO = 0.7, RINCARO_MIGLIORIE = 0.5
export const uguali = (S, tipo) => S.torri.filter(t => t.tipo === tipo).length
export const costoTorre = (S, tipo) => Math.round(costo(S, tipo, TORRI[tipo].costo) * (1 + RINCARO * Math.max(0, uguali(S, tipo) - 1)))
export const costoMiglioria = (S, tipo, base) => Math.round(costo(S, tipo, base) * (1 + RINCARO_MIGLIORIE * Math.max(0, uguali(S, tipo) - 2)))
export const torreSu = (S, p) => S.torri.find(t => t.p === p) ?? null

/** Il rincaro detto a parole, uguale dappertutto. Niente se quel tipo non rincara. */
export function rincaro(S, tipo) {
  if (TORRI[tipo].massimo) return null
  const base = costo(S, tipo, TORRI[tipo].costo)
  return `Le prime due costano ${base} monete. Dalla terza uguale, ognuna ne costa ${Math.round(base * RINCARO)} in più della precedente, e salgono anche le migliorie. Per spendere meno, alterna i tipi.`
}
/** `p` è il numero di una piazzola per le torri, un punto della strada per le squadre. */
export function perche(S, p, tipo) {
  if (S.esito || !!TORRI[tipo].via !== (typeof p === 'object')) return 'occupata'
  if (TORRI[tipo].via ? !posto(S, p.x, p.y) || squadraVicina(S, posto(S, p.x, p.y)) : !S.mappa.piazzole[p] || torreSu(S, p)) return 'occupata'
  if (vietate(S).includes(tipo)) return 'vietata'
  if (TORRI[tipo].massimo && uguali(S, tipo) >= TORRI[tipo].massimo) return 'massimo'
  return S.oro < costoTorre(S, tipo) ? 'oro' : null
}
export function costruisci(S, p, tipo) {
  if (perche(S, p, tipo)) return null
  const via = TORRI[tipo].via, q = via && posto(S, p.x, p.y), [x, y, alta] = via ? [q.x, q.y] : S.mappa.piazzole[p], c = costoTorre(S, tipo)
  const t = { id: S.id++, p: via ? null : p, tipo, x, y, alta: alta === 'alta', liv: 1, ramo: null, speso: c, pronta: 0, fuoco: 0, ang: Math.PI / 2, nuova: S.fase === 'attesa', mira: null }
  S.oro -= c; S.conti.speso += c
  S.torri.push(t)
  if (via) { Object.assign(t, q); schiera(S, t) }
  S.ev.push({ t: 'costruita', a: t.id })
  return t
}
export function migliora(S, t, ramo = null) {
  const q = prossimi(t).find(r => r.ramo === ramo)
  if (!q || S.esito) return false
  const c = costoMiglioria(S, t.tipo, q.costo)
  if (S.oro < c) return false
  S.oro -= c; S.conti.speso += c
  t.speso += c; t.liv++; t.ramo = ramo; t.nuova = false; t.mira = null; t.raggi = []
  if (t.strada) schiera(S, t)
  S.ev.push({ t: 'migliorata', a: t.id })
  return true
}
/** Appena messa, prima dell'ondata, si toglie a prezzo pieno: un tocco sbagliato non si paga. */
export const ricavo = t => (t.nuova ? t.speso : Math.floor(t.speso * VENDITA))
export function vendi(S, t) {
  if (S.esito || !S.torri.includes(t)) return false
  S.oro += ricavo(t)
  S.torri = S.torri.filter(q => q !== t)
  S.soldati = S.soldati.filter(u => u.torre !== t.id)
  S.ev.push({ t: 'venduta', a: t.id, x: t.x, y: t.y })
  return true
}
/** Sposta una squadra in un altro punto della strada. Finché marcia non combatte. */
export function sposta(S, t, x, y) {
  const q = posto(S, x, y)
  if (!q || squadraVicina(S, q, t.id)) return false
  Object.assign(t, q)
  rischiera(S, t)
  S.ev.push({ t: 'ordine', x: q.x, y: q.y })
  return true
}
export function manda(S, x, y) {
  const v = sullaStrada(S.mappa, x, y)
  if (v.lontano > 0.9) return false
  S.comandante.meta = { x: v.x, y: v.y }
  S.ev.push({ t: 'ordine', x: v.x, y: v.y })
  return true
}
/** Il Re Muto tiene ferma una leva: toccarla manda lì il Comandante. Torna che cosa dire. */
export function libera(S, l) {
  const { morto } = S.comandante
  if (morto > 0) return { ok: false, dice: `Il Comandante è a terra, torna fra ${Math.ceil(morto)} secondi` }
  return manda(S, ...l.punto) ? { ok: true, dice: 'Il Comandante va a liberarla' } : { ok: false, dice: 'Bloccata dal Re Muto: manda lì il Comandante' }
}
/** Un tocco basta: spegne una torre che brucia, o rimette in riga una squadra offesa. */
export function spegni(S, t) {
  if (t.offesi > 0) { t.offesi = 0; S.ev.push({ t: 'ordine', x: t.x, y: t.y }); return true }
  if (!(t.fuoco > 0)) return false
  t.fuoco = 0
  S.ev.push({ t: 'spento', a: t.id })
  return true
}

export function rispondi(S, i) {
  if (!S.carta) return null
  if (S.carta.doni) {
    const d = DONI.find(q => q.id === S.carta.doni[i])
    S.carta = null
    applica(S, { ...d, per: null })
    return null
  }
  const s = CARTE.find(c => c.id === S.carta.id).scelte[i]
  if (s.oro < 0 && S.oro < -s.oro) return false
  S.carta = null
  applica(S, s)
  if (s.poi) S.seguito.push({ id: s.poi, no: s.senno ?? s.poi, se: s.senno ? S.mura : null })
  if (s.rischio && tira(S) < s.rischio[0]) { applica(S, s.rischio[1]); return s.rischio[1].dice }
  return null
}
export function altriDoni(S) {
  if (!S.carta?.doni || S.carta.cambiata) return
  S.carta = { doni: mescola(S, DONI.filter(d => !S.carta.doni.includes(d.id))).slice(0, 3).map(d => d.id), cambiata: true }
}
function applica(S, e) {
  if (e.oro) S.oro += e.oro
  if (e.mura) S.mura = Math.max(1, Math.min(S.muraMax + Math.max(0, e.mura), S.mura + e.mura))
  if (e.k) { S.bonus.push({ k: e.k, fino: e.per ? S.ondata + e.per : null }); ricalcola(S) }
  if (e.nemici) pronte(S, e.nemici)
  if (e.patto) S.patto = e.patto
  if (e.velo) S.velo = true
  if (e.consenso) for (const f of S.feudi) muovi(f, e.consenso)
  if (e.calma) muovi([...S.feudi].sort((a, b) => a.consenso - b.consenso)[0], e.calma)
  if (e.ospite) ospita(S, ...e.ospite)
  if (e.tregua) { S.tregua = { quota: e.tregua[0], fino: S.ondata + e.tregua[1] }; S.prossime = sfoltisci(S.prossime, e.tregua[0]) }
}
