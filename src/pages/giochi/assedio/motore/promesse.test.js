// Quello che il gioco scrive deve essere quello che il motore fa.
import { describe, expect, it } from 'vitest'
import { MAPPA, NOTTI } from '../dati/mappe'
import { contaMura, voci } from '../dati/numeri'
import { TORRI } from '../dati/torri'
import { costruisci, libera, rispondi } from './comandi'
import { metti } from './danno'
import { spiegaLeva } from './leve'
import { chiama, passo } from './passo'
import { postiStrada } from './schieramento'
import { muoviSoldati } from './soldati'
import { nuova } from './stato'

/** Danno al secondo di una squadra contro un nemico solo, fermo e senza corazza. */
function mischia(tipo, nemico) {
  const S = nuova({ mappa: 'sentiero', seme: 3 })
  Object.assign(S, { oro: 1e6, scala: 1 }); Object.assign(S.comandante, { x: -50, y: -50, meta: { x: -50, y: -50 } })
  costruisci(S, postiStrada(S)[8], tipo)
  const [t] = S.torri
  metti(S, nemico, t.strada)
  const n = Object.assign(S.nemici[0], { vita: 1e9, vitaMax: 1e9, arm: 0, x: t.x, y: t.y })
  for (const u of S.soldati) Object.assign(u, u.meta)
  for (let i = 0; i < 240; i++) { for (const u of S.soldati) u.vita = u.vitaMax; muoviSoldati(S, 1 / 30) }
  return (1e9 - n.vita) / 8
}
const mostrato = tipo => Object.fromEntries(voci(tipo, TORRI[tipo].liv[0]))

describe('le promesse', () => {
  it.each(['fanti', 'scudati'])('%s: il danno scritto è quello contro un nemico solo', tipo => {
    expect(mischia(tipo, 'testuggine')).toBeCloseTo(+mostrato(tipo)['Danno di un uomo'], 0)
    expect(mischia(tipo, 'ariete')).toBe(0)
  })
  it('chi tira conta tutta la squadra: le frecce vanno sullo stesso bersaglio', () => {
    expect(mostrato('tiratori')).toHaveProperty('Danno al secondo')
  })
  it.each([['a campo vuoto', false], ['in anticipo', true]])('i convertiti restano una ondata sola, chiamata %s', (_, prima) => {
    const S = nuova({ mappa: 'corona', seme: 4 })
    if (prima) Object.assign(S, { ondata: 1, fase: 'ondata', campoVuoto: false })
    S.velo = true; S.prossime = [{ tipo: 'velato', quanti: 6, strada: 'a', dopo: null }]
    chiama(S)
    expect(S.torri.find(t => t.tipo === 'convertiti').fino).toBe(S.ondata)
    S.coda = []; S.velo = false; S.patto = 0; chiama(S)
    expect(S.torri.some(t => t.tipo === 'convertiti')).toBe(false)
  })
  it('la nebbia finisce con l’ondata', () => {
    const S = nuova({ mappa: 'sentiero', seme: 1 })
    chiama(S)
    Object.assign(S, { coda: [], nemici: [], sorte: [], breve: [{ tipo: 'nebbia', k: { raggio: 0.8 }, t: 5, dura: 12 }] })
    passo(S)
    expect([S.fase, S.breve, S.mk.raggio]).toEqual(['attesa', [], undefined])
  })
  it('le pietre in più del Consiglio si tengono e si contano a parte', () => {
    const S = nuova({ mappa: 'moli', seme: 1 })
    S.oro = 500; S.carta = { id: 'muratori' }; rispondi(S, 0)
    expect(contaMura(S.mura, S.muraMax)).toEqual({ base: 12, extra: 2 })
    expect(contaMura(7, 12)).toEqual({ base: 7, extra: 0 })
  })
  it('del ponte si parla solo dove c’è', () => {
    for (const M of Object.values(MAPPA)) for (const l of M.leve ?? []) if (l.tipo !== 'ponte') {
      const ponte = M.leve.some(q => q.tipo === 'ponte')
      expect([M.id, l.tipo, ponte || !spiegaLeva(l.tipo, M.leve).includes('ponte')]).toEqual([M.id, l.tipo, true])
    }
    expect(spiegaLeva('diga', MAPPA.cinghiale.leve)).toContain('il triplo')
  })
  it('toccare una leva muta manda il Comandante a liberarla, dove il Re Muto arriva', () => {
    for (const M of [MAPPA.porta, ...NOTTI]) for (const i of (M.leve ?? []).keys()) {
      const S = nuova({ mappa: M.id, seme: 2 })
      S.leve[i].muta = 999
      expect([M.id, M.leve[i].tipo, libera(S, S.leve[i]).ok]).toEqual([M.id, M.leve[i].tipo, true])
      for (let k = 0; k < 1800 && S.leve[i].muta; k++) passo(S)
      expect([M.id, M.leve[i].tipo, S.leve[i].muta]).toEqual([M.id, M.leve[i].tipo, 0])
    }
    const S = nuova({ mappa: 'porta', seme: 2 }); S.comandante.morto = 4.2
    expect(libera(S, S.leve[0])).toEqual({ ok: false, dice: 'Il Comandante è a terra, torna fra 5 secondi' })
  })
})
