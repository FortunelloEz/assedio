// I tre grandi nemici, ognuno col suo momento: il Cinghiale carica, la Viverna prende fiato, il Re Muto zittisce le leve.
import { TORRI } from '../dati/torri'
import { ferisci } from './danno'
import { levaPronta } from './leve'
import { incendia } from './nemici'

export const MIRA = 2.6, A_TERRA = 8, SILENZIO = 12
const PRIMA_CARICA = 0.75, FASI = { fiuta: { passo: 0, dura: 2.2, poi: 'carica' }, carica: { passo: 3, dura: 4, poi: 'fiato' }, fiato: { passo: 1.15, dura: 7, poi: 'fiuta' } }

/** Quanto corre il Cinghiale rispetto al suo passo. Prima di caricare si ferma e raspa: è il momento di preparare il ponte. */
export function passoCinghiale(S, n, dt) {
  if (n.fase === 'piedi') return 0.85
  if (!n.fase && n.vita >= n.vitaMax * PRIMA_CARICA) return 1
  n.tempo = (n.tempo ?? 0) - dt
  if (n.tempo <= 0) {
    n.fase = n.fase ? FASI[n.fase].poi : 'fiuta'
    n.tempo = FASI[n.fase].dura
    if (n.fase !== 'fiato') S.ev.push({ t: n.fase === 'fiuta' ? 'fiuta' : 'sprona', x: n.x, y: n.y })
  }
  return FASI[n.fase].passo
}
/** Preso in piena carica da una leva cade di sella: da lì è un uomo a piedi, senza corazza e senza più richiami. */
export function disarciona(S, n) {
  if (n.fase !== 'carica') return
  n.fase = 'piedi'; n.fermo = 3; n.arm = 3
  S.ev.push({ t: 'disarcionato', x: n.x, y: n.y })
  ferisci(S, n, n.vitaMax * 0.12, 'luce', { chi: 'leva' })
}

export function soffia(S, n, N, dt) {
  if (n.terra > 0) { n.terra -= dt; n.timer = 0; if (n.terra <= 0) { n.terra = 0; S.ev.push({ t: 'rialza', x: n.x, y: n.y }) } return }
  n.timer += dt
  if (!n.mira && n.timer > N.soffio - MIRA) {
    const t = S.torri.filter(q => !q.strada && !TORRI[q.tipo].quieto && !(q.fuoco > 0)).sort((a, b) => (a.x - n.x) ** 2 + (a.y - n.y) ** 2 - (b.x - n.x) ** 2 - (b.y - n.y) ** 2)[0]
    if (t) { n.mira = t.id; S.ev.push({ t: 'mirata', a: t.id }) }
  }
  if (n.timer < N.soffio) return
  const t = S.torri.find(q => q.id === n.mira)
  if (t) { incendia(S, t, 8); S.ev.push({ t: 'soffio', x: n.x, y: n.y, a: t.id }) }
  n.timer = 0; n.mira = null
}
/** Colpita mentre prende fiato, la Viverna precipita: per qualche secondo la raggiungono anche squadre e trabucchi. */
export function abbatti(S, n) {
  if (!n.mira) return
  n.terra = A_TERRA; n.mira = null; n.timer = 0
  S.ev.push({ t: 'abbattuta', x: n.x, y: n.y })
}

export function apriBreccia(S, n, N) {
  if (S.aperta || n.vita >= n.vitaMax * N.apre || !S.mappa.breccia) return
  S.aperta = true
  for (let i = 0; i < 6; i++) S.coda.push({ quando: S.t + 2.5 + i, tipo: 'gelido', strada: S.mappa.breccia })
  S.coda.sort((a, b) => a.quando - b.quando)
  S.ev.push({ t: 'breccia' })
}
/** Sotto metà vita il Re Muto zittisce una leva alla volta. Il Comandante, mandato lì, la libera. */
export function zittisci(S, n, N, dt) {
  if (n.vita >= n.vitaMax * N.zittisce) return
  n.zitto = (n.zitto ?? 1.5) - dt
  if (n.zitto > 0) return
  n.zitto = SILENZIO + 7
  const buone = S.leve.filter(l => !(l.muta > 0) && !(l.attiva > 0)), l = buone.find(levaPronta) ?? buone[0]
  if (!l) return
  l.muta = SILENZIO
  S.ev.push({ t: 'muta', i: S.leve.indexOf(l), tipo: l.tipo })
}
