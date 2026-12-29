import { mescola, tira } from '../motore/caso'
import { CASE, EVENTI } from './regno'
import { MISURE } from './misure'
import { collegate, log, mie, raccolto, spendi } from './stato'

export function chiudi(p) {
  const re = p.zone[15].re
  if (p.turno >= MISURE.daStagione && re >= 0 && collegate(p, re).has(15)) {
    p.case[re].punti++
    log(p, 'Un punto Corona a ' + CASE[re].nome)
    if (p.case[re].punti >= MISURE.corona) p.fine = { motivo: 'La Corona è assegnata', vincitori: [re] }
  }
  if (!p.fine && p.turno === 30) {
    const punti = p.case.map((c, h) => (c.fuori ? -1 : c.punti * 100 + collegate(p, h).size))
    p.fine = {
      motivo: 'Trentesima stagione',
      vincitori: CASE.filter((c) => punti[c.id] === Math.max(...punti)).map((c) => c.id),
    }
  }
  if (p.fine) return
  for (const { id: h } of CASE)
    if (!p.case[h].fuori) {
      const c = p.case[h],
        v = raccolto(p, h)
      spendi(
        c,
        v.map((n) => -n),
      )
      if (c.r[0] < 0) {
        c.r[0] = 0
        for (const t of mie(p, h)) if (p.zone[t.id].n > 1) p.zone[t.id].n--
        if (h === p.io) log(p, 'Fame. Ogni presidio con più di un soldato perde un uomo.')
      }
    }
  p.turno++
  if (p.debito?.turno === p.turno) {
    if (!p.case[p.debito.k].fuori) p.evento = { id: 6, k: p.debito.k }
    p.debito = null
  } else if (p.turno % 3 === 0) {
    if (!p.mazzo.length)
      p.mazzo = mescola(
        p,
        EVENTI.slice(0, 6).map((_, i) => i),
      )
    const altri = CASE.filter((x) => x.id !== p.io && !p.case[x.id].fuori)
    p.evento = { id: p.mazzo.pop(), k: altri[Math.floor(tira(p) * altri.length)].id }
  }
}
