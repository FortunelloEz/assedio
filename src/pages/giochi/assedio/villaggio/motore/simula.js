// Simulatore automatico senza grafica: misura tenuta economica, razzie e bilanciamento.
import { DT, EVENTI } from './costanti'
import { assegnaLavoratore, costruisciLotto, costruisciTorre, creaAbitante, armaSoldato, riparaDifese, riparaLotto } from './edifici'
import { sceltaPossibile, scegliEvento } from './eventi'
import { passo } from './passo'
import { nuovaPartita } from './stato'

export function simulaPartita({ casata = 'rovere', modo = 'normale', seme = 1, secondi = 300, bot = 'attento' } = {}) {
  const S = nuovaPartita({ casata, modo, seme })
  const passi = Math.floor(secondi / DT)
  let azioni = 0

  for (let i = 0; i < passi && !S.fine; i++) {
    if (S.eventoAttivo) {
      const ev = EVENTI.find(e => e.id === S.eventoAttivo)
      const opzioni = bot === 'attento' ? ['a','b'] : ['b','a']
      scegliEvento(S, opzioni.find(k => sceltaPossibile(S, ev[k])) ?? 'passa')
      azioni++
    }
    if (bot === 'attento' && i % 30 === 0) {
      if (!S.lotti[0].tipo && costruisciLotto(S, 0, 'campo')) azioni++
      else if (!S.lotti[1].tipo && costruisciLotto(S, 1, 'taglialegna')) azioni++
      else if (!S.lotti[7].tipo && costruisciLotto(S, 7, 'casa')) azioni++
      else if (!S.lotti[3].tipo && costruisciLotto(S, 3, 'caserma')) azioni++
      else if (!S.lotti[2].tipo && costruisciLotto(S, 2, 'mulino')) azioni++
      else if (!S.lotti[4].tipo && costruisciLotto(S, 4, 'cava')) azioni++
      if (!S.piazzole[4].tipo && costruisciTorre(S, 't4', 'arcieri')) azioni++
      if (!S.piazzole[5].tipo && costruisciTorre(S, 't5', 'arcieri')) azioni++
      if (S.lotti[0].pronto && S.lotti[0].addetti < 1 && assegnaLavoratore(S, 0, 1)) azioni++
      if (S.lotti[1].pronto && S.lotti[1].addetti < 1 && assegnaLavoratore(S, 1, 1)) azioni++
      if (S.abitanti.length < 6 && creaAbitante(S)) azioni++
      if (S.soldati.length < 4 && armaSoldato(S, 'fante')) azioni++
      for (const l of S.lotti) if (l.spento || l.danneggiato) riparaLotto(S, l.id)
      if (!S.inAllarme && (S.portaHp < S.portaMax * 0.7 || S.castelloHp < S.castelloMax * 0.8)) riparaDifese(S)
    }
    passo(S, DT)
  }
  return { S, azioni }
}
