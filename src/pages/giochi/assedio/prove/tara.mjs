// Taratura: cerca quanto devono pesare i nemici perché un difensore attento vinca con la frequenza voluta, mappa per mappa.
import { MAPPA } from '../dati/mappe'
import { dado, gioca, pianoMisto, pianoSensato, pianoSolo } from './difensori'

/** Quanto spesso deve vincere chi gioca con attenzione. Scende piano, con un respiro all'inizio di ogni capitolo. */
export const META = { sentiero: 0.88, guado: 0.82, bivio: 0.74, cinghiale: 0.66, moli: 0.68, mercato: 0.64, cisterne: 0.62, rada: 0.54, passo: 0.58, lago: 0.52, fuochi: 0.48, porta: 0.4, contea: 0.72, boscaglia: 0.64, lazzaretto: 0.58, corona: 0.5 }

export function quota(id, { partite = 36, seme = 11, ...opzioni } = {}) {
  const r = dado(seme), dove = {}
  let vinte = 0
  for (let i = 0; i < partite; i++) {
    const g = gioca(id, i % 2 ? pianoMisto(id, r) : pianoSensato(id, r), { ...opzioni, seme: i + 1 })
    if (g.vinta) vinte++; else dove[g.ondata] = (dove[g.ondata] ?? 0) + 1
  }
  return { vince: vinte / partite, dove }
}
export function tara(id, giri = 6, partite = 70) {
  const M = MAPPA[id]
  let basso = 0.45, alto = 1.6
  for (let i = 0; i < giri; i++) { M.k = Math.sqrt(basso * alto); if (quota(id, { partite }).vince >= META[id]) basso = M.k; else alto = M.k }
  M.k = Math.round(Math.sqrt(basso * alto) * 100) / 100
  return { id, k: M.k, attento: quota(id, { seme: 77, partite: 100 }), racconto: quota(id, { modo: 'storia', seme: 5 }) }
}
/** Quante volte su `prove` vince chi costruisce una torre sola dappertutto. */
export const soloUna = (id, tipo, ramo, prove = 5) => Array.from({ length: prove }, (_, k) => gioca(id, pianoSolo(id, tipo, ramo, dado(k + 1)), { seme: k + 1 }).vinta).filter(Boolean).length
