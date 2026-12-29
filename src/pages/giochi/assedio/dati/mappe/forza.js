// Quanto pesano i nemici mappa per mappa: `k` moltiplica la loro vita. Tarato con prove/tara.mjs: chi costruisce con ordine,
// usa Comandante e leve e legge gli avvisi vince quasi sempre all'inizio e quattro volte su dieci all'ultima porta.
export const FORZA = {
  sentiero: { k: 1.45 }, guado: { k: 1.32 }, bivio: { k: 1.08 }, cinghiale: { k: 0.83 },
  moli: { k: 1.24 }, mercato: { k: 0.7 }, cisterne: { k: 0.97 }, rada: { k: 0.8 },
  passo: { k: 1.17 }, lago: { k: 0.93 }, fuochi: { k: 1.14 }, porta: { k: 1.08 },
  contea: { k: 0.6 }, boscaglia: { k: 0.66 }, lazzaretto: { k: 0.98 }, corona: { k: 0.47 },
}
