import { CASE, OPERE, TERRE } from './regno'
import { MISURE } from './misure'
import { collegate, ha, mie, paga } from './stato'
import { forze, partenze } from './guerra'

const FINO_A = 3

/** La terra libera accanto a casa che si prende più facilmente. */
export function primaPreda(p) {
  const da = CASE[p.io].sede
  return TERRE[da].vie
    .filter((a) => p.zone[a].re < 0 && partenze(p, p.io, a).includes(da))
    .sort((a, b) => p.zone[a].n - p.zone[b].n)
    .find((a) => forze(p, da, a, Math.ceil((p.zone[da].n - 1) * 0.75)).prob >= 60)
}
function primiPassi(p, pagina, id) {
  const c = p.case[p.io]
  if (!p.ordini)
    return pagina === 'stagione'
      ? { testo: 'Concludi: raccogli le risorse e muovono i rivali.', segno: 'concludi' }
      : { testo: 'Ordini finiti: tocca Fine turno.', segno: 'stagione', vai: 'stagione' }
  if (!ha(c, 0) && paga(c, OPERE[0][2])) {
    if (pagina !== 'borgo') return { testo: 'Comincia dal Borgo: costruisci i Campi.', segno: 'borgo', vai: 'borgo' }
    if (id < 0) return { testo: 'Tocca un posto libero.', segno: 'posto' }
    return { testo: 'Scegli Campi: il grano sfama i soldati.', segno: 'opera0' }
  }
  if (mie(p, p.io).length > 1) return null
  const a = primaPreda(p)
  if (a === undefined) return null
  if (pagina !== 'mappa') return { testo: 'Ora prendi una terra: apri la Carta.', segno: 'mappa', vai: 'mappa' }
  if (id === a) return { testo: 'Mandali all’attacco: ogni terra rende a ogni stagione.', segno: 'marcia' }
  return { testo: 'I numeri sono soldati. Tocca ' + TERRE[a].nome + ': ne ha solo ' + p.zone[a].n + '.', segno: 'terra' + a, vai: 'mappa/' + a }
}
export function obiettivo(p) {
  const c = p.case[p.io],
    terre = mie(p, p.io).length,
    re = p.zone[15].re,
    su = ' su ' + MISURE.corona
  if (re === p.io) {
    if (!collegate(p, p.io).has(15)) return { testo: 'Unisci la Città Vecchia a casa con terre tue.', vai: 'mappa/15' }
    if (p.turno < MISURE.daStagione) return { testo: 'Tieni la Città Vecchia: dal turno ' + MISURE.daStagione + ' dà punti.', vai: 'mappa/15' }
    return { testo: 'Tieni la Città Vecchia: ' + c.punti + (c.punti === 1 ? ' punto' : ' punti') + su + '.', vai: 'mappa/15' }
  }
  if (re >= 0 && p.case[re].punti) return { testo: CASE[re].nome + ' ha la Corona, ' + p.case[re].punti + su + '. Riprendila.', vai: 'mappa/15' }
  if (terre < 4) return { testo: 'Allargati: ' + terre + (terre === 1 ? ' terra' : ' terre') + ' su 4. Attacca o esplora lì accanto.', vai: 'mappa' }
  return { testo: 'Arriva alla Città Vecchia ♛ e prendila.', vai: 'mappa/15' }
}
/** Una riga sola: nelle prime stagioni la prossima mossa, poi a che cosa puntare. Chi la chiude non la rivede. */
export function guida(p, pagina, id) {
  if (p.guida === false) return null
  return (p.turno <= FINO_A && primiPassi(p, pagina, id)) || obiettivo(p)
}

/** Che cosa hanno preso i rivali mentre aspettavi, solo dove arriva il tuo sguardo. */
export function novita(p) {
  if (p.ordini !== 3) return []
  return (p.cambi ?? []).filter((x) => p.case[p.io].viste.includes(x.a)).sort((x, y) => (y.k === p.io) - (x.k === p.io))
}
export function racconto(p) {
  const n = novita(p)
  const frasi = n.slice(0, 3).map(({ a, h, k }) => CASE[h].nome + (k === p.io ? ' ti ha tolto ' : ' ha preso ') + TERRE[a].nome)
  return frasi.length ? frasi.join('. ') + (n.length > 3 ? '. E altre ' + (n.length - 3) : '') + '.' : ''
}
