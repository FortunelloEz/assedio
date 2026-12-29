// Cosa è aperto e cosa no. Si legge dai record dell'account: nessuna seconda verità.
import { GIURAMENTI } from './dati/giuramenti'
import { CAMPAGNA, CAPITOLI } from './dati/mappe'

// I feudi si aprono finito il primo capitolo, come Senza alba: chi vuole le battaglie lunghe non aspetta la neve.
const FEUDI = CAMPAGNA.find(m => m.capitolo === 4).id, PRIMO = CAMPAGNA.findLastIndex(m => m.capitolo === 1)
export const STELLE_MAX = CAMPAGNA.length * 3
export const stelleDi = (r, id) => Math.min(3, r[`as_${id}`] ?? 0)
export const ferroDi = (r, id) => !!r[`as_${id}_ferro`]
export const stelleTutte = r => CAMPAGNA.reduce((s, m) => s + stelleDi(r, m.id), 0)
export const sigilli = r => CAMPAGNA.filter(m => ferroDi(r, m.id)).length
export const aperta = (r, id) => { const i = CAMPAGNA.findIndex(m => m.id === id); return i === 0 || (i > 0 && stelleDi(r, (id === FEUDI ? CAMPAGNA[PRIMO] : CAMPAGNA[i - 1]).id) > 0) }
export const prossima = r => CAMPAGNA.find(m => !stelleDi(r, m.id)) ?? null
/** Senza alba si apre finito il primo capitolo. */
export const notteAperta = r => stelleDi(r, CAMPAGNA.filter(m => m.capitolo === 1).at(-1).id) > 0
export const giuramentiAperti = r => { const n = stelleTutte(r); return GIURAMENTI.filter(g => g.stelle <= n) }
export const capitolo = n => CAPITOLI.find(c => c.n === n)
/** Cosa si salva alla fine di una battaglia: [chiave, valore] da unire ai record. */
export function guadagni(S, stelle) {
  if (S.mappa.notte) return [[`as_${S.mappa.id}`, Math.max(0, S.ondata - 1)]]
  if (S.esito !== 'vinta') return []
  return [[`as_${S.mappa.id}`, stelle], ...(S.modo === 'ferro' ? [[`as_${S.mappa.id}_ferro`, 1]] : [])]
}
