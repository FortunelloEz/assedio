import { expect, it } from 'vitest'
import { azione, crea, cpu, collegate } from './motore'
import { CASE, TERRE } from './regno'
import { comando, ripeti, tick } from './campo'

it('collega le 35 terre in entrambe le direzioni e richiede una via aperta', () => {
  const p = crea(0, 42, 'test')
  expect(TERRE).toHaveLength(35)
  for (const t of TERRE) {
    expect(new Set(t.vie).size).toBe(t.vie.length)
    for (const i of t.vie) expect(TERRE[i].vie).toContain(t.id)
    p.zone[t.id].re = 0
  }
  expect(collegate(p, 0).size).toBe(35)
  for (const i of [11, 12, 18]) p.zone[i].re = -1
  expect(collegate(p, 0).has(15)).toBe(false)
})
it('blocca ordini illegali, duplicati e movimento ripetuto', () => {
  const p = crea(0, 42, 'test')
  const q = azione(p, { tipo: 'marcia', da: 23, a: 24, n: 8 })
  expect(q.zone[23].n).toBe(3)
  expect(p.zone[23].n).toBe(11)
  const iniziata = azione(q, { tipo: 'inizia', id: q.scontro.id, campo: 'battaglia' })
  expect(iniziata.scontro.campo).toBe('battaglia')
  const o = { tipo: 'campo', id: q.scontro.id, vinta: true, persi: 1 }
  const r = azione(q, o)
  expect(r.zone[24].n).toBe(7)
  expect(azione(r, o)).toBe(r)
  expect(azione(r, { tipo: 'marcia', da: 24, a: 23, n: 2 })).toBe(r)
  expect(azione(r, { tipo: 'lotto', a: 0, i: 8 })).toBe(r)
})
it('il ritiro immediato lascia il presidio intatto', () => {
  const p = crea(0, 5, 'test')
  const q = azione(p, { tipo: 'marcia', da: 23, a: 24, n: 9 })
  const r = azione(q, { tipo: 'campo', id: q.scontro.id, vinta: false, persi: 0, brecce: 0 })
  expect(r.zone[23].n).toBe(11)
  expect(r.zone[24]).toEqual(p.zone[24])
})
it('offre una via di uscita anche senza risorse e ricorda il patto', () => {
  const p = crea(0, 22, 'test')
  p.case[0].r.fill(0)
  p.evento = { id: 0, k: 1 }
  expect(azione(p, { tipo: 'evento', i: 1 }).evento).toBeNull()
  p.evento = { id: 5, k: 1 }
  const q = azione(p, { tipo: 'evento', i: 0 })
  expect(q.debito).toEqual({ k: 1, turno: 3 })
  const r = azione(azione(q, { tipo: 'fine' }), { tipo: 'fine' })
  expect(r.evento).toEqual({ id: 6, k: 1 })
})
it('ricostruisce attacco e difesa dal registro locale fino al verdetto', () => {
  for (const h of [0, 1, 2, 3])
    for (const io of [h, (h + 1) % 4]) {
      const b = { id: 1, a: h % 2 ? 15 : 23, n: 12, att: 12, dif: 10, h, torri: [0, 1, 2, 3] }
      const g = ripeti(b, io)
      expect(g.S.torri).toHaveLength(4)
      comando(g, 'b')
      for (let i = 0; i < 500; i++) {
        if (i === 90) comando(g, 'scudi')
        if (i === 140) comando(g, 0)
        tick(g)
        g.S.ev = []
      }
      const r = ripeti(b, io, JSON.parse(JSON.stringify({ frame: g.frame, ordini: g.ordini })))
      expect(r.S).toEqual(g.S)
      for (let i = 0; i < 3700 && !r.S.esito; i++) tick(r)
      expect(r.S.esito).toBeTruthy()
    }
})
it('simula tutte le casate, con salvataggi e risoluzione automatica', () => {
  const tempi = [],
    vittorie = [0, 0, 0, 0],
    fini = {},
    eta = [0, 0, 0]
  for (let seed = 1; seed <= 250; seed++)
    for (const { id } of CASE) {
      let p = crea(id, seed, 'test')
      for (let m = 0; m < 500 && !p.fine; m++) {
        if (p.scontro) p = azione(p, { tipo: 'delega', id: p.scontro.id })
        else if (p.evento) p = azione(p, { tipo: 'evento', i: 1 })
        else if (!p.ordini || !cpu(p)) p = azione(p, { tipo: 'fine' })
        expect(p.case.every((c) => c.r.every((n) => n >= 0))).toBe(true)
        expect(p.zone.every((z) => z.n >= 1)).toBe(true)
      }
      expect(p.fine).toBeTruthy()
      tempi.push(p.turno)
      vittorie[p.fine.vincitori[0]]++
      fini[p.fine.motivo] = (fini[p.fine.motivo] ?? 0) + 1
      eta[p.case[id].eta]++
    }
  const media = tempi.reduce((a, b) => a + b) / tempi.length
  expect(media).toBeGreaterThan(18)
  expect(Math.max(...tempi)).toBeLessThanOrEqual(30)
  expect(eta[2]).toBeGreaterThan(700)
  console.info({ media, vittorie, fini, eta })
}, 90000)
