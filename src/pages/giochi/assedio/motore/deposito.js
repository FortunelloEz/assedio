// La partita aperta si salva com'è in questo momento, così uscire a metà non regala e non toglie niente.
// Le foto a inizio ondata servono solo a riprovare dopo una sconfitta.
import { nuova, ricalcola, scala } from './stato'
import { MAPPA } from '../dati/mappe'
import { schiera } from './soldati'
import { stradeDi } from './strade'

// Cambia quando cambiano piazzole o ondate: una partita di prima non avrebbe più senso.
const V = 3
const chiave = uid => `assedio_partita_${uid || 'ospite'}`
const TIENI = ['ondata', 'dado', 'id', 'oro', 'mura', 'muraMax', 'bonus', 'sorte', 'usate', 'conti', 'prossime', 'carta', 'aperta', 'sentiti', 'seguito', 'trappole', 'feudi', 'opere', 'corruzione', 'legge', 'patto', 'velo', 'tregua', 'richiami']

export function fotografa(S) {
  const f = JSON.parse(JSON.stringify(Object.fromEntries(TIENI.map(k => [k, S[k]]))))
  f.torri = S.torri.map(({ p, tipo, x, y, alta, liv, ramo, speso, mira, strada, d, nx, ny, nuova: n, id, fino }) => ({ fino, p, tipo, x, y, alta, liv, ramo, speso, mira, strada, d, nx, ny, nuova: n, id }))
  f.capo = { ...S.comandante.meta }
  S.foto = [...(S.foto ?? []).filter(q => q.ondata < f.ondata), f].slice(-3)
  return f
}
/** Si torna all'inizio di un'ondata. Il conto resta fermo: parte solo quando chi gioca la chiama. */
export function rimetti({ mappa, modo, giuramenti, seme }, foto, quale = foto.length - 1) {
  const S = nuova({ mappa, modo, giuramenti, seme }), f = JSON.parse(JSON.stringify(foto[quale]))
  for (const k of TIENI) if (k in f) S[k] = f[k]
  S.torri = f.torri.map(t => ({ ...t, x: S.mappa.piazzole[t.p]?.[0] ?? t.x, y: S.mappa.piazzole[t.p]?.[1] ?? t.y, pronta: 0, fuoco: 0, ang: Math.PI / 2 }))
  S.foto = foto.slice(0, quale + 1)
  ricalcola(S)
  S.scala = scala(S)
  for (const t of S.torri) if (t.strada) schiera(S, t)
  Object.assign(S.comandante, { x: f.capo.x, y: f.capo.y, meta: f.capo })
  return S
}
/** Dopo una sconfitta si torna all'inizio dell'ondata persa, o di quella prima. */
export function riprova(S, indietro = 0) {
  const q = Math.max(0, S.foto.length - 1 - indietro), R = rimetti(ricetta(S), S.foto, q)
  R.conti.riprese++
  return R
}
/** Da quale ondata si riparte davvero: chi ne ha chiamate più di fila torna alla prima di quelle. */
export const ripartenza = (S, indietro = 0) => (S.foto?.[S.foto.length - 1 - indietro]?.ondata ?? 0) + 1
export const ricetta = S => ({ mappa: S.mappa.id, modo: S.modo, giuramenti: S.giuramenti, seme: S.seme })

/** Basta aver speso qualcosa: anche un pozzo o una trappola, prima di ogni torre. */
export const iniziata = S => !!(S.ondata || S.torri.length || S.trappole.length || S.corruzione || S.feudi.some(f => Object.keys(f.opere).length))

export function salva(uid, S) {
  try {
    if (!S || S.esito) return localStorage.removeItem(chiave(uid))
    if (S.campoVuoto) fotografa(S)
    if (!S.foto?.length || !iniziata(S)) return undefined
    return localStorage.setItem(chiave(uid), JSON.stringify({ v: V, ...ricetta(S), foto: S.foto, vivo: { ...S, mappa: 0, strade: 0, foto: 0, ev: [] } }))
  } catch { return undefined /* memoria piena o negata: si gioca lo stesso */ }
}
export function leggi(uid) {
  try {
    const p = JSON.parse(localStorage.getItem(chiave(uid)) || 'null')
    if (p?.v !== V || !MAPPA[p.mappa] || !p.foto?.length) return null
    const M = MAPPA[p.mappa], intera = p.vivo && Array.isArray(p.vivo.torri) && p.vivo.torri.every(t => t.strada || M.piazzole[t.p]) && p.vivo.nemici.every(n => stradeDi(M)[n.strada])
    return { ...p, S: intera ? { ...nuova(p), ...p.vivo, mappa: M, strade: stradeDi(M), foto: p.foto } : rimetti(p, p.foto) }
  } catch { return null }
}
export const butta = uid => { try { localStorage.removeItem(chiave(uid)) } catch { /* niente da buttare */ } }
