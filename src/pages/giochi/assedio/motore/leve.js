import { NEMICI } from '../dati/nemici'
import { abbatti, disarciona } from './capi'
import { ferisci, inVolo, mirabile } from './danno'
import { molt } from './stato'
import { vicino } from './strade'

const META = 'Chi è fermo davanti al ponte alzato prende metà danno in più.'
export const LEVE = {
  ponte: { nome: 'Ponte levatoio', dice: 'Alza il ponte: per 7 secondi di lì non passa nessuno.', dura: 7, ricarica: 30 },
  diga: { nome: 'Chiusa', dice: 'L’acqua ricaccia indietro chi è nel guado.', colPonte: 'Chi è fermo davanti al ponte alzato prende il triplo del danno.', dura: 1.5, ricarica: 32, vuota: 'Nel guado non c’è nessuno' },
  cancello: { nome: 'Cancello', dice: 'Chiude un ramo: per 12 secondi passano tutti dall’altro, ammassati e più lenti.', dura: 12, ricarica: 26 },
  frana: { nome: 'Frana', dice: 'Massi sulla strada: schiacciano anche un ariete.', colPonte: META, dura: 1, ricarica: 42, vuota: 'Sotto i massi non c’è nessuno' },
  tronchi: { nome: 'Catasta', dice: 'Tronchi giù per il pendio: schiacciano chi passa sotto e rallentano chi resta in piedi.', dura: 1, ricarica: 30, vuota: 'Sotto la catasta non c’è nessuno' },
  botti: { nome: 'Botti', dice: 'Botti piene giù per la via: schiacciano chi passa e rallentano chi resta in piedi.', colPonte: META, dura: 1, ricarica: 30, vuota: 'Lungo la via non c’è nessuno' },
  balista: { nome: 'Balista', dice: 'Un dardo enorme sul nemico più robusto. Se colpisce la Viverna mentre prende fiato, la fa precipitare.', dura: 0.8, ricarica: 38, vuota: 'Nessun bersaglio: il dardo resta in canna' },
  ghiaccio: { nome: 'Lago gelato', dice: 'Rompe il ghiaccio: chi ci cammina finisce nell’acqua gelida, gli altri fanno il giro per 14 secondi. Un ariete ne esce vivo.', dura: 14, ricarica: 40 },
}
/** Che cosa fa una leva su una mappa: del ponte si parla solo dove c'è. */
export const spiegaLeva = (tipo, leve) => [LEVE[tipo].dice, leve.some(l => l.tipo === 'ponte') && LEVE[tipo].colPonte].filter(Boolean).join(' ')
const dRamo = new WeakMap()
/** A che distanza dall'ingresso ogni strada tocca il punto della leva. */
function distanze(S, l) {
  const M = S.mappa
  if (!dRamo.has(M)) dRamo.set(M, {})
  const c = dRamo.get(M), k = `${l.tipo}${l.punto}`
  return (c[k] ??= Object.fromEntries(Object.keys(M.strade).map(s => { const v = vicino(S.strade[s], ...l.punto); return [s, v.lontano < 0.5 ? v.d : null] })))
}

export const levaPronta = l => l.pronta <= 0 && !(l.attiva > 0) && !(l.muta > 0)
const AREA = { diga: 1.5, frana: 1.15, tronchi: 1.3, botti: 1.3 }
/** Chi prenderebbe adesso. Ponte, cancello e ghiaccio si tirano anche prima che arrivi qualcuno: per loro è null. */
export const sottoLeva = (S, l) => (l.tipo === 'balista' ? S.nemici.filter(mirabile).sort((a, b) => b.vita - a.vita).slice(0, 1) : AREA[l.tipo] ? zona(S, l, AREA[l.tipo]) : null)
export function tiraLeva(S, i) {
  const l = S.leve[i]
  if (!l || !levaPronta(l) || S.esito) return false
  const L = LEVE[l.tipo], k = S.scala ?? 1, presi = sottoLeva(S, l), chi = { chi: 'leva' }
  if (presi && !presi.length) return false
  const fermi = presi?.filter(n => n.fermato > 0).length ?? 0
  l.pronta = (L.dura + L.ricarica) * molt(S, 'leva'); l.attiva = L.dura; l.piena = l.pronta
  if (l.tipo === 'diga') for (const n of presi) { n.spinta = NEMICI[n.tipo].boss ? 0.6 : 2.6; disarciona(S, n); ferisci(S, n, 28 * k * (n.fermato > 0 ? 3 : 1), 'luce', chi) }
  if (l.tipo === 'frana') for (const n of presi) { disarciona(S, n); ferisci(S, n, (NEMICI[n.tipo].boss ? 420 : 340) * k * (n.fermato > 0 ? 1.5 : 1), 'luce', chi) }
  if (l.tipo === 'tronchi' || l.tipo === 'botti') for (const n of presi) { disarciona(S, n); ferisci(S, n, 130 * k * (n.fermato > 0 ? 1.5 : 1), 'luce', chi); n.lento = Math.max(n.lento, 3); n.quanto = Math.max(n.quanto, 0.5) }
  if (l.tipo === 'ghiaccio') for (const n of zona(S, l, 1.7)) ferisci(S, n, 260 * k, 'luce', chi)
  if (l.tipo === 'balista') {
    const [n] = presi
    l.bersaglio = [n.x, n.y]; abbatti(S, n); ferisci(S, n, 520 * k, 'luce', chi)
  }
  S.conti.leve++
  if (fermi > 2) S.conti.combo++
  S.ev.push({ t: 'leva', i, tipo: l.tipo, bersaglio: l.bersaglio, fermi })
  return true
}
const zona = (S, l, r) => S.nemici.filter(n => mirabile(n) && !inVolo(n) && Math.hypot(n.x - l.punto[0], n.y - l.punto[1]) < r)

export function passaLeve(S, dt) {
  const c = S.comandante
  S.leve.forEach((l, i) => {
    l.pronta = Math.max(0, l.pronta - dt); l.attiva = Math.max(0, l.attiva - dt)
    if (!(l.muta > 0)) return
    l.muta = Math.max(0, l.muta - dt)
    if (!l.muta || (!(c.morto > 0) && Math.hypot(c.x - l.punto[0], c.y - l.punto[1]) < 0.8)) { l.muta = 0; S.ev.push({ t: 'libera', i }) }
  })
}
/** Dove arriva davvero chi vorrebbe andare da `da` ad `a`: il ponte alzato ferma. */
export function blocco(S, n, da, a) {
  if (NEMICI[n.tipo].vola) return a
  for (const l of S.leve) {
    if (l.tipo !== 'ponte' || !(l.attiva > 0)) continue
    const d = distanze(S, l)[n.strada]
    if (d !== null && da <= d - 0.45 && a > d - 0.45) { n.fermato = 0.3; disarciona(S, n); return da }
  }
  return a
}
/** Chi arriva al bivio col ramo chiuso cambia strada. */
export function devia(S, n) {
  for (const l of S.leve) {
    const chiuso = (l.tipo === 'cancello' || l.tipo === 'ghiaccio') && l.attiva > 0
    if (!chiuso || n.strada === l.verso || !l.da.includes(n.strada)) continue
    const bivio = l.bivio ?? l.punto, q = distanze(S, { tipo: `${l.tipo}b`, punto: bivio }), d = q[n.strada]
    if (d === null || Math.abs(n.d - d) > 0.12) continue
    n.d = q[l.verso] + (n.d - d); n.strada = l.verso
    if (l.tipo === 'cancello') { n.lento = Math.max(n.lento, 3); n.quanto = Math.max(n.quanto, 0.4) }
  }
}
