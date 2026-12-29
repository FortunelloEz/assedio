import { tira } from '../motore/caso'
import { TERRE } from './regno'
import { MISURE } from './misure'
import { costruiti, ha, mie, pace, posti, sa } from './stato'
import { forze, protetta } from './guerra'
import { ordine } from './ordini'

export function cpu(p) {
  const h = p.attivo,
    c = p.case[h],
    terre = mie(p, h),
    mosse = []
  const proponi = (v, o) => mosse.push({ v: v + tira(p) * 1.5, o })
  for (const t of terre) {
    const i = t.id,
      z = p.zone[i]
    let peso = 0
    for (const a of t.vie) {
      const k = p.zone[a].re
      if (k === h) continue
      const priorita = a === 15 ? 10 : TERRE[a].casa >= 0 ? 7 : a === 18 || a === 11 || a === 12 ? 5 : 0
      if (!sa(p, h, a)) {
        proponi(5 + priorita / 3, { tipo: 'esplora', a })
        continue
      }
      if (pace(p, h, k) || protetta(p, a)) continue
      peso = Math.max(peso, priorita + Math.min(4, p.zone[a].n - z.n))
      const n = z.n - (t.casa === h ? 4 : 1)
      if (n < 2 || z.ferma === p.turno) continue
      const f = forze(p, i, a, n)
      if (f.prob >= (k < 0 ? 40 : MISURE.coraggio)) proponi(5 + priorita + f.prob / 23 + (h === 1 ? 2 : 0), { tipo: 'marcia', da: i, a, n })
    }
    if (z.n < 24) proponi(3 + peso / 2 + (i === 15 ? 5 : 0) + (z.n < 5 ? 2 : 0), { tipo: 'leva', a: i })
  }
  if (c.eta < 2) proponi(11, { tipo: 'eta' })
  const a = c.lotti.indexOf(null)
  if (costruiti(c) < posti(c)) for (const i of [0, 3, 5, 8, 6, 7, 1, 2, 11])
    if (!ha(c, i)) proponi(i === 0 ? 10 : i === 3 ? 8 : i === 8 ? 9 : 4, { tipo: 'lotto', a, i })
  proponi(h === 3 ? 7 : 4, { tipo: 'torre', a: c.torri.indexOf(null), i: c.eta })
  for (const m of mosse.sort((a, b) => b.v - a.v)) if (ordine(p, m.o)) return true
  return false
}
