import { expect, it } from 'vitest'
import { CAMPAGNA } from './dati/mappe'
import { aperta, giuramentiAperti, guadagni, notteAperta, prossima, stelleTutte } from './progressi'

it('si comincia dalla prima mappa e le altre si aprono vincendo, non contando le stelle', () => {
  expect(CAMPAGNA.filter(m => aperta({}, m.id)).map(m => m.id)).toEqual(['sentiero'])
  expect(prossima({}).id).toBe('sentiero')
  const r = { as_sentiero: 1 }
  expect(aperta(r, 'guado')).toBe(true); expect(aperta(r, 'bivio')).toBe(false); expect(aperta(r, 'boh')).toBe(false)
  expect(prossima(Object.fromEntries(CAMPAGNA.map(m => [`as_${m.id}`, 1])))).toBeNull()
})
it('i feudi si aprono finito il primo capitolo, poi uno alla volta', () => {
  expect(aperta({ as_bivio: 3 }, 'contea')).toBe(false)
  expect(aperta({ as_cinghiale: 1 }, 'contea')).toBe(true); expect(aperta({ as_cinghiale: 1 }, 'boscaglia')).toBe(false)
  expect(aperta({ as_contea: 1 }, 'boscaglia')).toBe(true)
})
it('giuramenti con le stelle, Senza alba col primo capitolo', () => {
  expect(giuramentiAperti({})).toHaveLength(0)
  expect(giuramentiAperti({ as_sentiero: 3 })).toHaveLength(1)
  expect(notteAperta({ as_bivio: 3 })).toBe(false); expect(notteAperta({ as_cinghiale: 1 })).toBe(true)
  expect(stelleTutte({ as_sentiero: 9, as_guado: 2, as_notte: 30, assedio: 4000 })).toBe(5)
})
it('si salva solo quello che si è vinto', () => {
  const S = { mappa: { id: 'guado' }, modo: 'guerra', esito: 'persa', ondata: 7 }
  expect(guadagni(S, 0)).toEqual([])
  expect(guadagni({ ...S, esito: 'vinta', modo: 'ferro' }, 3)).toEqual([['as_guado', 3], ['as_guado_ferro', 1]])
  expect(guadagni({ ...S, mappa: { id: 'notte', notte: true }, ondata: 7 }, 0)).toEqual([['as_notte', 6]])
})
