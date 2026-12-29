import { CASE, TERRE, EVENTI, OPERE, ETA } from './regno'
import { confine, costruiti, etaCosto, ha, leva, log, pace, paga, posti, rinforzi, sa, scopri, spendi, torreCosto } from './stato'
import { forze, partenze, protetta } from './guerra'

export function ordine(p, o) {
  const h = p.attivo,
    c = p.case[h],
    z = p.zone[o.a],
    s = CASE[h].sede,
    base = p.zone[s]
  const acquista = (v) => {
    if (!paga(c, v)) return false
    spendi(c, v)
    return true
  }
  if (o.tipo === 'evento' && p.evento && [0, 1].includes(o.i)) {
    const { id, k } = p.evento,
      [nome, ...v] = EVENTI[id][2 + o.i]
    if (!acquista(v.slice(0, 4).map((n) => -n))) return false
    base.n += v[4] ?? 0
    if ((id === 5 || id === 6) && !o.i) {
      p.patti[h][k] = p.patti[k][h] = Math.max(p.patti[h][k], p.turno + 1)
      if (id === 5) p.debito = { k, turno: p.turno + 2 }
    }
    if (id === 6 && o.i) {
      p.patti[h][k] = p.patti[k][h] = 0
      p.zone[CASE[k].sede].n += 4
    }
    log(p, nome + ' · ' + EVENTI[id][0])
    p.evento = null
    return true
  }
  if (p.evento) return false
  if (o.tipo === 'sposta' && c.braccia[o.da] > 0 && c.braccia[o.a] !== undefined) {
    c.braccia[o.da]--
    c.braccia[o.a]++
    return true
  }
  if (!p.ordini) return false
  switch (o.tipo) {
    case 'lotto':
      if (costruiti(c) >= posti(c) || c.lotti[o.a] !== null || !OPERE[o.i] || ha(c, o.i) || (o.i === 8 && !c.eta) || !acquista(OPERE[o.i][2]))
        return false
      c.lotti[o.a] = o.i
      if (o.i === 4) c.braccia[0] += 2
      if (o.i === 10) for (const i of TERRE[s].vie) for (const j of TERRE[i].vie) scopri(p, h, j)
      break
    case 'torre':
      if (
        c.torri[o.a] !== null ||
        ![0, 1, 2, 3].includes(o.i) ||
        o.i > c.eta + (c.eta ? 1 : 0) ||
        !acquista(torreCosto(h, o.i))
      )
        return false
      c.torri[o.a] = o.i
      break
    case 'eta':
      if (c.eta >= 2 || !acquista(etaCosto(c))) return false
      c.eta++
      log(p, CASE[h].nome + ' · ' + ETA[c.eta])
      break
    case 'leva':
      if (z?.re !== h || !acquista(leva(h))) return false
      z.n += rinforzi(c)
      break
    case 'scambio':
      if (o.da === o.a || c.r[o.a] === undefined || !(c.r[o.da] >= (ha(c, 9) ? 2 : 4))) return false
      c.r[o.da] -= ha(c, 9) ? 2 : 4
      c.r[o.a] += 2
      break
    case 'pace':
      if (
        !p.case[o.a] ||
        o.a === h ||
        p.case[o.a].fuori ||
        pace(p, h, o.a) ||
        p.debito?.k === o.a ||
        !acquista([0, 0, 0, 7])
      )
        return false
      p.patti[h][o.a] = p.patti[o.a][h] = p.turno + 2
      log(p, 'Tregua fra ' + CASE[h].nome + ' e ' + CASE[o.a].nome + ' fino alla stagione ' + (p.turno + 2))
      break
    case 'esplora':
      if (!z || sa(p, h, o.a) || !confine(p, h, o.a)) return false
      scopri(p, h, o.a)
      for (const i of TERRE[o.a].vie) scopri(p, h, i)
      c.r[z.ris] += 2
      break
    case 'marcia': {
      const { da, a, n } = o,
        orig = p.zone[da]
      if (
        !z ||
        !sa(p, h, a) ||
        !partenze(p, h, a).includes(da) ||
        !Number.isInteger(n) ||
        n < 1 ||
        n >= orig.n ||
        pace(p, h, z.re) ||
        (z.re !== h && protetta(p, a))
      )
        return false
      orig.n -= n
      orig.ferma = p.turno
      if (z.re === h) {
        z.n += n
        z.ferma = p.turno
        break
      }
      p.scontro = { id: ++p.seriale, da, a, n, h, k: z.re, ...forze(p, da, a, n) }
      if (h === p.io || z.re === p.io) scopri(p, p.io, a)
      if (z.re === p.io) scopri(p, p.io, da)
      break
    }
    default:
      return false
  }
  p.ordini--
  return true
}
