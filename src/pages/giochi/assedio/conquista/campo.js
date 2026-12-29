import { nuova } from '../motore/stato'
import { costruisci, manda } from '../motore/comandi'
import { passo } from '../motore/passo'
import { tiraLeva } from '../motore/leve'
import { colpisciDaLontano } from '../motore/soldati'
import { dove } from '../motore/strade'
import { TERRE } from './regno'
import { MISURE } from './misure'

export function prepara(b, io) {
  const fiume = TERRE[b.a]?.casa === -1 && [7, 11, 12, 15, 18, 25, 26, 29, 30, 33, 34].includes(b.a)
  const S = nuova({ mappa: fiume ? 'cinghiale' : 'bivio', seme: b.id })
  S.oro = 9999
  S.mappa = { ...S.mappa, senza: null }
  const torri = b.torri.map((t, i) => (TERRE[b.a].casa === b.k ? t : i && b.dif >= MISURE.torri[i - 1] ? 0 : t))
  torri.forEach((t, i) => {
    if (t !== null)
      costruisci(S, (fiume ? [15, 8, 17, 21] : [13, 14, 25, 26])[i], ['arcieri', 'mangano', 'brina', 'specchio'][t])
  })
  S.scala = Math.min(3, 0.95 + b.att / 20) * (b.h === io ? MISURE.vitaAttacco : MISURE.vitaDifesa)
  S.muraMax = S.mura = Math.max(2, Math.ceil(b.dif * (b.h === io ? MISURE.muraAttacco : MISURE.muraDifesa)))
  S.ondata = 1
  S.ev = []
  return {
    S,
    b,
    at: b.h === io,
    frame: 0,
    inviati: 0,
    gruppi: 0,
    riserve: Math.min(3, b.n),
    scudi: 1,
    carica: 1,
    ritiro: false,
    ordini: [],
  }
}

function invia(g, strada) {
  const { S, b } = g
  if (!g.riserve || S.coda.length) return false
  const n = Math.ceil((Math.min(30, b.n) - g.inviati) / g.riserve)
  for (let i = 0; i < n; i++) {
    const tipo =
      i === 0 && b.h === 3 && b.n >= 6 && g.gruppi === 0
        ? 'ariete'
        : i === 0 && b.h === 1
          ? 'cavalleria'
          : i % 3 === 0
            ? 'scudato'
            : 'fante'
    S.coda.push({ tipo, strada, quando: S.t + i * 0.65 })
  }
  g.inviati += n
  g.ramo = strada
  g.capo = g.frame + MISURE.passoCapo
  g.gruppi++
  g.riserve--
  return true
}
export function comando(g, tipo, x, y) {
  const { S } = g
  if (S.esito) return
  let ok = false
  if (g.at) {
    if (tipo === 'a' || tipo === 'b') ok = invia(g, tipo)
    if (tipo === 'ritiro') {
      g.ritiro = true
      S.esito = 'vinta'
      ok = true
    }
    if (tipo === 'scudi' && g.scudi && S.nemici.length) {
      for (const n of S.nemici) {
        n.vita += 60
        n.vitaMax += 60
      }
      g.scudi--
      ok = true
    }
    if (tipo === 'carica' && g.carica && S.nemici.length) {
      g.carica--
      g.fino = S.t + 5
      ok = true
    }
  } else if (tipo === 'capo') ok = manda(S, x, y)
  else if ([0, 1].includes(tipo)) ok = tiraLeva(S, tipo)
  if (ok) g.ordini.push([g.frame, tipo, x, y])
}
export function tick(g) {
  const { S, b } = g
  if (S.esito) return
  g.frame++
  if (g.riserve && S.t >= (g.at ? 15 : 1) + g.gruppi * 10) invia(g, g.gruppi % 2 ? 'b' : 'a')
  const ponte = S.mappa.id === 'cinghiale'
  if (g.at && S.t >= (ponte ? 12 : 6) && !S.conti.leve) tiraLeva(S, 0)
  if (g.at && S.t > (ponte ? 14 : 8)) tiraLeva(S, 1)
  S.mk.velNemici = (g.fino > S.t ? 1.8 : 1) * (b.h === 1 ? 1.18 : 1)
  // Chi difende per il telefono corre al ramo dell’ultimo gruppo: cambiare ramo lo lascia fuori posto.
  if (g.at && g.frame === g.capo) {
    const via = S.strade[g.ramo],
      q = dove(via, via.lung * 0.5)
    manda(S, q.x, q.y)
  }
  const id = S.id
  passo(S)
  for (const n of S.nemici) {
    if (n.id >= id) {
      if (b.h === 0) n.arm += 2
      if (b.h === 2) n.vita = n.vitaMax = Math.round(n.vita * 1.25)
      if ((b.h === 0 || b.h === 2) && n.tipo === 'scudato') n.miniatura = 'tiratore'
    }
    if (n.miniatura) colpisciDaLontano(S, n, { lunga: b.h === 0 ? 2.6 : 2, danno: b.h === 0 ? 7 : 11 }, 1 / 30)
  }
  if (!S.esito && ((!g.riserve && !S.coda.length && !S.nemici.length) || S.t > 120)) S.esito = 'vinta'
}
export function ripeti(b, io, foto) {
  const g = prepara(b, io)
  if (foto?.frame >= 0 && foto.frame <= 3700 && Array.isArray(foto.ordini)) {
    let i = 0
    for (let n = 0; n <= foto.frame; n++) {
      while (foto.ordini[i]?.[0] === n) comando(g, ...foto.ordini[i++].slice(1))
      if (n < foto.frame) tick(g)
      g.S.ev.length = 0
    }
  }
  return g
}
