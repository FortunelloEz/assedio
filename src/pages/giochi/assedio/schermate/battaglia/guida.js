// Una riga sola sopra il vassoio, quella che serve adesso. La prima battaglia insegna; poi si parla solo delle novità e dei buchi.
import { esordio } from '../../dati/esordi'
import { NEMICI, rimedi } from '../../dati/nemici'
import { cieloScoperto, copre } from '../../motore/cielo'
import { fedeli } from '../../motore/feudi'
import { vietate } from '../../motore/stato'

function lezione(S, v, scelta, ordinato) {
  if (scelta && !['piazzola', 'strada'].includes(scelta.tipo)) return null
  if (v.ondata === 0) {
    if (scelta?.tipo === 'strada') return 'Scegli una squadra, poi tocca Schiera.'
    if (scelta?.tipo === 'piazzola') return 'Scegli una torre, poi tocca Costruisci.'
    if (!v.torri.length) return 'Tocca un + dorato per costruire vicino a una curva.'
    if (!v.torri.some(t => t.strada) && v.oro >= 60) return 'Tocca la strada vicino alla torre per schierare i fanti.'
    return 'Tocca «Che vengano» per iniziare.'
  }
  if (v.ondata === 1 && !v.campoVuoto) return scelta || ordinato || v.capo.morto ? null : 'Tocca Comandante, poi la strada dove mandarlo.'
  if (v.ondata === 1 && !scelta) return 'Tocca una torre per migliorarla. Chiamare subito paga monete in più.'
  return null
}
export function guida(S, v, scelta, ordinato) {
  if (S.mappa.id === 'sentiero' && v.ondata < 2 && S.modo !== 'ferro') return lezione(S, v, scelta, ordinato)
  if (scelta || !v.campoVuoto) return null
  const C = S.mappa.cambia, legge = S.mappa.scadenza
  if (S.mappa.id === 'contea' && v.ondata === 0 && v.torri.length && !S.feudi.some(f => Object.keys(f.opere).length)) return 'Tocca Feudi: un pozzo o meno tasse, e un villaggio torna dalla nostra parte.'
  if (S.mappa.id === 'contea' && v.ondata === 1 && !S.trappole.length) return 'Novità: tocca la strada, poi Trappole.'
  if (legge && !S.legge && S.ondata === legge.ondata - 2 && fedeli(S) < legge.servono) return `Entro la fine dell’ondata ${legge.ondata} servono ${legge.servono} feudi fedeli: adesso ${fedeli(S) ? 'ce n’è 1' : 'nessuno'}.`
  if (C && S.ondata === C.ondata - 2) return C.prima
  const [rotta] = cieloScoperto(S)
  if (rotta) return S.torri.some(t => copre(S, t, rotta)) ? 'Gli stormi sono troppi per quello che hai sotto la linea rossa: aggiungi arcieri o tiratori.' : 'Arrivano stormi e niente copre la linea rossa: servono arcieri o tiratori.'
  if (C && S.ondata === C.ondata - 1) return C.prima
  const nuovo = S.mappa.notte ? null : S.prossime.find(g => esordio(g.tipo, S.mappa.id, S.ondata + 1) && g.tipo !== 'fante')
  if (!nuovo && S.mappa.id === 'contea' && v.ondata === 4 && S.richiami === 2) return 'Serve gente? Tocca Comandante, poi Alle armi.'
  return nuovo ? `Mai visto: ${NEMICI[nuovo.tipo].nome}. Contro: ${rimedi(nuovo.tipo, { no: vietate(S), leve: S.leve.map(l => l.tipo) })}.` : null
}
