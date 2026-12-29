import { COMANDANTE, NEMICI } from '../dati/nemici'
import { statDi } from '../dati/torri'
import { ferisci, inVolo, mancano, mirabile, travolge } from './danno'
import { alRiparo, benedetta } from './salute'
import { intesa } from './intesa'
import { riga } from './schieramento'
import { molt, somma, vitaComandante } from './stato'
import { dove } from './strade'

const RITORNO = 12, PAZIENZA = 7
// Chi resta trattenuto a lungo picchia sempre più forte: gli scudi comprano tempo per chi tira, non chiudono la strada per sempre.
const rabbia = n => 1 + Math.max(0, (n.tenuto ?? 0) - PAZIENZA) / 5

/** Rimette in riga la squadra al completo. */
export function schiera(S, t) {
  const st = statDi(t), quanti = Math.max(1, st.soldati + somma(S, '+soldati')), vita = Math.round(st.vita * molt(S, 'vita.soldati'))
  const prima = S.soldati.filter(u => u.torre === t.id)
  S.soldati = S.soldati.filter(u => u.torre !== t.id)
  for (let i = 0; i < quanti; i++) {
    const meta = riga(t, i, quanti), u = prima[i] ?? { id: S.id++, torre: t.id, ...rincalzo(S, t), morto: 0, colpo: i * 0.25, prede: [] }
    S.soldati.push({ ...u, i, meta, vita: u.morto ? 0 : vita, vitaMax: vita })
  }
}
/** Chi arriva di rinforzo sbuca sulla strada, dalla parte del castello. */
const rincalzo = (S, t) => dove(S.strade[t.strada], Math.min(S.strade[t.strada].lung, t.d + 1.2))
export function rischiera(S, t) {
  const suoi = S.soldati.filter(u => u.torre === t.id)
  for (const u of suoi) u.meta = riga(t, u.i, suoi.length)
}

export function muoviSoldati(S, dt) {
  for (const n of S.nemici) n.preso = null
  const c = S.comandante
  c.vitaMax = vitaComandante(S)
  unita(S, c, { danno: COMANDANTE.danno * [1, 1, 1.4, 1.9, 1.7][S.mappa.capitolo] * molt(S, 'danno.comandante'), cadenza: COMANDANTE.cadenza, tiene: COMANDANTE.tiene, vel: COMANDANTE.vel, ritorno: COMANDANTE.ritorno * molt(S, 'ritorno'), arm: 2, presa: 0.85, guarisce: COMANDANTE.guarisce }, dt)
  for (const t of S.torri) {
    if (!t.strada) continue
    if (t.offesi > 0) t.offesi = Math.max(0, t.offesi - dt)
    const st = statDi(t), f = molt(S, 'danno.soldati') * intesa(S, t) * (S.mappa.regno ? benedetta(S, t) : 1), campo = S.mappa.regno && alRiparo(S, t)
    const k = { danno: st.danno * f * (st.raggio ? 0.6 : 1), cadenza: 1, tiene: st.tiene ?? 1, vel: 1.7, ritorno: RITORNO * molt(S, 'ritorno.soldati') * (campo ? 0.7 : 1), guarisce: campo ? 0.09 * statDi(campo).brande : 0.09, arm: st.arm ?? 0, presa: st.presa ?? (st.raggio ? 0.55 : 0.95), picche: st.picche, spazza: st.spazza, casa: t, tiro: st.raggio ? { st, f: f * molt(S, 'danno'), r: st.raggio * molt(S, 'raggio') } : null }
    for (const u of S.soldati) if (u.torre === t.id) unita(S, u, k, dt)
  }
}

function unita(S, u, k, dt) {
  if (u.morto > 0) {
    u.morto -= dt
    if (u.morto <= 0) { u.morto = 0; u.vita = u.vitaMax; if (k.casa) Object.assign(u, rincalzo(S, k.casa)); S.ev.push({ t: 'torna', x: u.x, y: u.y, capo: u.id === 'C' }) }
    return
  }
  u.vita = Math.min(u.vita, u.vitaMax)
  const lontano = Math.hypot(u.x - u.meta.x, u.y - u.meta.y)
  // Chi sta andando da un'altra parte non si ferma a combattere: l'ordine viene prima. E chi è offeso non combatte affatto.
  const fuori = lontano > 1.6 || k.casa?.offesi > 0, lega = Math.max(1.5, k.presa + 0.4)
  u.prede = fuori ? [] : u.prede.map(id => S.nemici.find(n => n.id === id)).filter(n => n && mirabile(n) && !inVolo(n) && !travolge(n) && !n.preso && Math.hypot(n.x - u.meta.x, n.y - u.meta.y) < lega)
  if (!fuori) while (u.prede.length < k.tiene) {
    const p = scegli(S, u, k.presa)
    if (!p) break
    u.prede.push(p)
  }
  let vicini = 0
  for (const n of u.prede) if (Math.hypot(n.x - u.x, n.y - u.y) < 0.55) { n.preso = u.id; vicini++ } else if (n.preso !== u.id) n.preso = n.preso ?? ''
  const n = u.prede[0], meta = n ? n : u.meta, dx = meta.x - u.x, dy = meta.y - u.y, d = Math.hypot(dx, dy), stop = n ? 0.36 : 0.02
  u.va = d > stop + 0.02
  if (u.va) { const q = Math.min(k.vel * dt * (n ? 1.3 : 1), d - stop); u.x += dx / d * q; u.y += dy / d * q; u.gx = dx / d; u.gy = dy / d }
  u.lotta = vicini > 0
  u.colpo -= dt
  if (n && d < 0.6 && u.colpo <= 0) {
    u.colpo = k.cadenza
    const forte = k.picche && (n.tipo === 'mastino' || n.tipo === 'cinghiale' || n.tipo === 'cavalleria' || n.tipo === 'duca') ? 2 : 1
    ferisci(S, n, k.danno * forte, k.picche ? 'luce' : 'mischia', u)
    if (k.spazza) for (const a of S.nemici) if (a !== n && mirabile(a) && !inVolo(a) && Math.hypot(a.x - n.x, a.y - n.y) < k.spazza) ferisci(S, a, k.danno * 0.6, 'mischia', u)
    S.ev.push({ t: 'spada', x: n.x, y: n.y, capo: u.id === 'C' })
  } else if (k.tiro && !n && !fuori && u.colpo <= 0) tira(S, u, k)
  for (const p of u.prede) {
    if (p.preso !== u.id || p.fermo > 0) continue
    if (NEMICI[p.tipo].sfonda && !p.sfondato) { p.sfondato = true; if (k.picche) ferisci(S, p, 70 * S.scala, 'luce', u); else subisce(S, u, NEMICI[p.tipo].sfonda, k); S.ev.push({ t: 'sfonda', x: u.x, y: u.y, picche: !!k.picche }) }
    p.colpo -= dt
    if (p.colpo > 0) continue
    p.colpo = 1
    subisce(S, u, NEMICI[p.tipo].danno * (0.6 + S.scala * 0.4) * rabbia(p), k)
  }
  for (const a of S.nemici) if (travolge(a) && a.vita > 0 && Math.hypot(a.x - u.x, a.y - u.y) < 0.45) subisce(S, u, 70 * dt, { ...k, arm: 0 })
  if (!u.lotta && u.vita > 0 && !(u.peste > 0)) u.vita = Math.min(u.vitaMax, u.vita + u.vitaMax * (k.guarisce ?? 0.09) * dt)
  u.prede = u.prede.map(p => p.id)
}
function tira(S, u, { casa, tiro: { st, f, r } }) {
  let m = null
  for (const n of S.nemici) if (mirabile(n) && Math.hypot(n.x - u.x, n.y - u.y) <= r && (!m || mancano(S, n) < mancano(S, m))) m = n
  if (!m) return
  u.colpo = st.cadenza * molt(S, 'cadenza')
  u.verso = [m.x - u.x, m.y - u.y]
  S.colpi.push({ id: S.id++, chi: casa.id, tipo: 'arcieri', ramo: null, x: u.x, y: u.y, basso: true, bx: m.x, by: m.y, a: m.id, t: 0, dura: Math.hypot(m.x - u.x, m.y - u.y) / 8, danno: st.danno * f, st })
  S.ev.push({ t: 'tira', tipo: 'arcieri', a: casa.id, ramo: null })
}
function subisce(S, u, danno, k) {
  if (u.vita <= 0) return
  u.vita -= Math.max(danno * 0.3, danno - k.arm)
  if (u.vita <= 0) { u.vita = 0; u.morto = k.ritorno; S.ev.push({ t: 'perde', x: u.x, y: u.y, capo: u.id === 'C' }) }
}
/** La picca arriva prima del pugno: un colpo al più vicino, finché nessuno l'ha fermata. */
export function colpisciDaLontano(S, n, N, dt) {
  n.timer -= dt
  if (n.preso || n.fermo > 0 || n.timer > 0) return
  const u = [...S.soldati, S.comandante].find(q => !(q.morto > 0) && Math.hypot(q.x - n.x, q.y - n.y) < N.lunga)
  if (!u) return
  n.timer = 0.9
  subisce(S, u, N.danno * 2, { arm: u.id === 'C' ? 2 : 0, ritorno: u.id === 'C' ? COMANDANTE.ritorno : RITORNO })
}
function scegli(S, u, presa) {
  let m = null
  for (const n of S.nemici) {
    if (!mirabile(n) || inVolo(n) || travolge(n) || n.preso !== null || u.prede.includes(n) || Math.hypot(n.x - u.meta.x, n.y - u.meta.y) > presa) continue
    if (!m || mancano(S, n) < mancano(S, m)) m = n
  }
  return m
}
