import { CARTE, DONI, adatta } from '../dati/consiglio'
import { NEMICI } from '../dati/nemici'
import { mescola, tira } from './caso'
import { fotografa } from './deposito'
import { agisconoTorri, muoviColpi } from './torri'
import { metti } from './danno'
import { passaImprevisti } from './imprevisti'
import { passaLeve } from './leve'
import { muoviNemici } from './nemici'
import { giudizio, insorgi, passaAgguati } from './feudi'
import { briganti, congeda, converti } from './ospiti'
import { passaSalute } from './salute'
import { passaTrappole } from './trappole'
import { arrivi, leggi } from './ondate'
import { muoviSoldati, schiera } from './soldati'
import { ATTESA, preparaOndata, rendita, ricalcola, scala, totale, vietate } from './stato'

export const DT = 1 / 30
export const PREMIO_SUBITO = 25

/** Chiamare con i nemici ancora in campo paga di più: è il rischio più grande. A campo vuoto, una moneta per ogni secondo risparmiato. */
export const premio = S => (S.ondata === 0 ? 0 : S.campoVuoto ? Math.floor(S.conto ?? 0) : PREMIO_SUBITO)
export const puoiChiamare = S => !S.esito && !S.carta && !S.coda.length && S.ondata < totale(S)

export function chiama(S) {
  if (!puoiChiamare(S)) return false
  // La foto prima del premio: riprendere da qui non deve pagarlo due volte.
  const extra = premio(S)
  if (S.campoVuoto) fotografa(S)
  S.oro += extra
  S.ondata++
  if (S.mappa.cambia?.ondata === S.ondata) S.ev.push({ t: 'cambia' })
  S.bonus = S.bonus.filter(b => b.fino === null || b.fino >= S.ondata)
  ricalcola(S)
  if (S.ondata > 1) S.oro += rendita(S)
  S.scala = scala(S)
  congeda(S)
  for (const t of S.torri) { t.nuova = false; if (t.strada) schiera(S, t) }
  S.coda = arrivi(S.prossime, S.t + 0.5)
  // La fase cambia prima degli ospiti: chi arriva adesso resta per questa ondata, non anche per la prossima.
  S.inizio = S.t; S.campoVuoto = false; S.conto = null; S.fase = 'ondata'
  if (S.mappa.regno) { insorgi(S); briganti(S); converti(S) }
  S.ev.push({ t: 'ondata', n: S.ondata, boss: S.coda.some(a => NEMICI[a.tipo].boss) })
  preparaOndata(S)
  return true
}

/** Un trentesimo di secondo di guerra. */
export function passo(S, dt = DT) {
  if (S.esito || S.carta) return
  S.t += dt
  S.scala ??= scala(S)
  passaLeve(S, dt)
  while (S.coda.length && S.coda[0].quando <= S.t) { const a = S.coda.shift(); metti(S, a.tipo, a.strada) }
  if (S.fase === 'ondata') passaImprevisti(S, dt)
  if (S.agguati.length) passaAgguati(S)
  muoviSoldati(S, dt)
  if (S.mappa.regno) { passaSalute(S, dt); passaTrappole(S, dt) }
  muoviNemici(S, dt)
  agisconoTorri(S, dt)
  muoviColpi(S, dt)
  if (S.nemici.some(n => n.morto)) S.nemici = S.nemici.filter(n => !n.morto)
  if (S.mura <= 0) { S.esito = 'persa'; S.ev.push({ t: 'persa' }); return }
  if (S.fase === 'ondata' && !S.coda.length && !S.nemici.length && !S.evento && !S.agguati.length) finita(S)
  else if (S.fase === 'attesa' && S.conto !== null) { S.conto -= dt; if (S.conto <= 0) chiama(S) }
}

function finita(S) {
  S.campoVuoto = true; S.fase = 'attesa'
  if (S.ondata >= totale(S)) { S.esito = 'vinta'; S.ev.push({ t: 'vinta' }); return }
  S.conto = ATTESA; S.carica = null
  if (S.breve.length) { S.breve = []; ricalcola(S); S.ev.push({ t: 'schiarisce' }) }
  giudizio(S)
  S.ev.push({ t: 'respinta', n: S.ondata })
  if (S.modo === 'ferro') return
  // Chi chiama le ondate in fila non perde il Consiglio: arriva al primo momento di calma.
  const dovuti = S.mappa.notte ? Math.floor(S.ondata / 5) : (S.mappa.consigli ?? []).filter(n => n <= S.ondata).length
  if (dovuti > S.sentiti) { S.sentiti++; apriCarta(S) }
}
export function apriCarta(S) {
  if (S.mappa.notte) { S.carta = { doni: mescola(S, DONI).slice(0, 3).map(d => d.id), cambiata: false }; return }
  // Una storia cominciata ha la precedenza. Una nuova comincia solo se dopo c'è un altro Consiglio in cui finire.
  const poi = S.seguito.shift()
  if (poi) { S.carta = { id: poi.se !== null && S.mura < poi.se ? poi.no : poi.id }; return }
  const patto = S.mappa.patti?.find(id => !S.usate.includes(id))
  if (patto) { S.usate.push(patto); S.carta = { id: patto }; return }
  const buone = CARTE.filter(c => !c.seguito && (!c.regno || S.mappa.regno) && (c.id !== 'briganti' || !S.patto) && adatta(c, { no: vietate(S), leve: S.leve }) && !S.usate.includes(c.id))
  const storie = buone.filter(c => c.storia), altre = buone.filter(c => !c.storia), resta = (S.mappa.consigli ?? []).length > S.sentiti
  const c = mescola(S, resta && storie.length && tira(S) < 0.5 ? storie : altre)[0]
  if (!c) return
  S.usate.push(c.id)
  S.carta = { id: c.id }
}
/** Nemici che si aggiungono alla prossima ondata, già in vista. */
export function pronte(S, testo) { S.prossime = [...S.prossime, ...leggi(testo)] }
