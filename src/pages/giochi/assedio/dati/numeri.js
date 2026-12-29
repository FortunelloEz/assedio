// I numeri delle torri detti tutti allo stesso modo: danno al secondo, mai «a colpo» per una e «al secondo» per l'altra.
export const n = x => String(Math.round(x * 10) / 10).replace('.', ',')
const IN_TUTTO = 'Danno di tutti'
const tondo = x => String(Math.round(x))

function danno(tipo, st) {
  if (!st.danno) return null
  if (tipo === 'specchio') return `${st.raggi > 1 ? `${st.raggi} raggi ` : ''}da ${tondo(st.danno)} a ${tondo(st.danno * st.sale)}`
  if (st.soldati) return tondo(st.danno * (st.raggio ? st.soldati : 1) / (st.cadenza ?? 1))
  return tondo(st.danno / st.cadenza + (st.fuoco ?? 0))
}
/** Le pietre in più del Consiglio si contano a parte: «12 +3», mai «15 su 12». */
export const contaMura = (mura, massimo) => ({ base: Math.min(mura, massimo), extra: Math.max(0, mura - massimo) })
/** Le voci di una torre, [nome, valore], solo quelle che la riguardano. */
export function voci(tipo, st) {
  // In mischia un nemico lo affronta un uomo solo: il danno di tutta la squadra vale solo contro altrettanti nemici.
  const mischia = st.soldati && !st.raggio
  return [
    [mischia ? 'Danno di un uomo' : 'Danno al secondo', danno(tipo, st)],
    ['Raggio', st.raggio ? n(st.raggio) : null],
    ['Vita di un uomo', st.soldati ? tondo(st.vita) : null],
    [IN_TUTTO, mischia && st.danno ? `${tondo(st.danno * st.soldati)}, se ognuno ha il suo nemico` : null],
    ['Rallenta', st.lento ? `${Math.round(st.lento * 100)}%` : null],
    ['Cura al secondo', st.cura ? tondo(st.cura) : null],
    ['Danno di chi ha vicino', st.benedice ? `+${Math.round((st.benedice - 1) * 100)}%` : null],
    ['Rallenta', st.palizzata ? `${Math.round((1 - st.palizzata) * 100)}%` : null],
    ['Monete a ondata', st.rendita ? tondo(st.rendita) : null],
  ].filter(([, v]) => v !== null)
}
/** Che cosa cambia da un livello all'altro: solo le righe diverse. */
export function cambia(tipo, a, b) {
  const prima = Object.fromEntries(voci(tipo, a))
  return voci(tipo, b).filter(([k, v]) => k !== IN_TUTTO && prima[k] !== v).map(([k, v]) => (prima[k] ? `${k}: ${prima[k]}\u00a0→\u00a0${v}` : `${k}: ${v}`))
}
