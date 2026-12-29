import { describe, expect, it } from 'vitest'
import { TORRI } from '../dati/torri'
import { costruisci, manda, migliora, perche, rispondi, ricavo, spegni, vendi } from './comandi'
import { ferisci, metti } from './danno'
import { levaPronta, tiraLeva } from './leve'
import { apriCarta, chiama, passo, premio, puoiChiamare } from './passo'
import { postiStrada } from './schieramento'
import { nuova, rendita, stelle } from './stato'
import { vicino } from './strade'

const secondi = (S, n) => { for (let i = 0; i < n * 30 && !S.esito; i++) passo(S) }
const ricca = (mappa, altro) => { const S = nuova({ mappa, ...altro }); S.oro = 99999; return S }
/** Un nemico fermo davanti alla torre, senza niente intorno. */
const davanti = (S, tipo, d) => { S.scala = 1; const n = metti(S, tipo, 'a', d); n.vel0 = 0; return n }

describe('monete e torri', () => {
  it('si costruisce solo pagando, e una piazzola tiene una torre sola', () => {
    const S = nuova({ mappa: 'sentiero' })
    S.oro = 100
    expect(costruisci(S, 0, 'arcieri')).toBeTruthy()
    expect(S.oro).toBe(30)
    expect(perche(S, 0, 'arcieri')).toBe('occupata')
    expect(perche(S, 1, 'arcieri')).toBe('oro')
    expect(costruisci(S, 1, 'arcieri')).toBeNull()
  })
  it('una torre appena messa si toglie a prezzo pieno, dopo l’ondata a sei decimi', () => {
    const S = ricca('guado'), t = costruisci(S, 0, 'mangano')
    expect(ricavo(t)).toBe(110)
    chiama(S)
    expect(ricavo(t)).toBe(66)
    const prima = S.oro
    expect(vendi(S, t)).toBe(true)
    expect(S.oro - prima).toBe(66)
    expect(S.torri).toHaveLength(0)
  })
  it('al terzo livello si sceglie un ramo, al quarto lo si finisce, e lì ci si ferma', () => {
    const S = ricca('porta')
    for (const [i, tipo] of ['arcieri', 'fanti', 'mangano', 'scudati', 'brina', 'tiratori', 'specchio'].entries()) {
      const t = costruisci(S, i % 2 ? postiStrada(S)[i * 2] : i, tipo)
      expect(migliora(S, t, 'a')).toBe(false)
      expect(migliora(S, t)).toBe(true)
      expect(migliora(S, t)).toBe(false)
      expect(migliora(S, t, i % 2 ? 'a' : 'b')).toBe(true)
      expect(t.liv).toBe(3)
      expect(migliora(S, t, i % 2 ? 'b' : 'a')).toBe(false); expect(migliora(S, t, i % 2 ? 'a' : 'b')).toBe(true)
      expect(migliora(S, t, i % 2 ? 'a' : 'b')).toBe(false)
    }
  })
  it('al massimo due mulini, e pagano solo loro', () => {
    const S = ricca('mercato'), base = rendita(S)
    expect(costruisci(S, 0, 'mulino')).toBeTruthy(); expect(costruisci(S, 1, 'mulino')).toBeTruthy()
    expect(perche(S, 2, 'mulino')).toBe('massimo')
    expect(rendita(S) - base).toBe(2 * TORRI.mulino.liv[0].rendita)
  })
})

describe('ondate', () => {
  it('chiamare prima paga, e di più col campo ancora pieno', () => {
    const S = ricca('sentiero')
    expect(premio(S)).toBe(0)
    chiama(S)
    expect(puoiChiamare(S)).toBe(false)
    secondi(S, 9)
    expect(puoiChiamare(S)).toBe(true)
    expect(premio(S)).toBe(25)
  })
  it('chi passa porta via mura, e a zero è persa', () => {
    const S = nuova({ mappa: 'sentiero' })
    chiama(S)
    secondi(S, 400)
    expect(S.esito).toBe('persa')
    expect(S.mura).toBe(0)
    expect(stelle(S)).toBe(0)
    expect(Object.keys(S.conti.passati)[0]).toMatch(/^\w+@a$/)
  })
  it('di ferro: una pietra sola e niente mulini', () => {
    const S = ricca('mercato', { modo: 'ferro' })
    expect(S.mura).toBe(1)
    expect(perche(S, 0, 'mulino')).toBe('vietata')
  })
})

describe('nemici e difese', () => {
  it('l’armatura ferma le frecce e non la luce', () => {
    const S = ricca('porta'), a = davanti(S, 'ariete', 4), b = davanti(S, 'ariete', 4)
    ferisci(S, a, 20, 'freccia'); ferisci(S, b, 20, 'luce')
    expect(b.vitaMax - b.vita).toBeGreaterThan((a.vitaMax - a.vita) * 2)
  })
  it('gli stormi volano dritti e le guardie non li fermano', () => {
    const S = ricca('moli')
    S.scala = 1
    const n = metti(S, 'stormo', 'a', 0)
    expect(n.strada).toBe('a^')
    expect(S.strade['a^'].lung).toBeLessThan(S.strade.a.lung)
  })
  it('il Comandante va dove lo si manda, solo sulla strada', () => {
    const S = ricca('sentiero'), { x, y } = S.comandante
    expect(manda(S, 0.2, 12.8)).toBe(false)
    const m = S.strade.a, i = 60
    expect(manda(S, m.px[i], m.py[i])).toBe(true)
    secondi(S, 8)
    expect(Math.hypot(S.comandante.x - m.px[i], S.comandante.y - m.py[i])).toBeLessThan(0.3)
    expect(Math.hypot(S.comandante.x - x, S.comandante.y - y)).toBeGreaterThan(0.5)
  })
  it('una torre che brucia si spegne col tocco', () => {
    const S = ricca('sentiero'), t = costruisci(S, 0, 'arcieri')
    expect(spegni(S, t)).toBe(false)
    t.fuoco = 8
    expect(spegni(S, t)).toBe(true)
    expect(t.fuoco).toBe(0)
  })
})

describe('leve e consiglio', () => {
  it('ogni leva funziona e poi va in ricarica', () => {
    for (const mappa of ['guado', 'bivio', 'cinghiale', 'rada', 'lago', 'porta']) {
      const S = ricca(mappa)
      S.scala = 1
      S.leve.forEach((l, i) => {
        const via = Object.keys(S.strade).find(k => vicino(S.strade[k], ...l.punto).lontano < 0.5) ?? 'a', n = metti(S, 'scudato', via, vicino(S.strade[via], ...l.punto).d)
        n.vita = n.vitaMax = 1e5; [n.x, n.y] = l.punto
        expect(tiraLeva(S, i), `${mappa} ${l.tipo}`).toBe(true)
        expect(levaPronta(l)).toBe(false)
        expect(tiraLeva(S, i)).toBe(false)
      })
      secondi(S, 80)
      expect(S.leve.every(levaPronta)).toBe(true)
    }
  })
  it('la carta ferma il gioco finché non si risponde, e non si paga con l’oro che non c’è', () => {
    const S = nuova({ mappa: 'sentiero' }), t = S.t
    apriCarta(S)
    passo(S)
    expect(S.t).toBe(t)
    S.carta = { id: 'mercenari' }; S.oro = 10
    expect(rispondi(S, 0)).toBe(false)
    expect(S.carta).toBeTruthy()
    rispondi(S, 1)
    expect(S.carta).toBeNull()
    expect(S.prossime.some(g => g.tipo === 'scudato')).toBe(true)
  })
})
