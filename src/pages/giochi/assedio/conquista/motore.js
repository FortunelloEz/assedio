import { tira } from '../motore/caso'
import { CASE, TERRE, OPERE } from './regno'
import { log } from './stato'
import { MISURE } from './misure'
import { esito } from './guerra'
import { ordine } from './ordini'
import { cpu } from './cpu'
import { chiudi } from './stagione'

export * from './stato'
export { forze, partenze, esito, protetta } from './guerra'
export { cpu } from './cpu'

export function crea(io, seme, id, guida = true) {
  const p = {
    v: 1,
    id,
    io,
    dado: seme,
    turno: 1,
    attivo: io,
    ordini: 3,
    diario: [],
    evento: null,
    mazzo: [],
    fine: null,
    scontro: null,
    seriale: 0,
    guida,
    cambi: [],
    case: CASE.map((c) => ({
      id: c.id,
      eta: 0,
      r: [9, 7, 5, 6],
      lotti: Array(12).fill(null),
      torri: [0, null, null, null],
      braccia: [2, 1, 1, 1],
      viste: [c.sede, ...TERRE[c.sede].vie],
      punti: 0,
      fuori: false,
    })),
    patti: CASE.map(() => [0, 0, 0, 0]),
    zone: [],
  }
  p.zone = TERRE.map((t) => ({
    re: t.casa,
    n: t.casa >= 0 ? 11 : t.id === 15 ? 14 : 2 + Math.floor(tira(p) * 4),
    ris: t.casa >= 0 ? 0 : Math.floor(tira(p) * 4),
    ferma: 0,
  }))
  log(p, 'Casa ' + CASE[io].nome + ' alza il vessillo.')
  return p
}

function delega(p) {
  esito(p, tira(p) * 100 < p.scontro.prob)
}
function avanza(p) {
  while (!p.fine && !p.scontro) {
    if (!p.ordini || p.case[p.attivo].fuori) {
      p.attivo = (p.attivo + 1) % 4
      p.ordini = 3
      if (p.attivo === p.io) {
        chiudi(p)
        return
      }
      continue
    }
    if (p.attivo === p.io) return
    if (!cpu(p)) p.ordini = 0
    // Gli scontri già decisi non chiedono niente a chi gioca. La sede invece si difende sempre di persona.
    const s = p.scontro
    if (s && (s.k !== p.io || (TERRE[s.a].casa !== p.io && Math.min(s.prob, 100 - s.prob) <= MISURE.scontato))) delega(p)
  }
}
export function azione(stato, o) {
  if (stato.fine) return stato
  const p = structuredClone(stato)
  if (o.tipo === 'guida') {
    p.guida = !!o.attiva
    return p
  }
  if (p.scontro) {
    if (o.id !== p.scontro.id) return stato
    if (o.tipo === 'inizia') {
      p.scontro.campo = o.campo
      return p
    }
    if (o.tipo === 'delega') delega(p)
    else if (o.tipo === 'campo') esito(p, o.vinta, o.persi, o.brecce)
    else return stato
    if (p.attivo === p.io) return p
  } else if (o.tipo === 'fine' && !p.evento) {
    p.ordini = 0
    p.cambi = []
  }
  else {
    if (!ordine(p, o)) return stato
    if (!p.scontro && o.tipo !== 'sposta' && o.tipo !== 'evento')
      log(
        p,
        {
          lotto: 'Costruito ' + OPERE[o.i]?.[0],
          torre: 'Torre eretta',
          leva: 'Reclute a ' + TERRE[o.a]?.nome,
          marcia: 'Rinforzi a ' + TERRE[o.a]?.nome,
          scambio: 'Scambio al mercato',
          esplora: 'Scoperta ' + TERRE[o.a]?.nome,
        }[o.tipo] ?? 'Ordine eseguito',
      )
    return p
  }
  avanza(p)
  return p
}
