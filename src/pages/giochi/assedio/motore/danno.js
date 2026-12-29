import { NEMICI } from '../dati/nemici'
import { verso } from './strade'

export const vivo = n => n.vita > 0 && !n.giace
export const mirabile = n => vivo(n) && !n.sotto
/** Vola adesso: una Viverna abbattuta sta per terra come gli altri. */
export const inVolo = n => !!NEMICI[n.tipo].vola && !(n.terra > 0)
/** Chi non si ferma con le squadre: l'ariete sempre, il Cinghiale solo mentre carica. */
export const travolge = n => !!NEMICI[n.tipo].travolge || n.fase === 'carica'
export const mancano = (S, n) => S.strade[n.strada].lung - n.d

/** `tipo`: freccia, urto, luce, fuoco, mischia. `da` è chi colpisce: gli scudi contano solo da davanti. `da.chi` è a chi va il merito nel riepilogo. */
export function ferisci(S, n, danno, tipo, da) {
  if (!vivo(n)) return 0
  const N = NEMICI[n.tipo]
  let d = danno
  if (N.scudo && n.fase !== 'piedi' && tipo === 'freccia' && da) {
    const v = verso(S.strade[n.strada], n.d), x = da.x - n.x, y = da.y - n.y, l = Math.hypot(x, y) || 1
    if ((v.x * x + v.y * y) / l > 0.15) { d *= 0.2; S.ev.push({ t: 'para', x: n.x, y: n.y }) }
  }
  // Chi corre scansa le pietre: prima va rallentato o fermato.
  if (tipo === 'urto' && N.scansa && !(n.lento > 0 && n.quanto >= 0.3) && !(n.fermo > 0) && !n.preso) d *= 0.25
  if (tipo === 'urto' && (n.lento > 0 || n.fermo > 0)) d *= 1.5
  if (n.morsa > 0) d *= 1.2
  if (n.terra > 0) d *= 1.5
  if (tipo !== 'luce' && tipo !== 'fuoco' && !(n.morsa > 0)) d = Math.max(d * 0.2, d - n.arm)
  const chi = da?.chi ?? da?.torre ?? da?.id
  if (chi !== undefined) S.conti.danni[chi] = (S.conti.danni[chi] ?? 0) + Math.min(n.vita, d)
  n.vita -= d
  if (tipo !== 'luce' && tipo !== 'fuoco') n.colpito = 0.12
  if (n.vita <= 0) cade(S, n, tipo)
  return d
}

function cade(S, n, tipo) {
  const N = NEMICI[n.tipo]
  n.vita = 0
  if (N.risorge && !n.risorto && tipo !== 'fuoco' && tipo !== 'luce' && !(n.brucia > 0)) {
    n.giace = 2.4; n.risorto = true
    S.ev.push({ t: 'giace', id: n.id, x: n.x, y: n.y })
    return
  }
  n.morto = true
  S.oro += N.oro
  S.conti.uccisi++
  S.ev.push({ t: 'cade', tipo: n.tipo, piedi: n.fase === 'piedi', x: n.x, y: n.y, oro: N.oro, boss: !!N.boss })
  if (N.scoraggia) for (const a of S.nemici) if (vivo(a)) { a.lento = Math.max(a.lento, 5); a.quanto = Math.max(a.quanto, 0.5) }
  if (N.dentro) for (let i = 0; i < N.dentro; i++) metti(S, 'fante', n.strada, Math.max(0, n.d - 0.35 * i))
}

export function metti(S, tipo, strada, d = 0, resto = {}) {
  const N = NEMICI[tipo], v = Math.round(N.vita * S.scala), via = N.vola && !N.boss ? `${strada}^` : strada
  const n = { id: S.id++, tipo, strada: via, d, x: 0, y: 0, vita: v, vitaMax: v, arm: N.arm, colpo: 0, lento: 0, quanto: 0, fermo: 0, brucia: 0, dps: 0, morsa: 0, tenuto: 0, giace: 0, preso: null, timer: 0, colpito: 0, ...resto }
  S.nemici.push(n)
  S.ev.push({ t: 'nasce', tipo, id: n.id, boss: !!N.boss })
  return n
}
