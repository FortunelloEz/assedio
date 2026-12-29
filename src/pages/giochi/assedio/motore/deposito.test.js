import { beforeEach, expect, it, vi } from 'vitest'
import { gioca } from '../prove/difensori'
import { SOLUZIONI } from '../prove/soluzioni'
import { costruisci } from './comandi'
import { butta, leggi, rimetti, ricetta, ripartenza, riprova, salva } from './deposito'
import { chiama, passo } from './passo'
import { postiStrada } from './schieramento'
import { nuova, stelle } from './stato'

beforeEach(() => { const m = new Map(); vi.stubGlobal('localStorage', { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }) })
const corri = (S, n = 3000) => { for (let i = 0; i < n && !S.esito && !S.carta; i++) passo(S); S.ev.length = 0; return S }
const impronta = S => JSON.stringify([S.ondata, S.oro, S.mura, S.conti, S.torri.map(t => [t.p, t.tipo, t.liv, t.ramo])])

it('uscire a metà ondata e rientrare riporta esattamente dov’era, senza regali', () => {
  const S = nuova({ mappa: 'sentiero', seme: 5 })
  costruisci(S, 0, 'arcieri'); costruisci(S, postiStrada(S)[4], 'fanti')
  chiama(S); corri(S, 200); salva('u', S)
  const R = leggi('u').S
  expect(R.campoVuoto).toBe(false)
  expect(R.nemici.map(n => [n.id, n.d, n.vita])).toEqual(S.nemici.map(n => [n.id, n.d, n.vita]))
  for (const Q of [S, R]) { corri(Q); Q.carta = null; corri(Q) }
  expect(impronta(R)).toBe(impronta(S))
})
it('chiamare, uscire e rientrare non paga il premio due volte', () => {
  let S = nuova({ mappa: 'sentiero', seme: 5 })
  S.oro = 900
  for (const p of [2, 3, 4, 5]) costruisci(S, p, 'arcieri')
  chiama(S)
  while (!S.campoVuoto) passo(S)
  chiama(S)
  const oro = S.oro, ondata = S.ondata
  for (let i = 0; i < 4; i++) { salva('u', S); S = leggi('u').S }
  expect([S.oro, S.ondata]).toEqual([oro, ondata])
  // Anche dalla foto, quella che si usa dopo una sconfitta: il conto è fermo e non c'è premio.
  const R = rimetti(ricetta(S), S.foto)
  expect(R.conto).toBeNull(); expect(R.oro).toBeLessThan(oro)
  for (let i = 0; i < 300; i++) passo(R)
  expect(R.ondata).toBe(ondata - 1)
})
it('dopo ondate chiamate in fila si dice da dove si riparte davvero', () => {
  const S = nuova({ mappa: 'sentiero' })
  S.oro = 5000
  for (let p = 0; p < 7; p++) costruisci(S, p, 'arcieri')
  chiama(S)
  while (!S.campoVuoto) passo(S)
  for (let k = 0; k < 2; k++) { chiama(S); while (S.coda.length) passo(S) }
  expect(S.ondata).toBe(3)
  expect(ripartenza(S)).toBe(riprova(S).ondata + 1)
  expect(ripartenza(S)).toBe(2)
})
it('la stessa partita ripresa due volte finisce nello stesso modo', () => {
  const { S } = gioca('guado', SOLUZIONI.guado.piano, { finoA: 4 })
  const uno = rimetti(ricetta(S), S.foto), due = rimetti(ricetta(S), JSON.parse(JSON.stringify(S.foto)))
  for (const R of [uno, due]) { R.carta = null; chiama(R); corri(R) }
  expect(uno.ondata).toBeGreaterThan(2)
  expect(impronta(uno)).toBe(impronta(due))
})
it('dopo una sconfitta si riprova l’ondata, e le stelle si fermano a due', () => {
  const S = nuova({ mappa: 'sentiero' })
  costruisci(S, postiStrada(S)[4], 'fanti'); chiama(S)
  while (!S.esito) { S.carta = null; corri(S) }
  expect(S.esito).toBe('persa')
  const R = riprova(S)
  expect(R.esito).toBeNull(); expect(R.mura).toBeGreaterThan(0); expect(R.torri).toHaveLength(1)
  R.esito = 'vinta'; R.mura = R.muraMax
  expect(stelle(R)).toBe(2)
})
it('un salvataggio rotto o di un’altra versione non apre niente', () => {
  for (const x of ['{rotto', '{"v":1,"mappa":"guado","foto":[{}]}', '{"v":2,"mappa":"boh","foto":[{}]}', '{"v":2,"mappa":"guado","foto":[]}', '7']) { localStorage.setItem('assedio_partita_u', x); expect(leggi('u')).toBeNull() }
  butta('u'); expect(leggi('u')).toBeNull()
})
