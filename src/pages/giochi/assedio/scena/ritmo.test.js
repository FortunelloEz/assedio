import { expect, it } from 'vitest'
import { GRADINI, creaRitmo } from './ritmo'

const gira = (R, secondi, dt) => { for (let t = 0; t < secondi; t += dt()) R.passo(dt()) }
it('a sessanta fotogrammi non tocca niente', () => {
  const visti = [], R = creaRitmo(g => visti.push(g))
  gira(R, 30, () => 1 / 60)
  expect(visti).toEqual([])
})
it('se il telefono arranca scende finché torna fluido, e lì si ferma', () => {
  let g = 0
  const R = creaRitmo(x => { g = x })
  gira(R, 40, () => [0.03, 0.025, 0.0165, 0.0165][g])
  expect(g).toBe(2)
})
it('se scendere non serve torna com’era e non ci riprova', () => {
  const visti = [], R = creaRitmo(g => visti.push(g))
  gira(R, 60, () => 1 / 30)
  expect(visti).toEqual([1, 0])
})
it('non scende mai sotto l’ultimo gradino', () => {
  let g = 0
  const R = creaRitmo(x => { g = x })
  gira(R, 60, () => 0.09 * 0.8 ** g)
  expect(g).toBe(GRADINI.length - 1)
})
