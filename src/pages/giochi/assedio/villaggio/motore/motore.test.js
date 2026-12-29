import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { caricaVillaggio, salvaVillaggio, cancellaVillaggio } from './archivio'
import { chiudiAttacco, comandoAttacco, preparaAttacco } from './attacco'
import { avviaOndata } from './combattimento'
import { DT, EVENTI, LOTTI_VILLAGGIO, MISSIONI } from './costanti'
import { racimola } from './economia'
import {
  armaSoldato,
  assegnaLavoratore,
  costruisciLotto,
  costruisciTorre,
  creaAbitante,
  demolisciLotto,
  riparaLotto,
  spostaLotto,
} from './edifici'
import { lanciaMissione, scegliEvento } from './eventi'
import { passo } from './passo'
import { simulaPartita } from './simula'
import { lavoratoriLiberi, nuovaPartita, soldatiRiserva } from './stato'
import { D_PORTA, lunghezzaStrada } from './strada'

beforeEach(() => {
  const m = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('Assedio · Villaggio vivo — motore puro', () => {
  it('è deterministico con stesso seme e stesse mosse', () => {
    const a = simulaPartita({ seme: 42, secondi: 150 })
    const b = simulaPartita({ seme: 42, secondi: 150 })
    expect(a.S.t).toBeCloseTo(b.S.t, 6)
    expect(a.S.risorse).toEqual(b.S.risorse)
    expect(a.S.castelloHp).toBe(b.S.castelloHp)
    expect(a.S.portaHp).toBe(b.S.portaHp)
    expect(a.S.stats).toEqual(b.S.stats)
  })

  it('le tre casate rivali rafforzano le proprie sedi mentre il tempo del borgo avanza', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 7 })
    const difese = rivale => rivale.torri.length + rivale.soldati
    const prima = S.rivali.map(difese)

    for (let i = 0; i < 120 / DT; i++) passo(S, DT)

    expect(S.rivali).toHaveLength(3)
    S.rivali.forEach((rivale, i) => expect(difese(rivale), rivale.nome).toBeGreaterThan(prima[i]))
  })

  it('armare un soldato occupa uno slot abitante e toglie braccia al lavoro', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 7 })
    expect(costruisciLotto(S, 3, 'caserma')).toBe(true)
    for (let i = 0; i < 450; i++) passo(S, DT)
    expect(S.lotti[3].pronto).toBe(true)

    const liberiPrima = lavoratoriLiberi(S).length
    const popPrima = S.abitanti.length
    const soldatiPrima = soldatiRiserva(S).length

    expect(armaSoldato(S, 'fante')).toBe(true)
    expect(S.abitanti.length).toBe(popPrima) // stesso tetto abitanti
    expect(lavoratoriLiberi(S).length).toBe(liberiPrima - 1)
    expect(soldatiRiserva(S).length).toBe(soldatiPrima + 1)
  })

  it('i lavoratori camminano e consegnano il pane davvero quando arrivano al Castello', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 9 })
    costruisciLotto(S, 10, 'campo') // vicino al castello
    for (let i = 0; i < 220; i++) passo(S, DT)
    expect(S.lotti[10].pronto).toBe(true)
    const panePrima = S.risorse.pane
    const granoPrima = S.stock.grano
    expect(assegnaLavoratore(S, 10, 1)).toBe(true)
    for (let i = 0; i < 420; i++) passo(S, DT)
    expect(S.risorse.pane + S.stock.grano).toBeGreaterThan(panePrima + granoPrima - 1)
    expect(S.diario.length).toBeGreaterThan(0)
  })

  it('campo e porta caduti non fanno perdere la partita: i nemici saccheggiano e colpiscono il Castello', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 11 })
    costruisciLotto(S, 0, 'campo')
    for (let i = 0; i < 220; i++) passo(S, DT)
    expect(S.lotti[0].pronto).toBe(true)

    S.soldati = [] // togliamo la riserva per vedere il flusso fino agli edifici
    S.portaHp = 10
    S.prossimaRazzia = null
    avviaOndata(S, { da: 'briganti', nome: 'Test breccia', quanti: 8, forza: 1.5 })

    let portaCadutaVista = false
    let dannoLottoVisto = false
    for (let i = 0; i < 1600 && !S.fine; i++) {
      passo(S, DT)
      if (S.portaRotta) portaCadutaVista = true
      if (S.lotti[0].hp < S.lotti[0].maxHp) dannoLottoVisto = true
    }

    expect(portaCadutaVista).toBe(true)
    expect(dannoLottoVisto).toBe(true)
    expect(S.lotti[0].spento || S.lotti[0].danneggiato).toBe(true)
    // Anche con la porta rotta, finché castelloHp > 0 non è persa!
    if (S.castelloHp > 0) expect(S.fine).toBeNull()
    expect(D_PORTA.a).toBeGreaterThan(10)
    expect(lunghezzaStrada('a')).toBeGreaterThan(D_PORTA.a + 9)
  })

  it('si perde davvero solo quando castelloHp arriva a 0', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 12 })
    S.soldati = []
    S.portaHp = 0
    S.portaRotta = true
    S.castelloHp = 15
    S.prossimaRazzia = null
    avviaOndata(S, { da: 'briganti', nome: 'Assalto finale', quanti: 12, forza: 2 })
    for (let i = 0; i < 2400 && !S.fine; i++) passo(S, DT)
    expect(S.castelloHp).toBe(0)
    expect(S.fine?.vinta).toBe(false)
  })

  it('riparazione (40%), spostamento gratuito e demolizione (60%) funzionano senza vicoli ciechi', () => {
    const S = nuovaPartita({ casata: 'rovere', seme: 5 })
    costruisciLotto(S, 0, 'taglialegna')
    for (let i = 0; i < 220; i++) passo(S, DT)
    S.lotti[0].spento = true
    S.lotti[0].danneggiato = true
    S.lotti[0].hp = 0
    expect(riparaLotto(S, 0)).toBe(true)
    expect(S.lotti[0].spento).toBe(false)
    expect(spostaLotto(S, 0, 1)).toBe(true)
    expect(S.lotti[0].tipo).toBeNull()
    expect(S.lotti[1].tipo).toBe('taglialegna')
    const legnoPrima = S.risorse.legno
    expect(demolisciLotto(S, 1)).toBe(true)
    expect(S.risorse.legno).toBeGreaterThan(legnoPrima)
    // Anti-blocco: Racimola funziona anche a risorse basse.
    S.risorse.legno = 0
    expect(racimola(S, 'legno')).toBe(true)
    expect(S.risorse.legno).toBeGreaterThan(0)
  })

  it('attacco a un rivale congela il villaggio, permette Via A/B, Scudi, Carica, Fuoco e Ritiro', () => {
    const S = nuovaPartita({ casata: 'malerba', seme: 21 })
    S.risorse.armi = 6
    S.risorse.pane = 80
    costruisciLotto(S, 3, 'caserma')
    for (let i = 0; i < 450; i++) passo(S, DT)
    creaAbitante(S)
    armaSoldato(S, 'fante')
    armaSoldato(S, 'fante')

    const tVillaggioPrima = S.t
    const panePrima = S.risorse.pane
    const target = S.rivali[0].id
    S.nodi.find((n) => n.id === target).scoperto = true
    expect(preparaAttacco(S, target)).toBe(true)
    expect(comandoAttacco(S, 'a')).toBe(true)
    expect(comandoAttacco(S, 'scudi')).toBe(true)
    expect(comandoAttacco(S, 'carica')).toBe(true)
    expect(comandoAttacco(S, 'fuoco')).toBe(true)

    for (let i = 0; i < 180; i++) passo(S, DT)
    // Villaggio completamente congelato durante l'attacco!
    expect(S.t).toBe(tVillaggioPrima)
    expect(S.risorse.pane).toBe(panePrima)

    expect(comandoAttacco(S, 'ritiro')).toBe(true)
    expect(S.attacco.esito).toBeTruthy()
    expect(chiudiAttacco(S)).toBe(true)
    expect(S.attacco).toBeNull()
  })

  it('contiene almeno 12 eventi a doppia scelta e 6 missioni dal Covo spie', () => {
    expect(EVENTI.length).toBeGreaterThanOrEqual(12)
    expect(MISSIONI.length).toBeGreaterThanOrEqual(6)
    expect(LOTTI_VILLAGGIO.length).toBe(12)

    const S = nuovaPartita({ casata: 'salina', seme: 31 })
    S.eventoAttivo = EVENTI[0].id
    S.pausaAuto = true
    expect(scegliEvento(S, 'a')).toBe(true)
    expect(S.eventoAttivo).toBeNull()
    expect(S.pausaAuto).toBe(false)

    // Esplorazione funziona anche senza Covo ed è confinata alle zone vicine; spionaggio richiede il Covo e la sede scoperta.
    expect(lanciaMissione(S, 'esplora', 'mini_est')).toBe(true)
    expect(lanciaMissione(S, 'spia', S.rivali[0].id)).toBe(false)
    costruisciLotto(S, 5, 'covo')
    for (let i = 0; i < 480; i++) passo(S, DT)
    expect(lanciaMissione(S, 'spia', S.rivali[0].id)).toBe(false)
    S.nodi.find((n) => n.id === S.rivali[0].id).scoperto = true
    expect(lanciaMissione(S, 'spia', S.rivali[0].id)).toBe(true)
  })

  it('salva e riprende lo stato a metà razzia senza corrompersi', () => {
    const S = nuovaPartita({ casata: 'fornace', seme: 77 })
    costruisciTorre(S, 't4', 'arcieri')
    avviaOndata(S, { da: 'briganti', nome: 'Prova', quanti: 6, forza: 1 })
    for (let i = 0; i < 120; i++) passo(S, DT)
    expect(salvaVillaggio('u_test', S)).toBe(true)
    const caricato = caricaVillaggio('u_test')
    expect(caricato).toBeTruthy()
    expect(caricato.inAllarme).toBe(true)
    expect(caricato.nemici.length).toBe(S.nemici.length)
    expect(caricato.t).toBeCloseTo(S.t, 4)
    cancellaVillaggio('u_test')
    expect(caricaVillaggio('u_test')).toBeNull()
  })

  it('una scheda vecchia non sovrascrive né cancella una partita più recente', () => {
    salvaVillaggio('due', nuovaPartita())
    const prima = caricaVillaggio('due')
    const altra = caricaVillaggio('due')
    passo(altra)
    expect(salvaVillaggio('due', altra)).toBe(true)
    expect(salvaVillaggio('due', prima)).toBe(false)
    expect(cancellaVillaggio('due', prima)).toBe(false)
    expect(caricaVillaggio('due').t).toBe(altra.t)
  })

  it.each(['rovere','salina','fornace','malerba'])('equilibrio %s su 12 partite con e senza difesa', (casata) => {
    let viviAttento = 0
    let danniInattivo = 0
    let danniAttento = 0
    for (let s = 1; s <= 12; s++) {
      const att = simulaPartita({ casata, seme: s, secondi: 280, bot: 'attento' }).S
      const ina = simulaPartita({ casata, seme: s, secondi: 280, bot: 'nulla' }).S
      if (!att.fine || att.fine.vinta) viviAttento++
      danniAttento += att.castelloMax - att.castelloHp + (att.portaMax - att.portaHp)
      danniInattivo += ina.castelloMax - ina.castelloHp + (ina.portaMax - ina.portaHp)
    }
    expect(viviAttento).toBeGreaterThanOrEqual(10)
    expect(danniAttento).toBeLessThan(danniInattivo)
  })
})
