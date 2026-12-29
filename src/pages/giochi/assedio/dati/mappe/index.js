import bosco from './bosco'
import costa from './costa'
import feudi from './feudi'
import inverno from './inverno'
import notte from './notte'
import { FORZA } from './forza'
import { PIAZZOLE } from './piazzole'

const completa = (m, i) => ({ ...m, n: i + 1, piazzole: PIAZZOLE[m.id] ?? [], ...FORZA[m.id] })
export const CAMPAGNA = [...bosco, ...costa, ...inverno, ...feudi].map(completa)
export const NOTTI = notte.map((m, i) => completa(m, 12 + i))
export const MAPPA = Object.fromEntries([...CAMPAGNA, ...NOTTI].map(m => [m.id, m]))
export const CAPITOLI = [
  { n: 1, nome: 'Valdirovo', dice: 'Tra boschi e fango, la casata vicina ha deciso di prendersi le nostre terre.' },
  { n: 2, nome: 'Portosale', dice: 'Una città ricca. Era un vantaggio, fino a ieri.' },
  { n: 3, nome: 'Altonevaio', dice: 'Tra la neve si vedono soldati in marcia verso le mura.' },
  { n: 4, nome: 'I feudi', dice: 'Battaglie lunghe, strade nuove, e villaggi da tenersi buoni.' },
]
