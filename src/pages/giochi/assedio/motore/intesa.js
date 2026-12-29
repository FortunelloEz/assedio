// Torri e squadre diverse vicine si aiutano: mescolare conviene, e si vede dai numeri.
export const VICINO = 2.4, PER_TIPO = 0.12, MASSIMO = 3

/** I tipi diversi dal suo che ha intorno. Il mulino non combatte: non conta. */
export function compagni(S, t) {
  const tipi = new Set()
  for (const q of S.torri) if (q.tipo !== t.tipo && !q.fino && q.tipo !== 'mulino' && Math.hypot(q.x - t.x, q.y - t.y) <= VICINO) tipi.add(q.tipo)
  return [...tipi]
}
export const intesa = (S, t) => 1 + PER_TIPO * Math.min(MASSIMO, compagni(S, t).length)
