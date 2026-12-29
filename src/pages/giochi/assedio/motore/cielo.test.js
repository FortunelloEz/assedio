import { describe, expect, it } from 'vitest'
import { CARTE, adatta } from '../dati/consiglio'
import { GIURAMENTI, ammesso } from '../dati/giuramenti'
import { CAMPAGNA, NOTTI } from '../dati/mappe'
import { NEMICI, rimedi } from '../dati/nemici'
import { guida } from '../schermate/battaglia/guida'
import { istantanea, lato } from '../schermate/battaglia/istantanea'
import { cieloScoperto } from './cielo'
import { costruisci } from './comandi'
import { metti } from './danno'
import { levaPronta, tiraLeva } from './leve'
import { leggi } from './ondate'
import { passo } from './passo'
import { nuova, vietate } from './stato'

const TUTTE = [...CAMPAGNA, ...NOTTI]
describe('quello che il gioco dice è vero', () => {
  it.each(TUTTE.map(M => [M.id, M]))('%s: ogni strada ha un nome suo', (_, M) => {
    const nomi = Object.keys(M.strade).map(k => lato(M, k))
    expect(new Set(nomi).size).toBe(nomi.length)
  })
  it('contro ogni nemico si consiglia qualcosa che in quella mappa esiste', () => {
    for (const M of CAMPAGNA) for (const modo of ['guerra', 'ferro']) {
      const no = vietate({ mappa: M, modo }), leve = (M.leve ?? []).map(l => l.tipo)
      for (const t of new Set(M.ondate.flatMap(o => leggi(o).map(g => g.tipo)))) {
        const r = rimedi(t, { no, leve })
        expect(r, `${M.id} ${t}`).not.toBe('')
        if (no.includes('specchio')) expect(r).not.toMatch(/specchio|occhio di sole/)
      }
    }
    expect(Object.keys(NEMICI).every(t => rimedi(t))).toBe(true)
  })
  it('nessuna carta offre leve o torri che non ci sono', () => {
    const buone = CARTE.filter(c => adatta(c, { no: ['specchio', 'mulino'], leve: [] })).map(c => c.id)
    expect(buone).not.toContain('veggente'); expect(buone).not.toContain('ingegnere')
    expect(buone.length).toBeGreaterThan(8)
  })
  it('di ferro non valgono i giuramenti che si pagano in mura', () => {
    expect(GIURAMENTI.filter(g => !ammesso(g, 'ferro')).map(g => g.id)).toEqual(['decima', 'pietra'])
    expect(nuova({ mappa: 'porta', modo: 'ferro', giuramenti: ['pietra'] }).mk.ultima).toBeUndefined()
  })
})
it('se arrivano stormi e nessuno copre la rotta si viene avvisati, e l’avviso sparisce quando è coperta', () => {
  const S = nuova({ mappa: 'moli' })
  S.oro = 9999; S.prossime = leggi('4c')
  costruisci(S, 1, 'mangano')
  expect(cieloScoperto(S)).toEqual(['a^'])
  expect(guida(S, istantanea(S), null)).toContain('stormi')
  S.mappa.piazzole.forEach((_, p) => costruisci(S, p, 'arcieri'))
  expect(cieloScoperto(S)).toEqual([])
})
it('il cancello si riapre da solo', () => {
  const S = nuova({ mappa: 'bivio' })
  S.scala = 1; S.fase = 'ferma'
  const arrivo = () => { const n = metti(S, 'fante', 'b'); for (let i = 0; i < 30 * 6; i++) passo(S); return n.strada }
  S.comandante.x = S.comandante.meta.x = -50
  expect(tiraLeva(S, 0)).toBe(true)
  expect(arrivo()).toBe('a')
  for (let i = 0; i < 30 * 34; i++) passo(S)
  expect(levaPronta(S.leve[0])).toBe(true)
  S.mura = 12; S.esito = null
  expect(arrivo()).toBe('b')
})
