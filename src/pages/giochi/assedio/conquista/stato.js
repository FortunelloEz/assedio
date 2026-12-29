import { CASE, TERRE } from './regno'
import { MISURE } from './misure'

export const log = (p, testo) => {
  p.diario.unshift(p.turno + ' · ' + testo)
  p.diario.length = Math.min(40, p.diario.length)
}
export const mie = (p, h) => TERRE.filter((t) => p.zone[t.id].re === h)
export const confine = (p, h, id) => TERRE[id].vie.some((i) => p.zone[i].re === h)
export const sa = (p, h, id) => p.case[h].viste.includes(id)
export function scopri(p, h, id) {
  if (!sa(p, h, id)) p.case[h].viste.push(id)
}
export const ha = (c, i) => c.lotti.includes(i)
export const posti = (c) => MISURE.posti[c.eta]
export const costruiti = (c) => c.lotti.filter((i) => i !== null).length
export const paga = (c, v) => v.every((n, i) => c.r[i] >= n)
export const spendi = (c, v) =>
  v.forEach((n, i) => {
    c.r[i] -= n
  })
export const leva = (h) => [3, 0, 0, h === 2 ? 1 : 2]
export const etaCosto = (c) => (c.eta === 0 ? [5, 9, 6, 9] : [10, 16, 14, 18])
export const torreCosto = (h, i) => [0, 2, (h === 3 ? 2 : 4) + i, 1 + i]
export const rinforzi = (c) => 4 + c.eta + (ha(c, 5) ? 2 : 0) + (c.id === 2 ? MISURE.salina : 0)
export const pace = (p, h, k) => k >= 0 && p.patti[h][k] >= p.turno
export function collegate(p, h) {
  const sede = CASE[h].sede,
    viste = new Set()
  if (p.zone[sede].re === h) viste.add(sede)
  for (const i of viste) for (const j of TERRE[i].vie) if (p.zone[j].re === h) viste.add(j)
  return viste
}
export function raccolto(p, h) {
  const c = p.case[h],
    terre = mie(p, h)
  const v = c.braccia.map((n, i) => 1 + n + (ha(c, i) ? 3 : 0))
  for (const t of terre) v[p.zone[t.id].ris]++
  v[0] -= Math.floor(terre.reduce((s, t) => s + p.zone[t.id].n, 0) / 10) + (p.turno % 4 === 0 ? 2 : 0)
  if (h === 2 && ha(c, 8)) v[3] += 3
  return v
}
