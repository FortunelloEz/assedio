import { describe, expect, it } from 'vitest'
import { azione, cpu, crea } from './motore'
import { CASE } from './regno'
import { guida, novita, primaPreda, racconto } from './guida'

describe('i suggerimenti', () => {
  it.each(CASE)('accompagnano $nome dalla prima mossa alla fine del turno, un passo per volta', ({ id: io }) => {
    for (let seme = 1; seme <= 40; seme++) {
      let p = crea(io, seme, 'g')
      expect(guida(p, 'mappa', -1).segno).toBe('borgo')
      expect(guida(p, 'borgo', -1).segno).toBe('posto')
      expect(guida(p, 'borgo', 0).segno).toBe('opera0')
      p = azione(p, { tipo: 'lotto', a: 0, i: 0 })
      expect(guida(p, 'borgo', -1).segno).toBe('mappa')
      const a = primaPreda(p)
      expect(p.zone[a].re).toBe(-1)
      expect(guida(p, 'mappa', -1).segno).toBe('terra' + a)
      expect(guida(p, 'mappa', a).segno).toBe('marcia')
      p = azione(p, { tipo: 'marcia', da: CASE[io].sede, a, n: 8 })
      p = azione(p, { tipo: 'campo', id: p.scontro.id, vinta: true, persi: 1 })
      expect(guida(p, 'mappa', -1).segno).toBeUndefined()
      p.ordini = 0
      expect(guida(p, 'mappa', -1).segno).toBe('stagione')
      expect(guida(p, 'stagione', -1).segno).toBe('concludi')
    }
  })
  it('chi li chiude non li rivede, e non costa ordini', () => {
    const p = azione(crea(0, 1, 'g'), { tipo: 'guida', attiva: false })
    expect(guida(p, 'mappa', -1)).toBeNull()
    expect(p.ordini).toBe(3)
    expect(guida(azione(p, { tipo: 'guida', attiva: true }), 'mappa', -1)).toBeTruthy()
  })
  it('restano corti per tutta la partita e raccontano solo ciò che si vede', () => {
    let visti = 0
    for (const { id: io } of CASE)
      for (let seme = 1; seme <= 15; seme++) {
        let p = crea(io, seme, 'g')
        for (let m = 0; m < 600 && !p.fine; m++) {
          if (!p.scontro && !p.evento) {
            const { testo } = guida(p, 'mappa', -1)
            expect(testo.length).toBeLessThan(62)
            expect(testo).not.toMatch(/undefined|NaN/)
            if (novita(p).length) visti++
            for (const x of novita(p)) {
              expect(p.case[io].viste).toContain(x.a)
              expect(x.h).not.toBe(io)
            }
            expect(racconto(p)).not.toMatch(/undefined/)
          }
          if (p.scontro) p = azione(p, { tipo: 'delega', id: p.scontro.id })
          else if (p.evento) p = azione(p, { tipo: 'evento', i: 1 })
          else if (!p.ordini || !cpu(p)) p = azione(p, { tipo: 'fine' })
        }
      }
    expect(visti).toBeGreaterThan(100)
  })
  it('una partita salvata prima dei suggerimenti funziona lo stesso', () => {
    const p = crea(2, 3, 'g')
    delete p.guida
    delete p.cambi
    expect(guida(p, 'mappa', -1)).toBeTruthy()
    expect(racconto(azione(p, { tipo: 'fine' }))).toBeTypeOf('string')
  })
})
