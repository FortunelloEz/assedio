// Difensori automatici: giocano una mappa intera senza schermo e dicono se la difficoltà è giusta.
import { CARTE } from '../dati/consiglio'
import { NEMICI } from '../dati/nemici'
import { TORRI, prossimi } from '../dati/torri'
import { costoMiglioria, costruisci, manda, migliora, perche, rispondi, spegni, torreSu, vietate } from '../motore/comandi'
import { dado } from '../motore/dado'
import { inVolo, mancano, mirabile, travolge } from '../motore/danno'
import { chiama, passo } from '../motore/passo'
import { levaPronta, sottoLeva, tiraLeva } from '../motore/leve'
import { MAPPA } from '../dati/mappe'
import { stradeDi, vicino } from '../motore/strade'
import { nuova, stelle } from '../motore/stato'
import { cieloScoperto, copre } from '../motore/cielo'
import { postiStrada, squadraVicina } from '../motore/schieramento'
import { alleArmi, governa, insidia, maestri } from './governo'

export { dado }
/** Un piano è una lista di passi [posto, tipo] o [posto, ramo]: si comprano in ordine, appena c'è l'oro.
 *  Il posto è il numero di una piazzola, o da STRADA in su un punto della strada. */
export const STRADA = 100
const viaDi = tipo => !!TORRI[tipo]?.via
const puntiDi = new Map()
export function punti(id) {
  if (!puntiDi.has(id)) puntiDi.set(id, postiStrada({ mappa: MAPPA[id], strade: stradeDi(MAPPA[id]) }))
  return puntiDi.get(id)
}
export function gioca(id, piano, { modo = 'guerra', seme = 7, sveglio = true, mani = sveglio, regna = sveglio, giuramenti = [], finoA = Infinity, vedi } = {}) {
  const S = nuova({ mappa: id, modo, giuramenti, seme })
  let q = 0, tic = 0
  // Chi legge l'avviso degli stormi mette torri sotto la rotta prima di tutto il resto.
  const guarda = () => {
    const [r] = cieloScoperto(S)
    if (!r) return true
    const p = S.mappa.piazzole.findIndex(([x, y, alta], i) => !torreSu(S, i) && copre(S, { tipo: 'arcieri', liv: 1, ramo: null, x, y, alta: alta === 'alta' }, r))
    return p < 0 || !!costruisci(S, p, 'arcieri')
  }
  const compra = () => {
    if (sveglio && !guarda()) return
    while (q < piano.length) {
      const [n, cosa] = piano[q], p = n < STRADA ? n : punti(id)[n - STRADA], t = n < STRADA ? torreSu(S, n) : squadraVicina(S, p)
      if (!t && !TORRI[cosa]) { q++; continue }
      if (!t) { const no = perche(S, p, cosa); if (no === 'oro') return; if (!no) costruisci(S, p, cosa); q++; continue }
      const s = prossimi(t).find(r => r.ramo === (t.liv === 2 ? cosa : null))
      if (!s) { q++; continue }
      if (S.oro < costoMiglioria(S, t.tipo, s.costo)) return
      migliora(S, t, s.ramo); q++
    }
  }
  if (regna) governa(S)
  compra(); chiama(S)
  while (!S.esito && S.t < 1500 && S.ondata <= finoA) {
    passo(S); S.ev.length = 0
    if (S.carta) { if (S.carta.doni || rispondi(S, S.oro > 120 || (CARTE.find(c => c.id === S.carta.id).scelte[0].oro ?? 0) >= 0 ? 0 : 1) === false) rispondi(S, S.carta?.doni ? 0 : 1) }
    if (tic++ % 15) continue
    if (regna && S.mappa.regno) governa(S)
    compra()
    if (regna && S.mappa.regno) { alleArmi(S); insidia(S, punti(id)) }
    if (regna && q >= piano.length) maestri(S)
    if (mani) for (const t of S.torri) if ((t.fuoco > 0 && t.fuoco < 9) || (t.offesi > 0 && t.offesi < 7.5)) spegni(S, t)
    if (sveglio) { capo(S); leve(S) }
    vedi?.(S)
  }
  return { S, vinta: S.esito === 'vinta', mura: S.mura, stelle: stelle(S), ondata: S.ondata, t: S.t, voto: S.esito === 'vinta' ? 1000 + S.mura * 10 + S.oro / 100 : S.ondata * 40 + S.conti.uccisi / 10 }
}
function capo(S) {
  const muta = S.leve.find(l => l.muta > 3)
  if (muta) return manda(S, ...muta.punto)
  const g = S.nemici.filter(n => mirabile(n) && !inVolo(n) && !travolge(n) && mancano(S, n) < 7 && !n.preso).sort((a, b) => mancano(S, a) - mancano(S, b))[0]
  if (!g) return manda(S, ...(S.mappa.raduno))
  const s = S.strade[g.strada], i = Math.min(s.px.length - 6, Math.round((g.d + 0.8) * 10))
  return manda(S, s.px[i], s.py[i])
}
/** Usa le leve come chi ha letto che cosa fanno: aspetta il gruppo, il ponte prima della chiusa, la balista quando la Viverna prende fiato. */
function leve(S) {
  const ponte = S.leve.find(l => l.tipo === 'ponte'), viverna = S.nemici.find(n => n.tipo === 'viverna')
  S.leve.forEach((l, i) => {
    if (!levaPronta(l)) return
    const presi = sottoLeva(S, l), grossi = q => q.some(n => n.tipo === 'ariete' || NEMICI[n.tipo].boss)
    if (l.tipo === 'balista') { if (presi.length && (viverna ? viverna.mira : presi[0].vita > 300)) tiraLeva(S, i); return }
    if (l.tipo === 'cancello') { if (S.nemici.filter(n => mirabile(n) && l.da.includes(n.strada) && Math.abs(vicino(S.strade[n.strada], ...l.punto).d - n.d - 1) < 1).length >= 3) tiraLeva(S, i); return }
    if (l.tipo === 'diga' || l.tipo === 'frana') { const fermi = presi.filter(n => n.fermato > 0).length; if (fermi >= 3 || (fermi && grossi(presi)) || (l.tipo === 'frana' && grossi(presi)) || presi.length >= (ponte && levaPronta(ponte) ? 6 : 4)) tiraLeva(S, i); return }
    if (l.tipo === 'tronchi' || l.tipo === 'botti') { if (presi.length >= (ponte && levaPronta(ponte) ? 5 : 3) || grossi(presi)) tiraLeva(S, i); return }
    const qui = S.nemici.filter(n => mirabile(n) && !NEMICI[n.tipo].vola && Math.hypot(n.x - l.punto[0], n.y - l.punto[1]) < 1.3)
    if (qui.length >= 4 || qui.some(n => n.fase === 'carica') || (l.tipo === 'ponte' && S.nemici.some(n => n.fase === 'carica' && Math.hypot(n.x - l.punto[0], n.y - l.punto[1]) < 3)) || (grossi(qui) && !qui.some(n => n.tipo === 'cinghiale' && n.fase !== 'piedi'))) tiraLeva(S, i)
  })
}

const PESI = { arcieri: 4, mangano: 3, brina: 2, specchio: 3, mulino: 0.7, fanti: 2.4, scudati: 1.6, tiratori: 1.6, campo: 0.6, spedalieri: 0.9, reali: 1 }
const pesca = (r, pesi) => { let q = r() * Object.values(pesi).reduce((a, b) => a + b, 0); for (const [k, v] of Object.entries(pesi)) if ((q -= v) <= 0) return k; return Object.keys(pesi)[0] }
const strette = new Map()
/** Quanta strada vede ogni piazzola: chi gioca guarda le curve, non mette le torri a caso. */
function vista(id) {
  if (!strette.has(id)) { const M = MAPPA[id], S = stradeDi(M), su = Object.keys(M.strade).flatMap(k => S[k].px.map((x, i) => [x, S[k].py[i]]).filter((_, i) => i % 3 === 0)); strette.set(id, M.piazzole.map(([x, y]) => su.filter(([a, b]) => Math.hypot(a - x, b - y) < 2.3).length)) }
  return strette.get(id)
}
/** Le piazzole nell'ordine in cui le prenderebbe una persona: prima quelle che vedono più strada, con un po' di fantasia. */
const perPiazzola = (id, r) => vista(id).map((v, i) => [i, v * (0.55 + r() * 0.9)]).sort((a, b) => a[1] - b[1]).map(([i]) => i)
/** I posti sulla strada: né addosso all'ingresso né sotto le mura. */
const perStrada = (id, r) => punti(id).map((p, i) => [i + STRADA, r() + (p.y > 3 && p.y < 10.5 ? 1 : 0)]).sort((a, b) => a[1] - b[1]).map(([i]) => i)

/** Un piano sensato ma pescato a caso: si costruisce un po' e si migliora un po'. */
export function pianoSensato(id, r, modo = 'guerra', libero = 0.55) {
  const no = vietate({ mappa: MAPPA[id], modo }), pesi = Object.fromEntries(Object.entries(PESI).filter(([t]) => !no.includes(t)))
  const posti = perPiazzola(id, r), via = perStrada(id, r), su = [], out = []
  while (out.length < 34 && su.length < 16) {
    const alzabili = su.filter(t => t.liv < 3 && !(TORRI[t.tipo].quieto && t.liv === 2))
    if (su.length < 3 || r() < libero || !alzabili.length) {
      const tipo = pesca(r, pesi), da = viaDi(tipo) ? via : posti
      if (!da.length) continue
      const t = { p: da.pop(), tipo, liv: 1 }
      su.push(t); out.push([t.p, tipo])
    } else { const t = alzabili[Math.floor(r() * alzabili.length)]; t.liv++; out.push([t.p, t.liv === 3 ? (r() < 0.5 ? 'a' : 'b') : 'su']) }
  }
  return out
}
export function pianoCaso(id, r) {
  const M = MAPPA[id], no = vietate({ mappa: M, modo: 'guerra' }), tipi = Object.keys(TORRI).filter(t => !no.includes(t)), out = []
  for (let i = 0; i < 40; i++) { const tipo = tipi[Math.floor(r() * tipi.length)], p = viaDi(tipo) ? STRADA + Math.floor(r() * punti(id).length) : Math.floor(r() * M.piazzole.length); out.push([p, out.some(o => o[0] === p) ? 'ab'[Math.floor(r() * 2)] : tipo]) }
  return out
}
/** Due posti alla volta, portati in cima prima di passare oltre. `tipoDi(i)` dice che cosa va nel posto i. */
function ordinato(id, r, quanti, tipoDi, ramoDi) {
  const posti = perPiazzola(id, r), via = perStrada(id, r), presi = [], out = []
  for (let i = 0; i < quanti; i++) {
    const tipo = tipoDi(i), p = (viaDi(tipo) ? via : posti).pop()
    if (p === undefined) break
    presi.push(p); out.push([p, tipo])
    if (i % 2) out.push([presi[i - 1], 'su'], [p, 'su'], [presi[i - 1], ramoDi()], [p, ramoDi()])
  }
  return out
}
/** Una torre sola dappertutto. */
export const pianoSolo = (id, tipo, ramo, r) => ordinato(id, r, 12, () => tipo, () => ramo)
/** Una difesa come si deve: chi ferma, chi tira, tutto diverso. */
export function pianoMisto(id, r, modo = 'guerra') {
  const no = vietate({ mappa: MAPPA[id], modo }), caso = l => l.filter(t => !no.includes(t)).sort(() => r() - 0.5), torri = caso(['arcieri', 'mangano', 'brina', 'specchio']), squadre = caso(['fanti', 'scudati', 'tiratori'])
  return ordinato(id, r, 12, i => (i % 3 === 1 ? squadre[((i - 1) / 3) % 3] : torri[(i - Math.floor((i + 1) / 3)) % torri.length]), () => (r() < 0.5 ? 'a' : 'b'))
}
export function muta(id, piano, r, modo) {
  const p = piano.map(q => [...q]), n = 1 + Math.floor(r() * 3), altro = pianoSensato(id, r, modo)
  for (let k = 0; k < n; k++) {
    const i = Math.floor(r() * Math.min(p.length, 22)), j = Math.floor(r() * Math.min(p.length, 22)), x = r()
    if (x < 0.4) { const [q] = p.splice(i, 1); p.splice(j, 0, q) } else if (x < 0.65) { const q = p[i], tipi = altro.filter(a => a[1].length > 2 && viaDi(a[1]) === viaDi(q[1])); if (q[1].length > 2) q[1] = tipi.length ? tipi[Math.floor(r() * tipi.length)][1] : q[1]; else q[1] = q[1] === 'a' ? 'b' : 'a' } else if (x < 0.85) p.splice(i, 0, altro[Math.floor(r() * altro.length)]); else p.splice(i, 1)
  }
  // Le migliorie di una torre che ancora non c'è diventano la sua costruzione: qui si buttano.
  const viste = new Set()
  return p.filter(([q, c]) => { if (c.length > 2) { if (viste.has(q)) return false; viste.add(q); return true } return viste.has(q) })
}
/** Cerca la difesa migliore: parte da piani sensati e tiene chi migliora. */
export function cerca(id, { modo = 'guerra', prove = 120, seme = 1, basta = 9999, parti = null } = {}) {
  const r = dado(seme)
  let m = null
  const prova = piano => { const g = gioca(id, piano, { modo }); if (!m || g.voto > m.voto) m = { ...g, S: undefined, piano } }
  if (parti) prova(parti.piano)
  for (let i = parti ? Math.ceil(prove * 0.35) : 0; i < prove && (!m || m.voto < basta); i++) {
    if (i < prove * 0.35) prova(i % 2 ? pianoMisto(id, r, modo) : pianoSensato(id, r, modo, 0.35 + r() * 0.45))
    else prova(muta(id, m.piano, r, modo))
  }
  return m
}
