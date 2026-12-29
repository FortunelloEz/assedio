import { IMPREVISTI } from '../dati/imprevisti'
import { NEMICI } from '../dati/nemici'
import { TORRI } from '../dati/torri'
import { uno } from './caso'
import { ferisci, inVolo, metti, mirabile, vivo } from './danno'
import { incendia } from './nemici'
import { ricalcola } from './stato'

const edifici = S => S.torri.filter(t => !t.strada && !TORRI[t.tipo].quieto), squadre = S => S.torri.filter(t => t.strada)
/** Certi imprevisti senza il loro bersaglio non vogliono dire niente: si saltano. */
const serve = { incendio: edifici, offesa: squadre, disertori: S => S.nemici }

export function passaImprevisti(S, dt) {
  const s = S.sorte.find(q => q.ondata === S.ondata && !q.fatto && S.t - S.inizio >= q.dopo)
  if (s) { s.fatto = true; annuncia(S, s.tipo) }
  if (S.evento) {
    S.evento.tra -= dt
    if (S.evento.tra <= 0) { const e = S.evento; S.evento = null; scatta(S, e) }
  }
  if (S.carica) galoppa(S, dt)
  if (S.breve.length) {
    for (const b of S.breve) b.t -= dt
    if (S.breve.some(b => b.t <= 0)) { S.breve = S.breve.filter(b => b.t > 0); ricalcola(S); S.ev.push({ t: 'schiarisce' }) }
  }
}
export function annuncia(S, tipo) {
  const I = IMPREVISTI[tipo], strada = Object.keys(S.mappa.strade)[0]
  if (serve[tipo] && !serve[tipo](S).length) return
  const s = S.strade[strada], k = Math.round(s.lung * 3.6)
  S.evento = { tipo, tra: I.preavviso, strada, d: s.lung * 0.36, x: s.px[k], y: s.py[k] }
  S.ev.push({ t: 'imprevisto', tipo, x: S.evento.x, y: S.evento.y })
}
function scatta(S, e) {
  const I = IMPREVISTI[e.tipo]
  if (I.k) { S.breve.push({ tipo: e.tipo, k: I.k, t: I.dura, dura: I.dura }); ricalcola(S) }
  if (e.tipo === 'imboscata') for (let i = 0; i < 3 + Math.round(S.ondata / 3); i++) metti(S, 'mastino', e.strada, e.d - i * 0.3)
  if (e.tipo === 'carro' || e.tipo === 'campione') metti(S, e.tipo, e.strada)
  if (e.tipo === 'incendio') { const t = uno(S, edifici(S)); if (t) incendia(S, t, 10) }
  if (e.tipo === 'offesa') { const t = uno(S, squadre(S)); if (t) t.offesi = I.dura }
  if (e.tipo === 'ombra') for (const n of S.nemici) if (vivo(n)) n.fermo = Math.max(n.fermo, NEMICI[n.tipo].boss ? 1.5 : 3.5)
  if (e.tipo === 'carica') S.carica = { strada: e.strada, d: S.strade[e.strada].lung, colpiti: [] }
  if (e.tipo === 'disertori') for (const n of S.nemici.filter(q => vivo(q) && !NEMICI[q.tipo].boss && !['ariete', 'carro', 'campione'].includes(q.tipo)).slice(-3)) { n.morto = true; S.ev.push({ t: 'fugge', x: n.x, y: n.y }) }
}
// I cavalieri risalgono la prima strada dal castello: chi incontrano finisce a terra o torna indietro.
function galoppa(S, dt) {
  const c = S.carica, s = S.strade[c.strada]
  c.d -= 4.2 * dt
  const i = Math.max(0, Math.round(c.d * 10)), x = s.px[i], y = s.py[i]
  for (const n of S.nemici) {
    if (!mirabile(n) || inVolo(n) || c.colpiti.includes(n.id) || Math.hypot(n.x - x, n.y - y) > 0.65) continue
    c.colpiti.push(n.id)
    if (!NEMICI[n.tipo].boss) n.spinta = 1.1
    ferisci(S, n, 55 * S.scala, 'luce')
  }
  if (c.d < s.lung * 0.3) S.carica = null
}
