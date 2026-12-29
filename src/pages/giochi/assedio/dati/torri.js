// Le torri. Tempi in secondi, distanze in caselle. `liv` ha i due livelli comuni, `rami` le due strade del terzo.
// Il danno d'urto e quello di freccia si scontrano con l'armatura; luce e fuoco no.
import { CAMPO, COMPAGNIE, maestri } from './regno'
import { SQUADRE } from './squadre'

const EDIFICI = {
  arcieri: {
    nome: 'Torre degli arcieri', corto: 'Arcieri', costo: 70, fa: 'Un bersaglio, tiro rapido', contro: 'Buona su stormi e truppe leggere. Gli scudi la fermano da davanti.',
    liv: [{ danno: 12, cadenza: 0.7, raggio: 2.4 }, { costo: 60, danno: 19, cadenza: 0.62, raggio: 2.6 }],
    rami: {
      a: { nome: 'Nido del falco', dice: 'Vede lontanissimo e sceglie il più robusto.', costo: 130, danno: 56, cadenza: 1.25, raggio: 3.8, mira: 'forte' },
      b: { nome: 'Frecce di pece', dice: 'Chi è colpito brucia, e chi brucia non si rialza.', costo: 120, danno: 20, cadenza: 0.6, raggio: 2.6, fuoco: 11, durata: 3 },
    },
  },
  mangano: {
    nome: 'Trabucco', corto: 'Trabucco', costo: 110, fa: 'Pietre sui gruppi, lento', contro: 'Apre le corazze. Non tira da vicino né in cielo, e chi corre lo scansa: rallentalo prima.',
    liv: [{ danno: 21, cadenza: 2.7, raggio: 3, minimo: 1, area: 0.85 }, { costo: 90, danno: 34, cadenza: 2.5, raggio: 3.1, minimo: 1, area: 0.9 }],
    rami: {
      a: { nome: 'Palla e catena', dice: 'Ricaccia indietro chi colpisce.', costo: 160, danno: 52, cadenza: 2.5, raggio: 3.2, minimo: 1, area: 0.95, spinta: 0.9 },
      b: { nome: 'Triboli', dice: 'Lascia a terra punte che feriscono e rallentano.', costo: 150, danno: 33, cadenza: 2.6, raggio: 3.2, minimo: 1, area: 0.95, punte: 10, durata: 5 },
    },
  },
  brina: {
    nome: 'Obelisco di brina', corto: 'Brina', costo: 80, fa: 'Rallenta tutti intorno', contro: 'Dimezza il passo a chi entra nel cerchio, e un po’ anche dopo. Sui capi vale la metà. Da solo non uccide. Le pietre del trabucco sui gelati fanno metà danno in più.',
    liv: [{ danno: 3, cadenza: 1, raggio: 2.3, lento: 0.5 }, { costo: 60, danno: 6, cadenza: 1, raggio: 2.5, lento: 0.58 }],
    rami: {
      a: { nome: 'Lastra', dice: 'Ogni cinque secondi blocca tutti sul posto.', costo: 130, danno: 7, cadenza: 1, raggio: 2.6, lento: 0.58, ferma: 1.3, ogni: 5 },
      b: { nome: 'Morsa', dice: 'Chi è gelato perde la corazza e soffre di più.', costo: 120, danno: 6, cadenza: 1, raggio: 2.7, lento: 0.62, morsa: 1.2 },
    },
  },
  specchio: {
    nome: 'Specchio ardente', corto: 'Specchio', costo: 120, fa: 'Un raggio che scalda sempre di più', contro: 'Ignora corazze e scudi. Contro i gruppi cambia bersaglio e si raffredda.',
    liv: [{ danno: 10, raggio: 2.5, sale: 4, tempo: 3.5, raggi: 1 }, { costo: 100, danno: 14, raggio: 2.6, sale: 4, tempo: 3.5, raggi: 1 }],
    rami: {
      a: { nome: 'Tre specchi', dice: 'Tre raggi su tre nemici.', costo: 170, danno: 10, raggio: 2.7, sale: 3.2, tempo: 3, raggi: 3 },
      b: { nome: 'Occhio di sole', dice: 'Un raggio solo, che diventa enorme.', costo: 180, danno: 22, raggio: 2.9, sale: 7, tempo: 5, raggi: 1 },
    },
  },
  mulino: {
    nome: 'Mulino', corto: 'Mulino', costo: 90, fa: 'Oro a ogni ondata, non difende', contro: 'Occupa una piazzola. Al massimo due.', massimo: 2,
    liv: [{ rendita: 20 }, { costo: 80, rendita: 42 }], rami: {}, quieto: true,
  },
  campo: CAMPO,
}
/** Torri e squadre insieme: si comprano, si migliorano e si congedano allo stesso modo. */
export const TORRI = { ...EDIFICI, ...SQUADRE, ...COMPAGNIE }
export const TIPI = Object.keys(TORRI).filter(t => !TORRI[t].ospite)
/** Quello che si può mettere su una piazzola, o sulla strada. */
export const tipiPer = strada => TIPI.filter(t => !!TORRI[t].via === !!strada)
export const VENDITA = 0.6

const MAESTRI = Object.fromEntries(Object.entries(TORRI).map(([k, T]) => [k, Object.fromEntries(Object.entries(T.rami).map(([r, R]) => [r, maestri(R)]))]))

export function statDi(t) {
  const T = TORRI[t.tipo]
  return t.liv === 4 ? MAESTRI[t.tipo][t.ramo] : t.liv === 3 ? T.rami[t.ramo] : T.liv[t.liv - 1]
}
export const nomeDi = t => (t.liv > 2 ? statDi(t).nome : TORRI[t.tipo].nome)

/** Le strade aperte da qui: una sola fino al secondo livello, poi due, poi i maestri del ramo scelto. */
export function prossimi(t) {
  const T = TORRI[t.tipo]
  if (T.ospite) return []
  if (t.liv === 3) return [{ ramo: t.ramo, ...MAESTRI[t.tipo][t.ramo] }]
  if (t.liv === 1) return [{ ramo: null, nome: `${T.corto}, livello 2`, ...T.liv[1] }]
  if (t.liv === 2) return Object.entries(T.rami).map(([ramo, r]) => ({ ramo, ...r }))
  return []
}
