import { DA_SIGLA, NEMICI } from '../dati/nemici'
import { mescola, tira, uno } from './caso'

/** «8f 4m@b+3»: otto fanti sulla prima strada, poi quattro mastini sulla strada b, tre secondi dopo. */
export function leggi(testo) {
  return testo.split(' ').filter(Boolean).map(g => {
    const m = /^(\d+)([a-zA-Z])(?:@(\w))?(?:\+([\d.]+))?$/.exec(g)
    if (!m || !DA_SIGLA[m[2]]) throw new Error(`Ondata scritta male: ${g}`)
    return { quanti: +m[1], tipo: DA_SIGLA[m[2]], strada: m[3] ?? 'a', dopo: m[4] ? +m[4] : null }
  })
}
export function arrivi(gruppi, parte = 0) {
  const out = []
  let fine = parte
  for (const g of gruppi) {
    const gap = NEMICI[g.tipo].gap * 0.8, da = g.dopo === null ? fine : fine + g.dopo
    for (let i = 0; i < g.quanti; i++) out.push({ quando: da + i * gap, tipo: g.tipo, strada: g.strada })
    fine = da + g.quanti * gap + 0.6
  }
  return out.sort((a, b) => a.quando - b.quando)
}

const PESO = { f: 10, m: 9, s: 18, t: 40, c: 11, d: 22, g: 26, z: 20, i: 20, a: 90, p: 20 }
/** Senza alba: ondate inventate, sempre più pesanti, mai due uguali di fila. */
export function ondataNotte(S, n) {
  const strade = Object.keys(S.mappa.strade)
  if (n % 10 === 0) return `1${['X', 'Y', 'Z'][(n / 10 - 1) % 3]}@${uno(S, strade)} ${4 + n / 5}f@${uno(S, strade)}+4`
  const aperti = Object.keys(PESO).filter((_, i) => i < 3 + n / 1.6)
  const scelti = mescola(S, aperti).slice(0, 2 + Math.floor(tira(S) * 2)), budget = 70 + n * 17
  return scelti.map((s, i) => `${Math.max(1, Math.min(s === 'a' ? 3 : 16, Math.round(budget / scelti.length / PESO[s])))}${s}@${uno(S, strade)}${i ? '+1' : ''}`).join(' ')
}
export function conta(gruppi) {
  const m = {}
  for (const g of gruppi) { const k = `${g.tipo}@${g.strada}`; m[k] = m[k] ?? { tipo: g.tipo, strada: g.strada, quanti: 0 }; m[k].quanti += g.quanti }
  return Object.values(m)
}
