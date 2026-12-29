import { expect, it } from 'vitest'
import { CARTE } from '../dati/consiglio'
import { MAPPA } from '../dati/mappe'
import { costruisci, manda, rispondi } from './comandi'
import { ferisci, inVolo, metti, travolge } from './danno'
import { fotografa, rimetti } from './deposito'
import { MASSIMO, PER_TIPO, compagni, intesa } from './intesa'
import { levaPronta, tiraLeva } from './leve'
import { apriCarta, chiama, passo } from './passo'
import { nuova } from './stato'
import { vicino } from './strade'

const secondi = (S, n, finche = () => false) => { for (let i = 0; i < n * 30 && !S.esito && !finche(); i++) passo(S) }
const ricca = mappa => { const S = nuova({ mappa }); S.oro = 99999; S.scala = 1; S.comandante.morto = 999; return S }
const leva = (S, tipo) => S.leve.findIndex(l => l.tipo === tipo)
const fatti = (S, t) => S.ev.filter(e => e.t === t)

it('una leva senza bersaglio non si spreca', () => {
  for (const [mappa, tipo] of [['rada', 'balista'], ['guado', 'diga'], ['passo', 'frana'], ['bivio', 'tronchi'], ['moli', 'botti']]) {
    const S = ricca(mappa), i = leva(S, tipo)
    expect(tiraLeva(S, i), tipo).toBe(false)
    expect(levaPronta(S.leve[i]), tipo).toBe(true)
    expect(S.conti.leve).toBe(0)
  }
})
it('chi è fermo al ponte alzato prende il triplo dalla chiusa', () => {
  const danno = ponte => {
    const S = ricca('cinghiale'), d = vicino(S.strade.a, ...S.leve[leva(S, 'ponte')].punto).d
    if (ponte) tiraLeva(S, leva(S, 'ponte'))
    const n = metti(S, 'scudato', 'a', d - 0.6); n.vita = n.vitaMax = 1e5
    secondi(S, ponte ? 1 : 0.1)
    n.fermato = ponte ? 0.3 : 0
    const prima = n.vita
    expect(tiraLeva(S, leva(S, 'diga'))).toBe(true)
    return prima - n.vita
  }
  expect(danno(true) / danno(false)).toBeGreaterThan(2.9)
})
it('il Cinghiale raspa, carica, e il ponte alzato lo butta giù di sella', () => {
  const S = ricca('cinghiale'), i = leva(S, 'ponte'), d = vicino(S.strade.a, ...S.leve[i].punto).d
  const n = metti(S, 'cinghiale', 'a', d - 2); n.vita = n.vitaMax * 0.7
  secondi(S, 1)
  expect(n.fase).toBe('fiuta'); expect(fatti(S, 'fiuta')).toHaveLength(1)
  tiraLeva(S, i)
  secondi(S, 5, () => n.fase === 'piedi')
  expect(n.fase).toBe('piedi'); expect(travolge(n)).toBe(false); expect(n.arm).toBeLessThan(5)
  expect(fatti(S, 'disarcionato')).toHaveLength(1)
})
it('senza leva il Cinghiale carica, travolge e poi riprende fiato', () => {
  const S = ricca('cinghiale'), n = metti(S, 'cinghiale', 'a', 1); n.vita = n.vitaMax * 0.7
  secondi(S, 4, () => n.fase === 'carica')
  expect(travolge(n)).toBe(true)
  secondi(S, 5, () => n.fase === 'fiato')
  expect(n.fase).toBe('fiato'); expect(travolge(n)).toBe(false)
})
it('la balista abbatte la Viverna solo mentre prende fiato', () => {
  const S = ricca('rada'), i = leva(S, 'balista'); costruisci(S, 0, 'mangano')
  const n = metti(S, 'viverna', 'b', 1); n.vita = n.vitaMax = 1e5; S.torri[0].pronta = 1e9
  tiraLeva(S, i); expect(inVolo(n)).toBe(true)
  S.leve[i].pronta = S.leve[i].attiva = 0
  secondi(S, 30, () => n.mira)
  expect(n.mira).toBeTruthy()
  tiraLeva(S, i)
  expect(inVolo(n)).toBe(false); expect(fatti(S, 'abbattuta')).toHaveLength(1)
  const d = n.d; secondi(S, 3); expect(n.d).toBe(d)
  secondi(S, 7); expect(inVolo(n)).toBe(true)
})
it('il Re Muto zittisce una leva, e il Comandante la libera', () => {
  for (const libera of [false, true]) {
    const S = ricca('porta'); S.comandante.morto = 0; S.aperta = true
    const n = metti(S, 'remuto', 'a', 0.5); n.vita = n.vitaMax * 0.4; n.arm = 999
    secondi(S, 4, () => S.leve.some(l => l.muta > 0))
    const i = S.leve.findIndex(l => l.muta > 0), l = S.leve[i]
    expect(l).toBeTruthy(); expect(tiraLeva(S, i)).toBe(false)
    if (libera) Object.assign(S.comandante, { x: l.punto[0], y: l.punto[1] })
    else Object.assign(S.comandante, { x: 4.5, y: 0.5, meta: { x: 4.5, y: 0.5 } })
    secondi(S, 0.2)
    expect(l.muta > 0).toBe(!libera)
  }
})
it('dove può comparire il Re Muto, ogni leva si raggiunge dalla strada', () => {
  for (const id of ['porta', 'notte', 'notte2']) { const S = nuova({ mappa: id }); for (const l of S.leve) expect(Math.min(...Object.keys(MAPPA[id].strade).map(k => vicino(S.strade[k], ...l.punto).lontano)), `${id} ${l.tipo}`).toBeLessThan(0.6) }
})
it('torri diverse vicine si aiutano, quelle uguali no', () => {
  const S = ricca('mercato'), t = { tipo: 'arcieri', x: 4, y: 4 }, q = (tipo, x = 4.5) => ({ tipo, x, y: 4 })
  S.torri = [t, q('arcieri'), q('mulino'), q('brina', 9)]
  expect(intesa(S, t)).toBe(1)
  S.torri.push(q('mangano'), q('mangano'), q('brina'))
  expect(compagni(S, t)).toHaveLength(2); expect(intesa(S, t)).toBeCloseTo(1 + 2 * PER_TIPO)
  S.torri.push(q('specchio'), q('fanti'), q('tiratori'))
  expect(intesa(S, t)).toBeCloseTo(1 + MASSIMO * PER_TIPO)
})
it('il danno si segna a chi l’ha fatto, e mai più della vita che restava', () => {
  const S = ricca('sentiero'), n = metti(S, 'fante', 'a', 3), v = n.vita
  ferisci(S, n, 1e6, 'luce', { chi: 7 })
  expect(S.conti.danni[7]).toBe(v)
})

it('chi chiama le ondate in fila riceve lo stesso i suoi Consigli', () => {
  const S = nuova({ mappa: 'sentiero', seme: 3 }); S.muraMax = S.mura = 9999
  const pulisci = () => { S.coda = []; S.nemici = []; S.evento = null }
  for (let i = 0; i < 4; i++) { S.coda = []; expect(chiama(S)).toBe(true) }
  pulisci(); passo(S)
  expect(S.carta).toBeTruthy(); expect(S.sentiti).toBe(1)
  S.carta = null; chiama(S); pulisci(); passo(S)
  expect(S.carta).toBeTruthy(); expect(S.sentiti).toBe(2)
})
it('le storie del Consiglio hanno un seguito, e dipende da com’è andata', () => {
  for (const c of CARTE.filter(q => q.storia)) {
    const s = c.scelte.findIndex(q => q.poi), scelta = c.scelte[s]
    for (const id of [scelta.poi, scelta.senno].filter(Boolean)) expect(CARTE.find(q => q.id === id)?.seguito, id).toBe(true)
    for (const persa of [false, true]) {
      const S = nuova({ mappa: 'fuochi' }); S.oro = 500; S.carta = { id: c.id }
      expect(rispondi(S, s)).not.toBe(false)
      const R = rimetti({ mappa: 'fuochi', modo: 'guerra', giuramenti: [], seme: 1 }, [fotografa(S)])
      if (persa) R.mura--
      apriCarta(R)
      expect(R.carta.id).toBe(persa && scelta.senno ? scelta.senno : scelta.poi)
    }
  }
})
it('un seguito non esce mai da solo, e una storia non comincia all’ultimo Consiglio', () => {
  for (let seme = 1; seme < 120; seme++) for (const sentiti of [1, 2, 3]) {
    const S = nuova({ mappa: 'fuochi', seme }); S.sentiti = sentiti; apriCarta(S)
    const c = CARTE.find(q => q.id === S.carta.id)
    expect(c.seguito).toBeFalsy(); if (sentiti === 3) expect(c.storia).toBeFalsy()
  }
})
it('il Comandante va dove serve', () => { const S = nuova({ mappa: 'porta' }); expect(manda(S, ...S.leve[0].punto)).toBeTruthy() })
