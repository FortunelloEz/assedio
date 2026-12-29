import { describe, expect, it } from 'vitest'
import { DT } from './costanti'
import { costruisciTorre, riparaDifese } from './edifici'
import { passo } from './passo'
import { nuovaPartita } from './stato'

function avanza(S, secondi) {
  for (let i = 0; i < secondi / DT; i++) passo(S)
}

describe('ricostruzione delle difese, per il giocatore e per i rivali', () => {
  it('il giocatore rialza Porta e Castello e ricostruisce le torri del campo', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 5 })
    S.risorse.legno = 120
    S.risorse.pietra = 120
    S.portaHp = 0
    S.portaRotta = true
    S.castelloHp = 40
    expect(riparaDifese(S)).toBe(true)
    expect(S.portaHp).toBe(S.portaMax)
    expect(S.portaRotta).toBe(false)
    expect(S.castelloHp).toBe(S.castelloMax)
    expect(costruisciTorre(S, 't4', 'arcieri')).toBe(true)
    expect(S.piazzole.find((p) => p.id === 't4').tipo).toBe('arcieri')
  })

  it('i rivali ricostruiscono la Porta col tempo, spendendo pietra', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 8 })
    S.prossimoEventoT = 1e9
    S.prossimaRazzia = null
    const r = S.rivali[0]
    expect(r.portaMax).toBe(r.portaHp)
    r.portaHp = 40
    avanza(S, 30)
    expect(r.portaHp).toBeGreaterThan(40)
    expect(r.portaHp).toBeLessThanOrEqual(r.portaMax)
    avanza(S, 90)
    expect(r.portaHp).toBe(r.portaMax)
  })
})
