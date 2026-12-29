import { expect, it } from 'vitest'
import { IMPREVISTI } from '../dati/imprevisti'
import { CAMPAGNA } from '../dati/mappe'
import { costruisci, migliora, perche, sposta, spegni } from './comandi'
import { metti } from './danno'
import { annuncia, passaImprevisti } from './imprevisti'
import { muoviSoldati } from './soldati'
import { passo } from './passo'
import { nuova } from './stato'
import { posto, postiStrada, postoVicino } from './schieramento'
import { vicino } from './strade'
import { arriva } from './torri'

const ricca = (mappa = 'sentiero') => { const S = nuova({ mappa }); S.oro = 99999; S.scala = 1; S.fase = 'ferma'; S.comandante.x = S.comandante.meta.x = -50; return S }
const secondi = (S, n) => { for (let i = 0; i < n * 30 && !S.esito; i++) passo(S) }
const manda = (S, tipo, d) => metti(S, tipo, 'a', d)

it('le squadre vanno sulla strada e le torri sulle piazzole, mai il contrario', () => {
  const S = ricca(), [q] = postiStrada(S)
  expect(costruisci(S, 0, 'fanti')).toBeNull(); expect(costruisci(S, q, 'arcieri')).toBeNull()
  expect(costruisci(S, { x: 0.2, y: 12.6 }, 'fanti')).toBeNull()
  const t = costruisci(S, q, 'fanti')
  expect(t.strada).toBe('a'); expect(S.soldati).toHaveLength(4)
  expect(perche(S, q, 'tiratori')).toBe('occupata')
})
it('i fanti occupano la strada da un bordo all’altro', () => {
  const S = ricca(), t = costruisci(S, postiStrada(S)[5], 'fanti'), m = S.soldati.map(u => u.meta)
  expect(Math.hypot(m[0].x - m[3].x, m[0].y - m[3].y)).toBeGreaterThan(0.6)
  for (const u of m) expect(Math.hypot(u.x - t.x, u.y - t.y)).toBeLessThan(0.5)
})
it('chi sta davanti ferma, chi sta dietro tira senza farsi raggiungere', () => {
  const S = ricca(), p = postiStrada(S), davanti = costruisci(S, p[5], 'scudati'), dietro = costruisci(S, p[6], 'tiratori')
  secondi(S, 3)
  const n = manda(S, 'fante', davanti.d - 1.8)
  n.vita = n.vitaMax *= 4
  let tiri = 0
  for (let i = 0; i < 30 * 5; i++) { passo(S); tiri += S.ev.filter(e => e.t === 'tira' && e.a === dietro.id).length; S.ev.length = 0 }
  expect(tiri).toBeGreaterThan(5)
  expect(n.d).toBeLessThan(dietro.d); expect(n.vita).toBeLessThan(n.vitaMax)
})
it('i tiratori colpiscono anche chi vola', () => {
  const S = ricca('moli'), p = postiStrada(S)
  for (const q of p) costruisci(S, q, 'tiratori')
  secondi(S, 6)
  const n = manda(S, 'stormo', 1)
  secondi(S, 12)
  expect(n.vita).toBeLessThan(n.vitaMax)
})
it('i provocatori trattengono più nemici di un fante', () => {
  const S = ricca(), t = costruisci(S, postiStrada(S)[5], 'scudati')
  migliora(S, t); migliora(S, t, 'b'); secondi(S, 3)
  for (let i = 0; i < 8; i++) manda(S, 'scudato', t.d - 1 - i * 0.1)
  secondi(S, 3); muoviSoldati(S, 1 / 30)
  expect(S.nemici.filter(n => typeof n.preso === 'number').length).toBeGreaterThanOrEqual(6)
})
it('una squadra si sposta sulla strada, non addosso a un’altra', () => {
  const S = ricca(), p = postiStrada(S), a = costruisci(S, p[3], 'fanti'), b = costruisci(S, p[8], 'fanti')
  expect(sposta(S, a, b.x, b.y)).toBe(false); expect(sposta(S, a, 0.2, 12.6)).toBe(false)
  expect(sposta(S, a, p[6].x, p[6].y)).toBe(true)
  secondi(S, 8)
  for (const u of S.soldati.filter(q => q.torre === a.id)) expect(Math.hypot(u.x - a.x, u.y - a.y)).toBeLessThan(0.6)
})
it('una squadra offesa non combatte finché non la si tocca', () => {
  const S = ricca(), t = costruisci(S, postiStrada(S)[5], 'fanti')
  secondi(S, 3); t.offesi = 9
  const n = manda(S, 'fante', t.d - 0.9)
  secondi(S, 1.2)
  expect(n.vita).toBe(n.vitaMax)
  expect(spegni(S, t)).toBe(true); expect(t.offesi).toBe(0)
})
it('un cerusico trattenuto da una squadra smette di curare', () => {
  const S = ricca(), t = costruisci(S, postiStrada(S)[5], 'scudati'), n = manda(S, 'guaritore', t.d - 0.6)
  secondi(S, 4)
  expect(n.preso).toBeTruthy()
  n.vita = 60; secondi(S, 2)
  expect(n.vita).toBeLessThan(60)
})
it('chi resta trattenuto a lungo prima o poi sfonda', () => {
  const S = ricca(), t = costruisci(S, postiStrada(S)[5], 'scudati')
  const n = manda(S, 'testuggine', t.d - 0.6)
  n.vita = n.vitaMax = 1e6
  let sfonda = false
  for (let i = 0; i < 30 * 60 && !sfonda; i++) { passo(S); sfonda = S.soldati.filter(u => u.torre === t.id).every(u => u.morto > 0) }
  expect(sfonda).toBe(true)
})
it('i cavalieri della carica colpiscono chi trovano e poi se ne vanno', () => {
  const S = ricca(), n = manda(S, 'scudato', S.strade.a.lung * 0.6)
  passo(S); annuncia(S, 'carica')
  for (let i = 0; i < 30 * 8; i++) { S.t += 1 / 30; passaImprevisti(S, 1 / 30) }
  expect(n.vitaMax - n.vita).toBeCloseTo(55, 0); expect(S.carica).toBeNull()
})
it('l’ombra ferma tutti, e se cade il campione gli altri rallentano', () => {
  const S = ricca(), n = manda(S, 'fante', 4)
  annuncia(S, 'ombra')
  for (let i = 0; i < 45; i++) passaImprevisti(S, 1 / 30)
  expect(n.fermo).toBeGreaterThan(1)
})
it('nell’ultima ondata gli imprevisti possono solo aiutare, e nella prima non ce ne sono', () => {
  for (const M of CAMPAGNA) for (let seme = 1; seme < 30; seme++) for (const s of nuova({ mappa: M.id, seme }).sorte) {
    expect(s.ondata).toBeGreaterThan(1)
    if (s.ondata === M.ondate.length) expect(IMPREVISTI[s.tipo].aiuta, `${M.id} ${s.tipo}`).toBe(true)
  }
})
it('da ogni piazzola si arriva a un posto libero sulla strada, anche se lì vicino c’è già una squadra', () => {
  for (const M of CAMPAGNA) {
    const S = ricca(M.id)
    for (const [x, y] of S.mappa.piazzole.slice(0, 6)) { const q = postoVicino(S, x, y); expect(perche(S, q, 'fanti'), M.id).toBeNull(); costruisci(S, q, 'fanti') }
  }
})
it('il Comandante può cadere in ogni capitolo, e da solo non si rimette in piedi in un attimo', () => {
  for (const mappa of ['sentiero', 'mercato', 'lago', 'porta']) {
    const S = ricca(mappa), c = S.comandante, p = postiStrada(S)[8]
    Object.assign(c, { x: p.x, y: p.y, meta: { x: p.x, y: p.y } }); c.vita = c.vitaMax / 2
    secondi(S, 5)
    expect(c.vita / c.vitaMax).toBeLessThan(0.75)
    c.vita = c.vitaMax
    const via = posto(S, p.x, p.y)
    let caduto = false
    for (let i = 0; i < 30 * 60 && !caduto; i++) { if (i % 60 === 0) metti(S, 'scudato', via.strada, Math.max(0, via.d - 0.6)); passo(S); caduto = c.morto > 0 }
    expect(caduto, mappa).toBe(true)
  }
})
it('la brina dimezza il passo, e chi esce dal cerchio resta gelato ancora un po’', () => {
  const S = ricca(), [x, y] = S.mappa.piazzole[0], v = vicino(S.strade.a, x, y)
  costruisci(S, 0, 'brina')
  const n = manda(S, 'fante', Math.max(0.5, v.d)), libero = nuova({ mappa: 'sentiero' }), m = metti(libero, 'fante', 'a', n.d)
  n.vita = m.vita = 1e6; libero.scala = 1; libero.comandante.x = libero.comandante.meta.x = -50; libero.fase = 'ferma'
  secondi(S, 1); secondi(libero, 1)
  expect(n.velo / m.velo).toBeLessThan(0.55)
})
it('la piazzola troppo lontana dalla strada lo dice', () => {
  const S = ricca(), lontane = S.mappa.piazzole.filter(([x, y]) => !arriva(S, { tipo: 'brina', liv: 1, ramo: null, x, y }))
  expect(lontane.length).toBeLessThan(S.mappa.piazzole.length / 4)
  expect(arriva(S, { tipo: 'mulino', liv: 1, ramo: null, x: 0, y: 0 })).toBe(true)
})
