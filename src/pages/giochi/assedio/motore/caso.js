// Caso ripetibile: lo stesso seme dà la stessa partita, e riprendendo un'ondata non si pesca un'altra sorte.
export function tira(S) {
  let t = (S.dado = (S.dado + 0x6D2B79F5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const uno = (S, lista) => lista[Math.floor(tira(S) * lista.length)]
export function mescola(S, lista) {
  const l = [...lista]
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(tira(S) * (i + 1)); [l[i], l[j]] = [l[j], l[i]] }
  return l
}
