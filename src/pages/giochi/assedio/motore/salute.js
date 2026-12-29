// La peste fra le squadre, chi la cura, chi benedice e chi sta al riparo di un accampamento.
import { NEMICI } from '../dati/nemici'
import { statDi } from '../dati/torri'
import { vivo } from './danno'

const DURA = 7, MORDE = 0.05, CONTAGIO = 0.5
const presso = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r * r
const campi = S => S.torri.filter(t => t.tipo === 'campo')
export const alRiparo = (S, t) => campi(S).find(c => presso(c, t, statDi(c).raggio)) ?? null
/** Quanto rallentano le palizzate, e se lì qualcuno vede chi si nasconde. */
export const palizzata = (S, n) => campi(S).reduce((k, c) => (presso(c, n, statDi(c).raggio) ? Math.min(k, statDi(c).palizzata) : k), 1)
export function benedetta(S, t) {
  let k = 1
  for (const q of S.torri) if (q.tipo === 'spedalieri' && q !== t) { const st = statDi(q); if (st.benedice && presso(q, t, st.corsia)) k = Math.max(k, st.benedice) }
  return k
}
/** Il feudo con l'ospedale cura chi combatte sulla sua strada. */
const ospedale = (S, u) => S.feudi.some(f => f.opere.ospedale && S.torri.some(t => t.id === u.torre && t.strada === f.strada))

export function passaSalute(S, dt) {
  const vivi = [...S.soldati, S.comandante].filter(u => !(u.morto > 0) && u.vita > 0)
  for (const n of S.nemici) {
    const r = NEMICI[n.tipo].peste
    if (r && vivo(n)) for (const u of vivi) if (presso(n, u, r)) ammala(S, u)
  }
  const malati = vivi.filter(u => u.peste > 0), corsie = S.torri.filter(t => statDi(t).cura)
  for (const u of malati) {
    u.peste = Math.max(0, u.peste - dt * (ospedale(S, u) ? 2 : 1))
    u.vita = Math.max(1, u.vita - u.vitaMax * MORDE * dt)
    // Si contagia solo chi sta spalla a spalla, e non all'infinito: ogni passaggio dura meno.
    if (u.peste > 3) for (const v of vivi) if (!(v.peste > 0) && v !== u && presso(u, v, CONTAGIO)) v.peste = u.peste - 2
  }
  for (const t of corsie) {
    const st = statDi(t)
    if (!S.soldati.some(u => u.torre === t.id && !(u.morto > 0))) continue
    for (const u of vivi) {
      if (!presso(t, u, st.corsia)) continue
      if (u.peste > 0) u.peste = Math.max(0, u.peste - dt * 4)
      if (u.vita < u.vitaMax) u.vita = Math.min(u.vitaMax, u.vita + st.cura * dt)
    }
  }
}
function ammala(S, u) {
  if (!(u.peste > 0)) { S.ev.push({ t: 'peste', x: u.x, y: u.y, prima: S.appestati !== S.ondata }); S.appestati = S.ondata }
  u.peste = DURA
}
