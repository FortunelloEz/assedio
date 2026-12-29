import { MASSIMO_TRAPPOLE, TRAPPOLE } from '../dati/trappole'
import { NEMICI } from '../dati/nemici'
import { ferisci, inVolo, mirabile } from './danno'
import { posto } from './schieramento'
import { molt } from './stato'

const SPAZIO = 0.7, RIARMO = 0.8
export const costoTrappola = (S, tipo) => Math.round(TRAPPOLE[tipo].costo * molt(S, 'trappole') * molt(S, 'costo'))
export function percheTrappola(S, p, tipo) {
  const q = posto(S, p.x, p.y)
  if (S.esito || !S.mappa.regno || !q || S.trappole.some(t => Math.hypot(t.x - q.x, t.y - q.y) < SPAZIO)) return 'occupata'
  if (S.trappole.length >= MASSIMO_TRAPPOLE) return 'massimo'
  return S.oro < costoTrappola(S, tipo) ? 'oro' : null
}
export function piazza(S, p, tipo) {
  if (percheTrappola(S, p, tipo)) return null
  const q = posto(S, p.x, p.y), c = costoTrappola(S, tipo), t = { id: S.id++, tipo, ...q, cariche: TRAPPOLE[tipo].cariche, riarmo: 0 }
  S.oro -= c; S.conti.speso += c
  S.trappole.push(t)
  S.ev.push({ t: 'trappola', x: q.x, y: q.y })
  return t
}
export function passaTrappole(S, dt) {
  for (const t of S.trappole) {
    if (t.riarmo > 0) { t.riarmo -= dt; continue }
    const T = TRAPPOLE[t.tipo], sopra = S.nemici.filter(n => mirabile(n) && !inVolo(n) && Math.hypot(n.x - t.x, n.y - t.y) < T.presa)
    if (!sopra.length) continue
    if (t.tipo === 'pece') {
      const vicini = S.nemici.filter(n => mirabile(n) && !inVolo(n) && Math.hypot(n.x - t.x, n.y - t.y) < T.area)
      if (vicini.length < 3 && !vicini.some(n => NEMICI[n.tipo].vita > 220)) continue
      S.zone.push({ id: S.id++, chi: 'trappole', x: t.x, y: t.y, r: T.area, t: T.dura, danno: T.brucia * S.scala, fuoco: true })
    } else {
      const n = sopra[0]
      ferisci(S, n, T.danno * S.scala * (n.tipo === 'cavalleria' ? 3 : 1), 'luce', { chi: 'trappole' })
      n.fermo = Math.max(n.fermo, NEMICI[n.tipo].boss ? 0.3 : 0.9)
    }
    t.cariche--; t.riarmo = t.tipo === 'pece' ? T.dura : RIARMO
    S.ev.push({ t: 'scatta', tipo: t.tipo, x: t.x, y: t.y })
  }
  S.trappole = S.trappole.filter(t => t.cariche > 0)
}
