import { expect, it } from 'vitest'
import { chiudiAttacco, comandoAttacco, preparaAttacco } from './attacco'
import { avviaOndata } from './combattimento'
import { CASATE, DT, EVENTI } from './costanti'
import { armaSoldato, assegnaLavoratore, costruisciLotto, creaAbitante, demolisciLotto, miglioraLotto } from './edifici'
import { lanciaMissione, scegliEvento } from './eventi'
import { passo } from './passo'
import { nuovaPartita, validaStato } from './stato'

function avanza(S, secondi) {
  for (let i = 0; i < secondi / DT; i++) passo(S)
}

it('attraversa la porta, saccheggia e viene respinto dal castello anche dopo il ripristino', () => {
  const S = nuovaPartita({ seme: 19 })
  costruisciLotto(S, 0, 'campo')
  costruisciLotto(S, 1, 'taglialegna')
  avanza(S, 12)
  assegnaLavoratore(S, 0, 1)
  assegnaLavoratore(S, 1, 1)
  avviaOndata(S, { da: 'briganti', nome: 'Briganti', quanti: 8 })
  avanza(S, 18)
  expect(S.portaHp).toBe(0)
  expect(S.inAllarme).toBe(true)
  const copia = JSON.parse(JSON.stringify(S))
  avanza(S, 22)
  avanza(copia, 22)
  expect(copia).toEqual(S)
  expect(S.lotti[0].spento).toBe(true)
  expect(S.inAllarme).toBe(false)
  expect(S.castelloHp).toBeGreaterThan(0)
  expect(S.castelloHp).toBeLessThan(S.castelloMax)
  expect(S.fine).toBeNull()
})

it('demolire mura potenziate toglie il bonus', () => {
  const S = nuovaPartita()
  const porta = S.portaMax, castello = S.castelloMax
  S.risorse.pietra = 120
  costruisciLotto(S, 2, 'mura')
  avanza(S, 24)
  expect(miglioraLotto(S, 2)).toBe(true)
  expect(S.portaMax).toBeGreaterThan(porta)
  demolisciLotto(S, 2)
  expect(S.portaMax).toBe(porta)
  expect(S.castelloMax).toBe(castello)
  expect(S.castelloHp).toBe(castello)
})

it('non incassa due volte la ricompensa dello stesso luogo', () => {
  const S = nuovaPartita()
  expect(lanciaMissione(S, 'esplora', 'ignoto')).toBe(false)
  expect(lanciaMissione(S, 'esplora', 'mulino_valle')).toBe(true)
  expect(lanciaMissione(S, 'esplora', 'mulino_valle')).toBe(false)
  avanza(S, 21)
  expect(lanciaMissione(S, 'esplora', 'mulino_valle')).toBe(false)
})

it('nessuna spedizione durante un evento o una razzia', () => {
  const S = nuovaPartita()
  avanza(S, 76)
  expect(S.eventoAttivo).toBeTruthy()
  expect(preparaAttacco(S, 'malerba')).toBe(false)
  const T = nuovaPartita()
  avviaOndata(T, {da:'briganti', nome:'Prova', quanti:4})
  expect(preparaAttacco(T,'salina')).toBe(false)
})

it.each(CASATE)('$nome può espugnare una sede con un gruppo, ma non con una guardia senza ordini', ({id}) => {
  for (const rinforzi of [false, true]) {
    const S = nuovaPartita({casata:id})
    const rivale = S.rivali[0]
    S.nodi.find((n) => n.id === rivale.id).scoperto = true
    if (rinforzi) {
      S.risorse.pane = 100
      S.risorse.armi = 5
      costruisciLotto(S, 3, 'caserma')
      avanza(S, 18)
      creaAbitante(S)
      creaAbitante(S)
      for(let i=0;i<4;i++) expect(armaSoldato(S)).toBe(true)
    }
    const prima = S.t
    expect(preparaAttacco(S,rivale.id)).toBe(true)
    expect(chiudiAttacco(S)).toBe(false)
    comandoAttacco(S,'a')
    if (rinforzi) {
      comandoAttacco(S,'b')
      comandoAttacco(S,'carica')
      comandoAttacco(S,'fuoco')
      comandoAttacco(S,'scudi')
    }
    avanza(S, 70)
    expect(S.t).toBe(prima)
    expect(S.attacco.esito).toBeTruthy()
    expect(chiudiAttacco(S)).toBe(true)
    expect(rivale.viva).toBe(!rinforzi)
    expect(chiudiAttacco(S)).toBe(false)
  }
})

it('rifiuta salvataggi incompleti o con assalto incoerente', () => {
  const S = nuovaPartita()
  expect(validaStato({...S, risorse: null})).toBe(false)
  expect(validaStato({...S, attacco:{rivaleId:'malerba'}})).toBe(false)
  expect(validaStato({...S, lotti: S.lotti.map(()=>null)})).toBe(false)
})


it('non accetta offerte senza risorse e permette di uscire se entrambe costano', () => {
  const S = nuovaPartita()
  S.risorse.oro = S.risorse.pietra = 0
  S.eventoAttivo = EVENTI.find(e => e.a.effetto.oro === -20 && e.b.effetto.pietra === -15).id
  S.pausaAuto = true
  expect(scegliEvento(S,'a')).toBe(false)
  expect(scegliEvento(S,'b')).toBe(false)
  expect(scegliEvento(S,'passa')).toBe(true)
  expect(S.pausaAuto).toBe(false)
  expect(S.risorse.armi).toBe(2)
})
