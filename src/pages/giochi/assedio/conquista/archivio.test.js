// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest'
import { crea } from './motore'
import { archivio } from './archivio'
vi.mock('../../../../lib/supabase', () => ({ supabase: null }))

function database() {
  const db = {
    r: null,
    offline: false,
    perdi: false,
    from() {
      let valori, attesa
      return {
        select() {
          return this
        },
        eq(k, v) {
          if (k === 'revisione') attesa = v
          return this
        },
        insert(v) {
          valori = v
          return this
        },
        update(v) {
          valori = v
          return this
        },
        abortSignal() {
          return this
        },
        async maybeSingle() {
          if (db.offline) throw Error()
          if (valori) {
            if (attesa !== db.r?.revisione) return { data: null }
            db.r = valori
            if (db.perdi) {
              db.perdi = false
              throw Error()
            }
          }
          return { data: db.r }
        },
      }
    },
  }
  return db
}
it('isola la campagna, conserva la versione offline e rileva un altro ramo', async () => {
  const db = database(),
    a = archivio('a', db),
    p = crea(1, 1, 'p')
  localStorage.setItem('assedio_partita_a', 'campagna')
  a.salva(p)
  await vi.waitFor(() => expect(a.leggi().stato).toBe('Sincronizzato'))
  db.offline = true
  a.salva({ ...p, turno: 13 })
  await vi.waitFor(() => expect(a.leggi().stato).toMatch(/Offline/))
  db.r = { revisione: 'pc', partita: { ...p, turno: 12 } }
  db.offline = false
  await a.sincronizza()
  expect(a.leggi().conflitto.partita.turno).toBe(12)
  expect(a.leggi().p.turno).toBe(13)
  a.scegli(true)
  await vi.waitFor(() => expect(db.r.partita.turno).toBe(13))
  expect(localStorage.getItem('assedio_partita_a')).toBe('campagna')
  expect(archivio('b', database()).leggi().p).toBeUndefined()
})
it('recupera la risposta persa e conserva gli ordini successivi', async () => {
  const db = database(),
    a = archivio('c', db),
    p = crea(0, 2, 'q')
  db.perdi = true
  a.salva(p)
  await vi.waitFor(() => expect(a.leggi().stato).toMatch(/Offline/))
  a.salva({ ...p, ordini: 2 })
  a.salva({ ...p, ordini: 1 })
  await vi.waitFor(() => expect(a.leggi().stato).toBe('Sincronizzato'))
  expect(db.r.partita.ordini).toBe(1)
})
