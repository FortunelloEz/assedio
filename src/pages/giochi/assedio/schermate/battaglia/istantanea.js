// Il motore cambia trenta volte al secondo, lo schermo no: qui si copia solo quello che i pannelli devono dire.
import { esordio } from '../../dati/esordi'
import { fedele, ostile } from '../../dati/feudi'
import { NEMICI } from '../../dati/nemici'
import { fedeli } from '../../motore/feudi'
import { puoiRichiamare } from '../../motore/ospiti'
import { rotteVive } from '../../motore/cielo'
import { conta } from '../../motore/ondate'
import { premio, puoiChiamare } from '../../motore/passo'
import { totale } from '../../motore/stato'

const LATI = [[p => p[0] < 1, 'da sinistra'], [p => p[0] > 8, 'da destra']]
/** Da che parte arriva una strada, detto come lo direbbe chi guarda la mappa. */
export function lato(M, k) {
  const vie = Object.keys(M.strade)
  if (vie.length < 2) return ''
  if (M.rami?.[k]) return M.rami[k]
  const p = M.strade[k][0], altri = vie.filter(q => q !== k).map(q => M.strade[q][0])
  if (p[1] < 0.5) { const su = [p, ...altri.filter(q => q[1] < 0.5)]; if (su.length === 1) return 'dall’alto'; const min = Math.min(...su.map(q => q[0])), max = Math.max(...su.map(q => q[0])); return p[0] === min ? 'in alto a sinistra' : p[0] === max ? 'in alto a destra' : 'in alto al centro' }
  return LATI.find(([f]) => f(p))?.[1] ?? 'dal basso'
}
export function istantanea(S) {
  const boss = S.nemici.find(n => NEMICI[n.tipo].boss)
  return {
    oro: S.oro, mura: S.mura, muraMax: S.muraMax, ondata: S.ondata, totale: totale(S), notte: !!S.mappa.notte, esito: S.esito, fase: S.fase, campoVuoto: S.campoVuoto,
    conto: S.conto === null ? null : Math.ceil(S.conto), premio: premio(S), chiama: puoiChiamare(S), restano: S.nemici.length + S.coda.length,
    prossime: conta(S.prossime).map(g => ({ ...g, da: lato(S.mappa, g.strada), nuovo: esordio(g.tipo, S.mappa.id, S.ondata + 1) && g.tipo !== 'fante' })), voli: rotteVive(S).join(' '),
    torri: S.torri.map(t => ({ id: t.id, p: t.p, tipo: t.tipo, liv: t.liv, ramo: t.ramo, speso: t.speso, nuova: t.nuova, mira: t.mira, strada: t.strada, fuoco: t.fuoco > 0, fino: t.fino })),
    leve: S.leve.map(l => ({ tipo: l.tipo, pronta: Math.ceil(l.pronta), piena: l.piena || 1, attiva: l.attiva > 0, muta: Math.ceil(l.muta ?? 0) })),
    capo: { morto: Math.ceil(S.comandante.morto), vita: S.comandante.vita / S.comandante.vitaMax },
    boss: boss ? { tipo: boss.tipo, vita: boss.vita / boss.vitaMax, piedi: boss.fase === 'piedi' } : null,
    feudi: S.feudi.length ? { fedeli: fedeli(S), tutti: S.feudi.map(f => ({ consenso: f.consenso, umore: fedele(f) ? 'Fedele' : ostile(f) ? 'Ostile' : 'Incerto' })), chiama: S.campoVuoto && !S.legge && !S.feudi.some(f => Object.keys(f.opere).length) } : null,
    armi: S.mappa.regno ? puoiRichiamare(S) : false, richiami: S.richiami,
    evento: S.evento?.tipo ?? null, breve: S.breve.map(b => ({ tipo: b.tipo, t: Math.ceil(b.t) })), carta: S.carta,
  }
}
