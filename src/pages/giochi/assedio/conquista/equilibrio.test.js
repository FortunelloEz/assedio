import { expect, it } from 'vitest'
import { azione, cpu, crea, costruiti, posti } from './motore'
import { CASE } from './regno'
import { MISURE } from './misure'
import { comando, prepara, tick } from './campo'

const chiSono = (p) => p.case[p.io]
function partite(quante) {
  const r = { vinte: [0, 0, 0, 0], cadute: [0, 0, 0, 0], turni: 0, scontri: 0, tempo: 0, attacchi: [], difese: [] }
  for (const { id: io } of CASE)
    for (let s = 1; s <= quante; s++) {
      let p = crea(io, s * 31 + io, 'prova')
      for (let m = 0; m < 600 && !p.fine; m++) {
        if (p.scontro) {
          const b = p.scontro
          r.scontri++
          if (CASE[io].sede === b.a) expect(p.turno).toBeGreaterThanOrEqual(MISURE.tregua)
          else if (b.k === io) expect(Math.min(b.prob, 100 - b.prob)).toBeGreaterThan(MISURE.scontato)
          if (b.prob >= 40 && b.prob < 65) (b.h === io ? r.attacchi : r.difese).push({ b, io })
          p = azione(p, { tipo: 'delega', id: b.id })
        } else if (p.evento) p = azione(p, { tipo: 'evento', i: 1 })
        else if (!p.ordini || !cpu(p)) p = azione(p, { tipo: 'fine' })
        for (const c of p.case) expect(costruiti(c)).toBeLessThanOrEqual(posti(c))
      }
      for (const v of p.fine.vincitori) r.vinte[v]++
      if (chiSono(p).fuori) r.cadute[io]++
      if (p.fine.motivo === 'Trentesima stagione') r.tempo++
      r.turni += p.turno
    }
  return r
}
const r = partite(60),
  tutte = 240
function quota(casi, mossa) {
  const presi = casi.slice(0, 60)
  const vinti = presi.filter(({ b, io }) => {
    const g = prepara(b, io)
    while (!g.S.esito) {
      mossa(g)
      tick(g)
      g.S.ev.length = 0
    }
    return (g.S.esito === 'persa') === g.at
  })
  return vinti.length / presi.length
}

it('nessuna casata è condannata né regina, e quasi sempre si vince con la Corona', () => {
  for (const v of r.vinte) {
    expect(v / tutte).toBeGreaterThan(0.12)
    expect(v / tutte).toBeLessThan(0.4)
  }
  for (const c of r.cadute) expect(c / 60).toBeLessThan(0.4)
  expect(r.tempo / tutte).toBeLessThan(0.25)
  expect(r.scontri / tutte).toBeLessThan(36)
})
it('in attacco scegliere il momento paga più che buttare tutti da un lato', () => {
  const forza = (g) => {
    if (g.S.nemici.length > 3) {
      comando(g, 'scudi')
      comando(g, 'carica')
    }
  }
  const tutti = quota(r.attacchi, (g) => {
    comando(g, 'a')
    forza(g)
  })
  const attesa = quota(r.attacchi, (g) => {
    if (g.S.t > 14) comando(g, g.gruppi % 2 ? 'b' : 'a')
    forza(g)
  })
  expect(attesa).toBeGreaterThan(tutti)
  expect(tutti).toBeLessThan(0.7)
})
it('in difesa giocare rende più che lasciare fare', () => {
  const fermo = quota(r.difese, () => {})
  const giocata = quota(r.difese, (g) => {
    const { nemici } = g.S
    if (!nemici.length) return
    if (g.frame % 90 === 0) {
      const n = nemici.reduce((a, b) => (b.d > a.d ? b : a))
      comando(g, 'capo', n.x, n.y)
    }
    comando(g, 0)
    if (nemici.length > 1) comando(g, 1)
  })
  expect(giocata).toBeGreaterThan(fermo)
  expect(giocata).toBeGreaterThan(0.45)
})
