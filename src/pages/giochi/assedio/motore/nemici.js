import { NEMICI } from '../dati/nemici'
import { TORRI } from '../dati/torri'
import { apriBreccia, passoCinghiale, soffia, zittisci } from './capi'
import { ferisci, metti, vivo } from './danno'
import { blocco, devia } from './leve'
import { palizzata } from './salute'
import { molt } from './stato'
import { colpisciDaLontano } from './soldati'
import { dove } from './strade'

const PASSO = 1.15
const cala = (n, k, dt) => { if (n[k] > 0) n[k] = Math.max(0, n[k] - dt) }

export function muoviNemici(S, dt) {
  // Un cerusico trattenuto non cura: se no, tenuto fermo dagli scudi, si rimetterebbe in piedi da solo per sempre.
  const aure = S.nemici.filter(n => vivo(n) && NEMICI[n.tipo].aura && !(NEMICI[n.tipo].cura && n.preso))
  for (const n of S.nemici) {
    if (n.morto) continue
    const N = NEMICI[n.tipo], s = S.strade[n.strada], prima = n.d
    if (n.giace > 0) {
      n.giace -= dt
      if (n.giace <= 0) { n.giace = 0; n.vita = Math.round(n.vitaMax * 0.5); S.ev.push({ t: 'risorge', x: n.x, y: n.y }) }
      continue
    }
    for (const k of ['lento', 'fermo', 'morsa', 'colpito', 'fermato']) cala(n, k, dt)
    if (n.brucia > 0) { cala(n, 'brucia', dt); ferisci(S, n, n.dps * dt, 'fuoco', { chi: n.dpsDa }); if (n.morto) continue }
    let vel = N.vel * PASSO * molt(S, 'velNemici'), corre = false
    for (const a of aure) {
      if (a === n || (a.x - n.x) ** 2 + (a.y - n.y) ** 2 > NEMICI[a.tipo].aura ** 2) continue
      if (NEMICI[a.tipo].cura) n.vita = Math.min(n.vitaMax, n.vita + NEMICI[a.tipo].cura * S.scala * dt)
      else corre = true
    }
    n.corre = corre
    if (corre) vel *= 1.45
    if (n.tipo === 'cinghiale') vel *= passoCinghiale(S, n, dt)
    if (N.fervore) { n.lento = 0; if (n.vita < n.vitaMax / 2) { vel *= N.fervore; n.corre = true } }
    const riparo = S.mappa.regno && !N.vola ? palizzata(S, n) : 1
    vel *= riparo
    if (n.lento > 0) vel *= 1 - n.quanto * (N.boss ? 0.5 : 1)
    if (n.fermo > 0 || n.terra > 0) vel = 0
    if (n.preso) { vel = 0; n.tenuto = (n.tenuto ?? 0) + dt }
    if (n.spinta > 0) { const q = Math.min(n.spinta, 4 * dt); n.spinta -= q; n.d = Math.max(0, n.d - q); vel = 0 }
    if (vel > 0) n.d = blocco(S, n, n.d, n.d + vel * dt)
    n.velo = Math.max(0, (n.d - prima) / dt)
    if (!N.vola) devia(S, n)
    n.va = vel > 0
    const p = dove(S.strade[n.strada], n.d)
    n.x = p.x; n.y = p.y
    n.sotto = !!N.scava && n.d > s.lung * 0.34 && n.d < s.lung * 0.58 && riparo === 1
    speciali(S, n, N, dt)
    if (n.d >= S.strade[n.strada].lung - 0.05) passa(S, n, N)
  }
}

function passa(S, n, N) {
  n.morto = true
  if (!N.mura) return S.ev.push({ t: 'fugge', x: n.x, y: n.y })
  S.mura = Math.max(0, S.mura - N.mura)
  if (S.mappa.regno) S.sfondate[n.strada[0]] = (S.sfondate[n.strada[0]] ?? 0) + N.mura
  const k = `${n.tipo}@${n.strada[0]}`
  S.conti.passati[k] = (S.conti.passati[k] ?? 0) + 1
  S.ev.push({ t: 'muro', x: n.x, y: n.y, quante: N.mura })
}

function speciali(S, n, N, dt) {
  if (N.lunga) colpisciDaLontano(S, n, N, dt)
  if (N.torcia) {
    n.timer -= dt
    if (n.timer <= 0) {
      const t = S.torri.find(q => !q.strada && !(q.fuoco > 0) && !TORRI[q.tipo].quieto && (q.x - n.x) ** 2 + (q.y - n.y) ** 2 < N.torcia ** 2)
      if (t) { incendia(S, t, 6); n.timer = 8; S.ev.push({ t: 'torcia', x: n.x, y: n.y, a: t.id }) }
    }
  }
  if (N.soffio) soffia(S, n, N, dt)
  if (N.chiama && n.fase !== 'piedi') {
    n.timer += dt
    if (n.timer >= N.chiama[2]) {
      n.timer = 0
      for (let i = 0; i < N.chiama[1]; i++) metti(S, N.chiama[0], n.strada, Math.max(0, n.d - 0.5 - i * 0.4))
      S.ev.push({ t: 'richiamo', x: n.x, y: n.y })
    }
  }
  if (N.apre) apriBreccia(S, n, N)
  if (N.zittisce) zittisci(S, n, N, dt)
}
export function incendia(S, t, secondi) { t.fuoco = secondi; t.caldo = 0; S.ev.push({ t: 'fuoco', a: t.id }) }
