// Dove si incontra per la prima volta ogni nemico: lì il gioco lo presenta.
import { leggi } from '../motore/ondate'
import { CAMPAGNA } from './mappe'

const ESORDI = {}
for (const M of CAMPAGNA) M.ondate.forEach((o, i) => { for (const g of leggi(o)) ESORDI[g.tipo] ??= { mappa: M.id, ondata: i + 1 } })
export const esordio = (tipo, mappa, ondata) => ESORDI[tipo]?.mappa === mappa && ESORDI[tipo].ondata === ondata
