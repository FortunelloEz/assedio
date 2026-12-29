import { expect, it } from 'vitest'
import { OPERE } from '../dati/feudi'
import { statDi } from '../dati/torri'
import { costruisci, migliora, rispondi, vietate } from './comandi'
import { metti } from './danno'
import { fotografa, iniziata, riprova } from './deposito'
import { fedeli, giudizio, insorgi, opera, passaAgguati, percheOpera } from './feudi'
import { briganti, congeda, richiama } from './ospiti'
import { chiama, passo } from './passo'
import { passaSalute } from './salute'
import { nuova, rendita } from './stato'
import { passaTrappole, percheTrappola, piazza } from './trappole'

const S0 = (mappa = 'corona') => { const S = nuova({ mappa, seme: 5 }); S.oro = 5000; S.scala = 1; return S }
const su = (S, d, strada = 'a') => ({ x: S.strade[strada].px[Math.round(d * 10)], y: S.strade[strada].py[Math.round(d * 10)] })

it('fuori dai feudi non cambia niente', () => {
  const S = nuova({ mappa: 'sentiero' })
  expect(S.feudi).toEqual([]); expect(S.richiami).toBe(0); expect(richiama(S)).toBe(false)
  expect(vietate(S)).toEqual(expect.arrayContaining(['campo', 'spedalieri', 'reali', 'reclute']))
  expect(percheTrappola(S, su(S, 5), 'pali')).toBe('occupata')
})
it('un’opera costa, alza il consenso e fa salire la corruzione; esattore e sgravio si escludono', () => {
  const S = S0(), prima = S.feudi[0].consenso
  expect(opera(S, 'pozzo', 0)).toBe(true)
  expect(S.feudi[0].consenso).toBe(prima + OPERE.pozzo.subito); expect(S.corruzione).toBeGreaterThan(0); expect(S.oro).toBe(5000 - OPERE.pozzo.costo)
  expect(percheOpera(S, 'pozzo', 0)).toBe('fatta')
  opera(S, 'sgravio', 0); opera(S, 'esattore', 0)
  expect(S.feudi[0].opere).toMatchObject({ esattore: 1 }); expect(S.feudi[0].opere.sgravio).toBeUndefined()
})
it('la corruzione mangia la rendita, e i giudici la abbassano', () => {
  const S = S0(), pulita = rendita(S)
  S.corruzione = 60
  expect(rendita(S)).toBeLessThan(pulita)
  opera(S, 'giudici')
  expect(S.corruzione).toBe(30)
})
it('alla scadenza il Re giudica una volta sola', () => {
  for (const [consenso, esito] of [[90, 'salva'], [20, 'persa']]) {
    const S = S0(), r = rendita(S)
    for (const f of S.feudi) f.consenso = consenso
    S.ondata = S.mappa.scadenza.ondata - 1; giudizio(S); expect(S.legge).toBeNull()
    S.ondata++; giudizio(S); expect(S.legge).toBe(esito)
    if (esito === 'persa') { S.ondata = 0; S.feudi.forEach(f => { f.consenso = 40 }); expect(rendita(S)).toBeLessThan(r) } else expect(fedeli(S)).toBe(3)
  }
})
it('i ribelli escono solo dai feudi ostili, e una spia li ferma', () => {
  const S = S0(); S.ondata = 7
  S.feudi.forEach((f, i) => { f.consenso = i ? 90 : 10 })
  insorgi(S); expect(S.agguati.map(a => a.strada)).toEqual(['a'])
  S.t += 60; passaAgguati(S); expect(S.nemici.every(n => n.tipo === 'ribelle')).toBe(true); expect(S.agguati).toEqual([])
  opera(S, 'spia', 0); insorgi(S); expect(S.agguati).toEqual([])
})
it('le reclute restano due ondate e poi tornano a casa', () => {
  const S = S0(), c = S.feudi[0].consenso
  expect(richiama(S)).toBe(true); expect(S.soldati).toHaveLength(6); expect(S.feudi[0].consenso).toBe(c - 5)
  expect(richiama(S)).toBe(false)
  S.ondata = 2; congeda(S); expect(S.soldati).toHaveLength(6)
  S.ondata = 3; congeda(S); expect(S.soldati).toHaveLength(0); expect(S.torri).toHaveLength(0)
})
it('i briganti pagati aiutano, quelli respinti attaccano, gli altri stanno a guardare', () => {
  const conta = patto => { let aiuti = 0, assalti = 0; for (let i = 0; i < 60; i++) { const S = nuova({ mappa: 'corona', seme: i + 1 }); S.patto = patto; S.ondata = 2; briganti(S); aiuti += S.torri.length; assalti += S.agguati.length } return [aiuti, assalti] }
  expect(conta(0)).toEqual([0, 0])
  const [a, b] = conta(1), [c, d] = conta(-1)
  expect(a).toBeGreaterThan(20); expect(a).toBeLessThan(50); expect(b).toBe(0)
  expect(d).toBeGreaterThan(8); expect(d).toBeLessThan(35); expect(c).toBe(0)
})
it('la peste ferisce, si attacca a chi è vicino, e gli spedalieri la tolgono', () => {
  const S = S0(), p = su(S, 9), t = costruisci(S, p, 'fanti')
  for (const u of S.soldati) { u.x = t.x; u.y = t.y }
  metti(S, 'untore', 'a', t.d); const n = S.nemici.at(-1); n.x = t.x; n.y = t.y
  passaSalute(S, 1 / 30)
  expect(S.soldati.every(u => u.peste > 0)).toBe(true)
  S.nemici = S.nemici.filter(q => q !== n)
  for (let i = 0; i < 60; i++) passaSalute(S, 1 / 30)
  const ferita = S.soldati[0].vita; expect(ferita).toBeLessThan(S.soldati[0].vitaMax)
  const q = costruisci(S, su(S, 10.2), 'spedalieri'); for (const u of S.soldati) if (u.torre === q.id) { u.x = q.x; u.y = q.y }
  for (const u of S.soldati) if (u.torre === t.id) { u.x = q.x; u.y = q.y }
  for (let i = 0; i < 90; i++) passaSalute(S, 1 / 30)
  expect(S.soldati[0].peste).toBe(0); expect(S.soldati[0].vita).toBeGreaterThan(ferita)
})
it('la fossa blocca e ferisce, il cavaliere ci lascia il triplo, e si consuma', () => {
  const S = S0(), p = su(S, 6), t = piazza(S, p, 'pali'), danni = {}
  expect(percheTrappola(S, p, 'pece')).toBe('occupata')
  for (const tipo of ['fante', 'cavalleria']) {
    metti(S, tipo, 'a', t.d); const n = S.nemici.at(-1); n.vita = n.vitaMax = 9999; n.x = t.x; n.y = t.y; t.riarmo = 0
    passaTrappole(S, 1 / 30); danni[tipo] = 9999 - n.vita; expect(n.fermo).toBeGreaterThan(0); S.nemici = []
  }
  expect(danni.cavalleria).toBeGreaterThan(danni.fante * 2.5)
  expect(t.cariche).toBe(4)
})
it('il quarto livello è più forte del terzo e non si supera', () => {
  const S = S0(), t = costruisci(S, 0, 'specchio')
  migliora(S, t); migliora(S, t, 'b'); const prima = statDi(t).danno
  expect(migliora(S, t, 'a')).toBe(false); expect(migliora(S, t, 'b')).toBe(true)
  expect(statDi(t).danno).toBeGreaterThan(prima); expect(migliora(S, t, 'b')).toBe(false)
})
it('patti: la tregua sfoltisce ma non tocca i capi, il predicatore converte', () => {
  const S = S0(); S.ondata = 11; S.prossime = [{ tipo: 'duca', quanti: 1, strada: 'a' }, { tipo: 'fante', quanti: 9, strada: 'b' }]
  S.carta = { id: 'figlio' }; rispondi(S, 0)
  expect(S.prossime.map(g => g.quanti)).toEqual([1, 6])
  S.carta = { id: 'predicatore' }; rispondi(S, 0); expect(S.velo).toBe(true)
})
it('un pozzo o una trappola bastano perché la partita si salvi', () => {
  expect(iniziata(S0())).toBe(false)
  const S = S0(); opera(S, 'pozzo', 0); expect(iniziata(S)).toBe(true)
  const Q = S0(); piazza(Q, su(Q, 6), 'pali'); expect(iniziata(Q)).toBe(true)
})
it('riprovare un’ondata riporta feudi, trappole e reclute com’erano', () => {
  const S = S0(); opera(S, 'pozzo', 0); piazza(S, su(S, 6), 'pali'); richiama(S)
  const f = fotografa(S); expect(f.feudi[0].opere).toEqual({ pozzo: 1 })
  chiama(S); S.foto = [f]; S.esito = 'persa'; S.feudi[0].consenso = 1; S.trappole = []
  const R = riprova(S, 0)
  expect(R.feudi[0].consenso).toBe(f.feudi[0].consenso); expect(R.trappole).toHaveLength(1); expect(R.torri.map(t => t.tipo)).toContain('reclute')
  for (let i = 0; i < 90; i++) passo(R)
  expect(R.esito).toBeNull()
})
