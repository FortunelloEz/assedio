import { CASE, TERRE } from './regno'
import { MISURE } from './misure'
import { ha, log, mie, sa } from './stato'

export function forze(p, da, a, n) {
  const h = p.zone[da].re,
    k = p.zone[a].re,
    c = p.case[h],
    d = p.case[k],
    borgo = TERRE[a].casa === k && k >= 0
  const att = n + c.eta + (ha(c, 6) ? 2 : 0) + (ha(c, 8) ? (h === 1 ? 3 : h === 3 && borgo ? 4 : 0) : 0)
  const torri = borgo ? d.torri : [0, null, null, null]
  const dif =
    p.zone[a].n +
    (d?.eta ?? 0) +
    (k === 0 && (ha(d, 8) || [17, 20, 21, 24].includes(a)) ? 2 : 0) +
    (borgo ? MISURE.sede + (ha(d, 7) ? 4 : 0) + torri.filter((t) => t !== null).length * 2 : 0)
  return {
    att,
    dif,
    torri,
    prob: Math.max(5, Math.min(95, Math.round(50 + (75 * (att - dif)) / Math.max(1, Math.min(att, dif))))),
  }
}
/** Prima della stagione giusta nessuno può assaltare la sede di una casata. */
export const protetta = (p, a) => p.turno < MISURE.tregua && TERRE[a].casa >= 0 && p.zone[a].re === TERRE[a].casa
export function partenze(p, h, id) {
  return TERRE[id].vie
    .filter((i) => p.zone[i].re === h && p.zone[i].n > 1 && p.zone[i].ferma !== p.turno)
    .sort((a, b) => p.zone[b].n - p.zone[a].n)
}
export function esito(p, vinta, perdite, brecce) {
  const b = p.scontro
  if (!b) return
  const { da, a, h, k, n, att, dif } = b,
    z = p.zone[a],
    c = p.case[h]
  const persi = Math.min(n - (vinta ? 1 : 0), perdite ?? Math.ceil(n * (vinta ? 0.36 : 0.65) * Math.min(1, dif / att)))
  if (vinta) {
    z.re = h
    z.n = n - persi + (ha(c, 11) ? Math.min(2, persi) : 0)
    z.ferma = p.turno
    if (p.attivo !== p.io) p.cambi = [...(p.cambi ?? []).filter((x) => x.a !== a), { a, h, k }]
    if (h === 1) c.r[3] += 3
    if (k >= 0 && TERRE[a].casa === k) {
      p.case[k].fuori = true
      for (const t of mie(p, k)) Object.assign(p.zone[t.id], { re: -1, n: 3 })
      log(p, CASE[k].nome + ' si arrende. I suoi feudi tornano liberi.')
    }
  } else {
    p.zone[da].n += n - persi
    z.n = Math.max(1, z.n - (brecce ?? Math.ceil(att * 0.45)))
  }
  if (h === p.io || k === p.io || sa(p, p.io, a) || a === 15)
    log(
      p,
      CASE[h].nome +
        (vinta ? ' conquista ' : ' si ritira da ') +
        TERRE[a].nome +
        (vinta && k >= 0 ? ' ai danni di ' + CASE[k].nome : '') +
        ' · ' +
        persi +
        ' caduti in marcia. Presidio rimasto ' +
        z.n +
        '.',
    )
  p.scontro = null
  const vive = CASE.filter((x) => !p.case[x.id].fuori)
  if (vive.length === 1 || p.case[p.io].fuori)
    p.fine = {
      vincitori: [p.case[p.io].fuori ? h : vive[0].id],
      motivo: p.case[p.io].fuori ? 'Il tuo borgo è caduto' : 'Un solo vessillo',
    }
}
