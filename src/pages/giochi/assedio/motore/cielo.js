// Gli stormi volano su una linea loro: chi non la copre lo deve sapere prima, non dopo.
import { raggioDi } from './torri'
import { NEMICI } from '../dati/nemici'
import { statDi } from '../dati/torri'
import { scala } from './stato'
import { vicino } from './strade'

export const ANTIAEREE = ['arcieri', 'brina', 'specchio', 'tiratori']
/** Le rotte in volo della prossima ondata. */
export const rotteAttese = S => [...new Set(S.prossime.filter(g => g.tipo === 'stormo').map(g => `${g.strada}^`))]
/** Le rotte in volo da disegnare adesso: a campo vuoto quelle che verranno, in battaglia quelle in corso. */
export const rotteVive = S => (S.campoVuoto ? rotteAttese(S) : [...new Set([...S.nemici.filter(n => n.tipo === 'stormo').map(n => n.strada), ...S.coda.filter(a => a.tipo === 'stormo').map(a => `${a.strada}^`)])])
export const copre = (S, t, rotta) => ANTIAEREE.includes(t.tipo) && vicino(S.strade[rotta], t.x, t.y).lontano < raggioDi(S, t) * 0.8
// Quanti stormi butta giù una torre mentre le passano sopra: quanto fa male, per quanto tempo li ha a tiro.
function abbatte(S, t, rotta, vita) {
  const st = statDi(t), r = raggioDi(S, t), l = vicino(S.strade[rotta], t.x, t.y).lontano
  if (!ANTIAEREE.includes(t.tipo) || l >= r) return 0
  const danno = t.tipo === 'specchio' ? st.danno * 1.8 * st.raggi : (st.danno * (st.soldati ?? 1)) / st.cadenza + (st.fuoco ?? 0)
  return (danno * 2 * Math.sqrt(r * r - l * l)) / NEMICI.stormo.vel / vita
}
/** Le rotte degli stormi in arrivo che la difesa di adesso non regge. */
export function cieloScoperto(S) {
  const vita = NEMICI.stormo.vita * scala({ ...S, ondata: S.ondata + 1 })
  return rotteAttese(S).filter(r => {
    const quanti = S.prossime.filter(g => g.tipo === 'stormo' && `${g.strada}^` === r).reduce((s, g) => s + g.quanti, 0)
    return S.torri.reduce((s, t) => s + abbatte(S, t, r, vita), 0) < quanti * 0.75
  })
}
