import { describe, expect, it } from 'vitest'
import { CASATE, DT, MISSIONI, NODI_MAPPA, viciniDi } from './costanti'
import { lanciaMissione } from './eventi'
import { preparaAttacco } from './attacco'
import { passo } from './passo'
import { nuovaPartita, zonaEsplorabile } from './stato'

function avanza(S, secondi) {
  for (let i = 0; i < secondi / DT; i++) passo(S)
}

function distanza(da, a) {
  const visti = new Set([da])
  const coda = [[da, 0]]
  while (coda.length) {
    const [qui, d] = coda.shift()
    if (qui === a) return d
    for (const v of viciniDi(qui)) if (!visti.has(v)) { visti.add(v); coda.push([v, d + 1]) }
  }
  return Infinity
}

describe('nebbia, esploratori e nemici da scoprire', () => {
  it('all’inizio si vede solo la propria città: il resto è nella nebbia', () => {
    for (const casata of ['rovere', 'malerba', 'salina', 'fornace']) {
      const S = nuovaPartita({ casata, seme: 4 })
      expect(S.nodi.filter((n) => n.scoperto).map((n) => n.id)).toEqual([casata])
    }
  })

  it('il grafo delle zone è simmetrico e da ogni sede si arriva a tutte le altre', () => {
    for (const n of NODI_MAPPA) for (const v of n.vicini) expect(viciniDi(v), `${v} manca di ${n.id}`).toContain(n.id)
    for (const casata of ['rovere', 'malerba', 'salina', 'fornace']) {
      const visti = new Set([casata])
      const coda = [casata]
      while (coda.length) {
        const qui = coda.shift()
        for (const v of viciniDi(qui)) if (!visti.has(v)) { visti.add(v); coda.push(v) }
      }
      expect(visti.size, `da ${casata} non si raggiunge tutto il regno`).toBe(NODI_MAPPA.length)
    }
  })

  it('gli esploratori partono solo verso una zona che confina con una scoperta', () => {
    const S = nuovaPartita({ casata: 'rovere' })
    expect(lanciaMissione(S, 'esplora', 'mulino_valle')).toBe(true)
    expect(lanciaMissione(S, 'esplora', 'malerba')).toBe(false)
    expect(lanciaMissione(S, 'esplora', 'bosco_nero')).toBe(false)
    avanza(S, 21)
    expect(S.nodi.find((n) => n.id === 'mulino_valle').scoperto).toBe(true)
    expect(zonaEsplorabile(S, 'rovine_nord')).toBe(true)
    expect(zonaEsplorabile(S, 'citta')).toBe(true)
    expect(lanciaMissione(S, 'esplora', 'rovine_nord')).toBe(true)
    expect(lanciaMissione(S, 'esplora', 'malerba')).toBe(false)
  })

  it('per ogni casata la sede rivale più vicina è a due esplorazioni: la nebbia pesa uguale per tutti', () => {
    for (const c of CASATE) {
      const rivali = CASATE.filter((x) => x.id !== c.id).map((x) => x.id)
      expect(Math.min(...rivali.map((r) => distanza(c.id, r))), c.nome).toBe(2)
    }
  })

  it('la nebbia si scioglie prima della prima razzia: due esplorazioni da 20 s contro i 105 s della razzia', () => {
    const m = MISSIONI.find((x) => x.id === 'esplora')
    for (const c of CASATE) {
      const S = nuovaPartita({ casata: c.id, seme: 3 })
      expect(S.prossimaRazzia.quando, c.nome).toBeGreaterThan(2 * m.durata)
      expect(S.risorse.oro, c.nome).toBeGreaterThanOrEqual(2 * m.costo.oro)
    }
  })

  it('una sede nemica si scopre con gli esploratori e solo allora si può spiare o attaccare', () => {
    const S = nuovaPartita({ casata: 'rovere' })
    expect(preparaAttacco(S, 'salina')).toBe(false)
    expect(lanciaMissione(S, 'esplora', 'salina')).toBe(false)
    expect(lanciaMissione(S, 'esplora', 'rovine_sud')).toBe(true)
    avanza(S, 21)
    expect(S.nodi.find((n) => n.id === 'rovine_sud').scoperto).toBe(true)
    expect(lanciaMissione(S, 'esplora', 'salina')).toBe(true)
    avanza(S, 21)
    expect(S.nodi.find((n) => n.id === 'salina').scoperto).toBe(true)
    expect(preparaAttacco(S, 'salina')).toBe(true)
    expect(preparaAttacco(S, 'malerba')).toBe(false)
  })
})
