// Come governa un difensore automatico: abbastanza bene da rispettare la scadenza, senza svuotare la cassa.
import { fedele } from '../dati/feudi'
import { NEMICI } from '../dati/nemici'
import { prossimi } from '../dati/torri'
import { costoMiglioria, migliora } from '../motore/comandi'
import { costoOpera, opera } from '../motore/feudi'
import { puoiRichiamare, richiama } from '../motore/ospiti'
import { piazza } from '../motore/trappole'

const QUOTA = 0.4
export function governa(S) {
  if (!S.feudi.length || S.governata === S.ondata) return
  S.governata = S.ondata
  let borsa = S.oro * QUOTA
  const fai = (k, i) => { const c = costoOpera(S, k); if (c <= borsa && opera(S, k, i)) { borsa -= c; return true } return false }
  if (S.corruzione > 45) fai('giudici')
  // Si punta sui feudi più vicini a essere fedeli: quanti ne vuole il Re, poi l'altro.
  const ordine = S.feudi.map((f, i) => [f, i]).sort((a, b) => b[0].consenso - a[0].consenso)
  ordine.forEach(([f, i], posto) => {
    if (fedele(f) && f.consenso > 88 && !f.opere.esattore) { opera(S, 'esattore', i); return }
    if (f.opere.esattore && f.consenso < 78) opera(S, 'esattore', i)
    if (fedele(f)) return
    if (posto < 2 && !S.legge && !f.opere.sgravio) opera(S, 'sgravio', i)
    for (const k of ['pozzo', 'granaio', 'ospedale']) if (!f.opere[k] && fai(k, i)) break
  })
  if (S.legge || S.ondata > 5) for (const k of ['fabbri', 'caserma', 'vedette']) if (!S.opere.includes(k) && fai(k)) break
}
export function alleArmi(S) {
  if (!puoiRichiamare(S) || S.campoVuoto || S.ondata < 4) return
  if (S.mura < S.muraMax * 0.7 || S.nemici.length > 16 || S.nemici.some(n => NEMICI[n.tipo].boss)) richiama(S)
}
/** Trappole dove passa già qualcuno, solo con l'oro che avanza. */
export function insidia(S, posti) {
  if (S.oro < 130 || S.trappole.length >= 4 || !S.nemici.length) return
  const n = S.nemici[0], p = posti.find(q => q.y > n.y + 1 && q.y < 10 && Math.hypot(q.x - n.x, q.y - n.y) < 3)
  if (p) piazza(S, p, S.trappole.length % 2 ? 'pece' : 'pali')
}
export function maestri(S) {
  const t = S.torri.filter(q => q.liv < 4 && prossimi(q).length === 1).sort((a, b) => b.liv - a.liv)[0]
  if (t && S.oro >= costoMiglioria(S, t.tipo, prossimi(t)[0].costo)) migliora(S, t, prossimi(t)[0].ramo)
}
