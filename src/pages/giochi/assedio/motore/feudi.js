// I feudi: opere, consenso, corruzione, ribelli e la scadenza del Re. Si muove tutto a fine ondata, mai mentre si combatte.
import { OPERE, OSTILE, fedele, ostile, tendenza } from '../dati/feudi'
import { tira } from './caso'
import { molt, ricalcola } from './stato'
import { metti } from './danno'

const dentro = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n))
export const muovi = (f, quanto) => { f.consenso = Math.round(dentro(f.consenso + quanto)) }
export const fedeli = S => S.feudi.filter(fedele).length
export const costoOpera = (S, k) => Math.round(OPERE[k].costo * molt(S, 'costo'))
/** Perché quell'opera adesso non si può fare, o null. `i` è il feudo. */
export function percheOpera(S, k, i) {
  const O = OPERE[k], f = O.feudo ? S.feudi[i] : null
  if (S.esito || (O.feudo && !f)) return 'no'
  if (O.accende) return null
  if (!O.ripete && (O.feudo ? f.opere[k] : S.opere.includes(k))) return 'fatta'
  if (k === 'spia' && f.spiata >= S.ondata) return 'fatta'
  if (k === 'giudici' && S.corruzione < 10) return 'puliti'
  return S.oro < costoOpera(S, k) ? 'oro' : null
}
export function opera(S, k, i) {
  if (percheOpera(S, k, i)) return false
  const O = OPERE[k], f = O.feudo ? S.feudi[i] : null, c = costoOpera(S, k)
  if (O.accende) {
    if (f.opere[k]) delete f.opere[k]; else { delete f.opere[O.contro]; f.opere[k] = 1 }
    S.ev.push({ t: 'opera', k, f: i })
    return true
  }
  S.oro -= c; S.conti.speso += c
  // Più si spende, più mani toccano il denaro.
  if (k === 'giudici') S.corruzione = dentro(S.corruzione - 30); else S.corruzione = dentro(S.corruzione + c / 9)
  if (k === 'spia') f.spiata = S.ondata + 3
  else if (O.feudo) { f.opere[k] = 1; muovi(f, O.subito ?? 0) } else if (O.k) { S.opere.push(k); S.bonus.push({ k: O.k, fino: null }); ricalcola(S) }
  S.ev.push({ t: 'opera', k, f: i })
  return true
}

/** Fine ondata: ogni feudo si fa un'opinione, poi arriva il conto del Re. */
export function giudizio(S) {
  if (!S.feudi.length) return
  for (const f of S.feudi) {
    const prima = f.consenso
    muovi(f, tendenza(f, S.corruzione) - Math.min(10, 3 * (S.sfondate[f.strada] ?? 0)))
    f.mossa = f.consenso - prima
  }
  S.sfondate = {}
  const q = S.mappa.scadenza
  if (!q || S.legge || S.ondata < q.ondata) return
  if (fedeli(S) >= q.servono) { S.legge = 'salva'; S.oro += 130; S.mura = Math.max(S.mura, Math.min(S.muraMax, S.mura + 2)) } else {
    S.legge = 'persa'
    for (const f of S.feudi) muovi(f, -12)
    S.bonus.push({ k: { rendita: 0.7 }, fino: null }); ricalcola(S)
  }
  S.ev.push({ t: 'legge', esito: S.legge })
}
/** Quando parte l'ondata: dai boschi dei feudi ostili escono i ribelli, a metà strada. */
export function insorgi(S) {
  if (S.ondata < 3) return
  for (const f of S.feudi) {
    if (!ostile(f) || f.spiata >= S.ondata || (S.mappa.cambia?.apre === f.strada && S.ondata < S.mappa.cambia.ondata)) continue
    const quanti = 2 + Math.round(S.ondata / 3) + (f.consenso < OSTILE / 2 ? 2 : 0)
    S.agguati.push({ quando: S.t + 6 + tira(S) * 5, tipo: 'ribelle', strada: f.strada, quanti })
  }
}
export function passaAgguati(S) {
  for (const a of S.agguati) {
    if (a.quando > S.t) continue
    a.fatto = true
    const d = S.strade[a.strada].lung * 0.32
    for (let i = 0; i < a.quanti; i++) metti(S, a.tipo, a.strada, Math.max(0, d - i * 0.35))
    const s = S.strade[a.strada], k = Math.round(d * 10)
    S.ev.push({ t: 'agguato', tipo: a.tipo, x: s.px[k], y: s.py[k] })
  }
  S.agguati = S.agguati.filter(a => !a.fatto)
}
