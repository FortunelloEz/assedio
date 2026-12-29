import { expect, it } from 'vitest'
import { dado, gioca, pianoMisto, pianoSolo } from '../prove/difensori'
import { CAMPAGNA } from './mappe'

// La torre sola più forte di ogni mappa, misurata: se una modifica la fa diventare la risposta a tutto, qui si vede.
const PIU_FORTE = { sentiero: ['mangano', 'b'], guado: ['mangano', 'b'], bivio: ['mangano', 'b'], cinghiale: ['mangano', 'b'], moli: ['specchio', 'a'], mercato: ['tiratori', 'b'], cisterne: ['tiratori', 'b'], rada: ['mangano', 'b'], passo: ['specchio', 'b'], lago: ['specchio', 'b'], fuochi: ['specchio', 'b'], porta: ['specchio', 'b'], contea: ['tiratori', 'b'], boscaglia: ['mangano', 'b'], lazzaretto: ['mangano', 'b'], corona: ['tiratori', 'b'] }
const PARTITE = 10
it.each(CAMPAGNA.map(M => [M.id]))('%s: una torre sola non rende più di una difesa mista', { timeout: 60000 }, id => {
  const vinte = piano => { let v = 0; for (let i = 0; i < PARTITE; i++) if (gioca(id, piano(dado(i + 50)), { seme: i + 1 }).vinta) v++; return v }
  expect(vinte(r => pianoSolo(id, ...PIU_FORTE[id], r))).toBeLessThanOrEqual(vinte(r => pianoMisto(id, r)) + 1)
})
