import { NEMICI } from '../dati/nemici'
import { TORRI, statDi } from '../dati/torri'
import { ferisci, inVolo, mancano, mirabile } from './danno'
import { intesa } from './intesa'
import { molt } from './stato'
import { dove, vicino } from './strade'

export const raggioDi = (S, t, st = statDi(t)) => (st.raggio ?? 0) * (t.alta ? 1.18 : 1) * molt(S, `raggio.${t.tipo}`) * molt(S, 'raggio')
export const minimoDi = (S, t, st = statDi(t)) => t.tipo === 'mangano' ? (st.minimo ?? 0) * molt(S, 'minimo') : 0
/** Se da lì la torre tocca almeno un pezzo di strada: ai margini della mappa alcune piazzole sono troppo lontane. */
export const arriva = (S, t) => { const r = raggioDi(S, t); return !r || Object.entries(S.strade).some(([k, s]) => !k.endsWith('^') && vicino(s, t.x, t.y).lontano < r - 0.3) }
export function forza(S, t) {
  return molt(S, `danno.${t.tipo}`) * molt(S, 'danno') * (S.mura <= 4 ? molt(S, 'ultima') : 1) * intesa(S, t)
}
const cadenza = (S, t, st) => st.cadenza * molt(S, `cadenza.${t.tipo}`) * molt(S, 'cadenza')

const GELO = 2.2 // chi esce dal cerchio resta gelato ancora un po', se no il rallentamento non si vede
const MIRA = 0.58 // il passo che un mangano sa anticipare: chi va più svelto lo prende di striscio, o niente
export function agisconoTorri(S, dt) {
  for (const t of S.torri) {
    if (t.strada || TORRI[t.tipo].quieto) continue
    if (t.fuoco > 0) { t.fuoco = Math.max(0, t.fuoco - dt); t.raggi = []; if (!t.fuoco) S.ev.push({ t: 'spento', a: t.id }); continue }
    const st = statDi(t), r = raggioDi(S, t, st)
    if (t.tipo === 'specchio') { raggi(S, t, st, r, dt); continue }
    t.pronta -= dt
    if (t.tipo === 'brina') { brina(S, t, st, r, dt); continue }
    if (t.pronta > 0) continue
    const [n] = bersagli(S, t, r, 1, st)
    if (!n) { t.pronta = 0; continue }
    t.pronta = cadenza(S, t, st)
    t.ang = Math.atan2(n.y - t.y, n.x - t.x)
    const d = Math.hypot(n.x - t.x, n.y - t.y), pietra = t.tipo === 'mangano'
    const vola = pietra ? 0.55 + d * 0.16 : d / 9
    // La pietra parte verso dove il bersaglio sarà se continua a passo di marcia: chi corre la evita in parte.
    const b = pietra ? dove(S.strade[n.strada], n.d + Math.min(n.velo ?? 0, MIRA) * vola) : n
    S.colpi.push({ id: S.id++, chi: t.id, tipo: t.tipo, ramo: t.ramo, x: t.x, y: t.y, bx: b.x, by: b.y, a: pietra ? null : n.id, t: 0, dura: vola, danno: st.danno * forza(S, t), st })
    S.ev.push({ t: 'tira', tipo: t.tipo, a: t.id, ramo: t.ramo })
  }
}

function bersagli(S, t, r, quanti, st) {
  const min = minimoDi(S, t, st), buoni = []
  for (const n of S.nemici) {
    if (!mirabile(n) || (t.tipo === 'mangano' && inVolo(n))) continue
    const d = Math.hypot(n.x - t.x, n.y - t.y)
    if (d <= r && d >= min) buoni.push(n)
  }
  const modo = t.mira ?? st.mira ?? 'primo'
  buoni.sort((a, b) => (modo === 'forte' ? b.vita - a.vita : modo === 'debole' ? a.vita - b.vita : mancano(S, a) - mancano(S, b)) || a.id - b.id)
  return buoni.slice(0, quanti)
}

function brina(S, t, st, r, dt) {
  if (st.ferma) t.lastra = (t.lastra ?? st.ogni) - dt
  if (t.pronta > 0) return
  const presi = S.nemici.filter(n => mirabile(n) && Math.hypot(n.x - t.x, n.y - t.y) <= r)
  if (!presi.length) { t.pronta = 0; return }
  t.pronta = cadenza(S, t, st)
  const blocca = st.ferma && t.lastra <= 0
  if (blocca) t.lastra = st.ogni
  for (const n of presi) {
    n.lento = GELO; n.quanto = Math.min(0.75, st.lento * molt(S, 'lento'))
    if (st.morsa) n.morsa = 1.4
    if (blocca) n.fermo = NEMICI[n.tipo].boss ? 0.4 : st.ferma
    ferisci(S, n, st.danno * forza(S, t), 'luce', t)
  }
  S.ev.push({ t: 'brina', a: t.id, r, blocca })
}

// Il raggio scalda finché resta sullo stesso nemico: cambiare bersaglio costa tutto il calore.
function raggi(S, t, st, r, dt) {
  const tengo = (t.raggi ?? []).map(q => ({ ...q, n: S.nemici.find(n => n.id === q.id) })).filter(q => q.n && mirabile(q.n) && Math.hypot(q.n.x - t.x, q.n.y - t.y) <= r)
  if (tengo.length < st.raggi) for (const n of bersagli(S, t, r, st.raggi, st)) if (tengo.length < st.raggi && !tengo.some(q => q.id === n.id)) { tengo.push({ id: n.id, caldo: 0, n }); S.ev.push({ t: 'accende', a: t.id }) }
  t.raggi = tengo.map(q => {
    const caldo = Math.min(1, q.caldo + dt / (st.tempo * molt(S, 'cadenza')))
    ferisci(S, q.n, st.danno * (1 + (st.sale - 1) * caldo) * forza(S, t) * dt, 'luce', t)
    return { id: q.id, caldo }
  })
  if (tengo[0]) t.ang = Math.atan2(tengo[0].n.y - t.y, tengo[0].n.x - t.x)
}

export function muoviColpi(S, dt) {
  for (const c of S.colpi) {
    c.t += dt
    if (c.a) { const n = S.nemici.find(q => q.id === c.a); if (n && mirabile(n)) { c.bx = n.x; c.by = n.y } else c.a = null }
    if (c.t < c.dura) continue
    c.finito = true
    if (c.tipo === 'arcieri') {
      const n = c.a && S.nemici.find(q => q.id === c.a)
      if (!n) continue
      if (c.st.fuoco) { n.brucia = c.st.durata; n.dps = c.st.fuoco * (c.danno / c.st.danno); n.dpsDa = c.chi }
      ferisci(S, n, c.danno, c.st.perfora ? 'luce' : 'freccia', c)
      continue
    }
    S.ev.push({ t: 'schianto', x: c.bx, y: c.by, r: c.st.area, ramo: c.ramo })
    for (const n of S.nemici) {
      if (!mirabile(n) || inVolo(n)) continue
      const d = Math.hypot(n.x - c.bx, n.y - c.by)
      if (d > c.st.area) continue
      ferisci(S, n, c.danno * (1 - 0.4 * d / c.st.area), 'urto', c)
      if (c.st.spinta && n.vita > 0 && !NEMICI[n.tipo].boss) n.spinta = c.st.spinta * (NEMICI[n.tipo].travolge ? 0.4 : 1)
    }
    if (c.st.punte) S.zone.push({ id: S.id++, chi: c.chi, x: c.bx, y: c.by, r: c.st.area, t: c.st.durata, danno: c.st.punte * (c.danno / c.st.danno) })
  }
  S.colpi = S.colpi.filter(c => !c.finito)
  for (const z of S.zone) {
    z.t -= dt
    for (const n of S.nemici) if (mirabile(n) && !inVolo(n) && Math.hypot(n.x - z.x, n.y - z.y) < z.r) {
      ferisci(S, n, z.danno * dt, 'fuoco', z)
      if (n.lento <= 0) { n.lento = 0.2; n.quanto = 0.25 }
    }
  }
  S.zone = S.zone.filter(z => z.t > 0)
}
