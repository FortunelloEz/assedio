// Gestione edifici del villaggio, torri del campo, lavoratori e reclutamento soldati.
import {
  DEMOLISCI_QUOTA,
  EDIFICI,
  MAX_ABITANTI,
  OMINO_COSTO_PANE,
  RIPARA_QUOTA,
  SOLDATO_COSTO,
  TORRI_CAMPO,
  casataDi,
} from './costanti'
import { paga, spendi } from './economia'
import { haCaserma, lavoratoriLiberi, lettiTotali, popTotale, registra } from './stato'
import { posRiservaSoldato, posRiposoOmino } from './strada'

export function costoEdificio(S, tipo, liv = 1) {
  const def = EDIFICI[tipo]
  if (!def) return null
  const c = casataDi(S.casata)
  const mult = (1 + (liv - 1) * 0.75) * (tipo === 'mura' ? (c.bonus.costoMura ?? 1) : 1)
  const out = {}
  for (const [k, v] of Object.entries(def.costo)) out[k] = Math.max(1, Math.round(v * mult))
  return out
}

export function costoTorre(S, tipo, liv = 1) {
  const def = TORRI_CAMPO[tipo]
  if (!def) return null
  const c = casataDi(S.casata)
  const mult = (1 + (liv - 1) * 0.8) * (c.bonus.costoTorri ?? 1)
  const out = {}
  for (const [k, v] of Object.entries(def.costo)) out[k] = Math.max(1, Math.round(v * mult))
  return out
}

export function costruisciLotto(S, lottoId, tipo) {
  const l = S.lotti[lottoId]
  const def = EDIFICI[tipo]
  if (!l || !def || l.tipo) return false
  const costo = costoEdificio(S, tipo, 1)
  if (!paga(S, costo)) return false
  spendi(S, costo)
  Object.assign(l, {
    tipo,
    liv: 1,
    hp: Math.round(def.hp * 0.5),
    maxHp: def.hp,
    progresso: 0,
    pronto: false,
    addetti: 0,
    danneggiato: false,
    spento: false,
    colpoT: 0,
  })
  S.ev.push({ t: 'cantiere', lotto: lottoId, tipo })
  registra(S, `Iniziato ${def.nome}.`)
  return true
}

export function miglioraLotto(S, lottoId) {
  const l = S.lotti[lottoId]
  if (!l || !l.tipo || !l.pronto || l.spento || l.liv >= 3) return false
  const costo = costoEdificio(S, l.tipo, l.liv + 1)
  if (!paga(S, costo)) return false
  spendi(S, costo)
  l.liv++
  l.maxHp = Math.round(EDIFICI[l.tipo].hp * (1 + (l.liv - 1) * 0.35))
  l.hp = l.maxHp
  l.danneggiato = false
  if (l.tipo === 'mura') {
    S.portaRotta = false
    S.portaMax += 35
    S.portaHp = Math.min(S.portaMax, S.portaHp + 35)
    S.castelloMax += 45
    S.castelloHp = Math.min(S.castelloMax, S.castelloHp + 45)
  }
  S.ev.push({ t: 'migliorato', lotto: lottoId, liv: l.liv })
  registra(S, `${EDIFICI[l.tipo].nome} al livello ${l.liv}.`)
  return true
}

export function costoRiparaLotto(S, lottoId) {
  const l = S.lotti[lottoId]
  if (!l || !l.tipo || (!l.danneggiato && !l.spento)) return null
  const base = costoEdificio(S, l.tipo, 1)
  const out = {}
  for (const [k, v] of Object.entries(base)) out[k] = Math.max(1, Math.round(v * RIPARA_QUOTA))
  return out
}

export function riparaLotto(S, lottoId) {
  const l = S.lotti[lottoId]
  const costo = costoRiparaLotto(S, lottoId)
  if (!l || !costo || !paga(S, costo)) return false
  spendi(S, costo)
  l.hp = l.maxHp || EDIFICI[l.tipo].hp
  l.danneggiato = false
  l.spento = false
  l.pronto = l.progresso >= EDIFICI[l.tipo].tempo
  S.ev.push({ t: 'riparato', lotto: lottoId })
  registra(S, `${EDIFICI[l.tipo].nome} riparato.`)
  return true
}

export function spostaLotto(S, daId, aId) {
  if (S.inAllarme) return false
  const da = S.lotti[daId]
  const a = S.lotti[aId]
  if (!da || !a || daId === aId || !da.tipo || a.tipo) return false
  const copia = { ...da, id: a.id }
  Object.assign(a, copia)
  Object.assign(da, {
    tipo: null,
    liv: 1,
    hp: 0,
    maxHp: 0,
    progresso: 0,
    pronto: false,
    addetti: 0,
    danneggiato: false,
    spento: false,
    colpoT: 0,
  })
  for (const ab of S.abitanti) if (ab.lotto === daId) ab.lotto = aId
  S.ev.push({ t: 'spostato', da: daId, a: aId })
  registra(S, `${EDIFICI[a.tipo].corto} spostato.`)
  return true
}

export function demolisciLotto(S, lottoId) {
  const l = S.lotti[lottoId]
  if (!l || !l.tipo) return false
  const base = costoEdificio(S, l.tipo, 1)
  for (const [k, v] of Object.entries(base)) S.risorse[k] += Math.floor(v * DEMOLISCI_QUOTA)
  for (const ab of S.abitanti) {
    if (ab.lotto === lottoId) {
      ab.lotto = null
      ab.stato = 'fermo'
    }
  }
  if (l.tipo === 'mura' && l.progresso >= EDIFICI.mura.tempo) {
    S.portaMax -= 45 + (l.liv - 1) * 35
    S.castelloMax -= 60 + (l.liv - 1) * 45
    S.portaHp = Math.min(S.portaHp, S.portaMax)
    S.castelloHp = Math.min(S.castelloHp, S.castelloMax)
  }
  const nome = EDIFICI[l.tipo].nome
  Object.assign(l, {
    tipo: null,
    liv: 1,
    hp: 0,
    maxHp: 0,
    progresso: 0,
    pronto: false,
    addetti: 0,
    danneggiato: false,
    spento: false,
    colpoT: 0,
  })
  S.ev.push({ t: 'demolito', lotto: lottoId })
  registra(S, `${nome} demolito (rimborso 60%).`)
  return true
}

export function assegnaLavoratore(S, lottoId, delta) {
  const l = S.lotti[lottoId]
  if (!l || !l.tipo || !l.pronto || l.spento) return false
  const max = EDIFICI[l.tipo].maxAddetti ?? 0
  if (max <= 0) return false
  if (delta > 0) {
    if (l.addetti >= max) return false
    const libero = lavoratoriLiberi(S)[0]
    if (!libero) return false
    libero.lotto = lottoId
    libero.stato = 'andata'
    l.addetti++
    S.ev.push({ t: 'assegna', lotto: lottoId, id: libero.id })
    return true
  }
  if (delta < 0) {
    if (l.addetti <= 0) return false
    const ab = S.abitanti.find((a) => a.ruolo === 'lavoratore' && a.lotto === lottoId)
    if (!ab) return false
    ab.lotto = null
    ab.porta = null
    ab.qta = 0
    ab.stato = 'torna'
    l.addetti--
    return true
  }
  return false
}

export function creaAbitante(S) {
  if (popTotale(S) >= Math.min(MAX_ABITANTI, lettiTotali(S))) return false
  if (S.risorse.pane < OMINO_COSTO_PANE) return false
  S.risorse.pane -= OMINO_COSTO_PANE
  const id = S.idSeq++
  const p = posRiposoOmino(S.abitanti.length)
  S.abitanti.push({
    id,
    ruolo: 'lavoratore',
    lotto: null,
    stato: 'fermo',
    x: p.x,
    y: p.y,
    porta: null,
    qta: 0,
    progresso: 0,
    rifugiato: false,
  })
  S.ev.push({ t: 'nuovoOmino', id })
  registra(S, 'Un nuovo abitante esce dal Castello.')
  return true
}

// Il nodo centrale del gioco: ogni soldato occupa uno slot abitante in meno al lavoro.
export function armaSoldato(S, tipo = 'fante') {
  if (!haCaserma(S)) return false
  const costo =
    tipo === 'cavaliere' ? { pane: 12, armi: 2, oro: 12 } : tipo === 'ariete' ? { legno: 24, pietra: 14, armi: 2 } : SOLDATO_COSTO
  if (!paga(S, costo)) return false
  const candidato =
    lavoratoriLiberi(S)[0] ?? S.abitanti.find((a) => a.ruolo === 'lavoratore' && !a.inMissione)
  if (!candidato) return false

  if (candidato.lotto !== null) {
    const l = S.lotti[candidato.lotto]
    if (l && l.addetti > 0) l.addetti--
    candidato.lotto = null
  }
  spendi(S, costo)
  candidato.ruolo = 'soldato'
  candidato.stato = 'armato'
  candidato.porta = null
  candidato.qta = 0

  const c = casataDi(S.casata)
  const vitaBase = tipo === 'cavaliere' ? 105 : tipo === 'ariete' ? 190 : 82
  const dannoBase = tipo === 'cavaliere' ? 15 : tipo === 'ariete' ? 24 : 11
  const idx = S.soldati.filter((u) => !u.inSpedizione && u.vita > 0).length
  const p = posRiservaSoldato(idx)
  const id = S.idSeq++
  S.soldati.push({
    id,
    tipo,
    vita: vitaBase,
    vitaMax: vitaBase,
    danno: Math.round(dannoBase * (c.bonus.dannoArco && tipo === 'fante' ? 1.05 : 1)),
    x: p.x,
    y: p.y,
    cad: 0,
    bersaglio: null,
    inSpedizione: false,
    abitanteId: candidato.id,
  })
  S.ev.push({ t: 'soldato', id, tipo })
  registra(S, `Un abitante si è armato (${tipo}): ora presidia la riserva.`)
  return true
}

export function congedaSoldato(S, soldatoId) {
  const idx = S.soldati.findIndex((u) => u.id === soldatoId && !u.inSpedizione && u.vita > 0)
  if (idx < 0) return false
  const u = S.soldati[idx]
  if (u.abitanteId) {
    const ab = S.abitanti.find((a) => a.id === u.abitanteId)
    if (ab) {
      ab.ruolo = 'lavoratore'
      ab.lotto = null
      ab.stato = 'fermo'
      Object.assign(ab, posRiposoOmino(0))
    }
  }
  S.soldati.splice(idx, 1)
  registra(S, 'Un soldato ha deposto le armi e torna a lavorare.')
  return true
}

export function costruisciTorre(S, piazzolaId, tipo) {
  const p = S.piazzole.find((x) => x.id === piazzolaId)
  if (!p || p.tipo || !TORRI_CAMPO[tipo]) return false
  const costo = costoTorre(S, tipo, 1)
  if (!paga(S, costo)) return false
  spendi(S, costo)
  Object.assign(p, { tipo, liv: 1, progresso: 0, pronto: false, cad: 0, mutaFino: 0 })
  S.ev.push({ t: 'torreCantiere', id: piazzolaId, tipo })
  registra(S, `${TORRI_CAMPO[tipo].nome} in cantiere nel campo.`)
  return true
}

export function miglioraTorre(S, piazzolaId) {
  const p = S.piazzole.find((x) => x.id === piazzolaId)
  if (!p || !p.tipo || !p.pronto || p.liv >= 3) return false
  const costo = costoTorre(S, p.tipo, p.liv + 1)
  if (!paga(S, costo)) return false
  spendi(S, costo)
  p.liv++
  S.ev.push({ t: 'torreMigliorata', id: piazzolaId, liv: p.liv })
  registra(S, `${TORRI_CAMPO[p.tipo].corto} al livello ${p.liv}.`)
  return true
}

export function demolisciTorre(S, piazzolaId) {
  const p = S.piazzole.find((x) => x.id === piazzolaId)
  if (!p || !p.tipo) return false
  const base = costoTorre(S, p.tipo, 1)
  for (const [k, v] of Object.entries(base)) S.risorse[k] += Math.floor(v * DEMOLISCI_QUOTA)
  p.tipo = null
  p.liv = 1
  p.pronto = false
  p.progresso = 0
  registra(S, 'Torre smantellata (rimborso 60%).')
  return true
}

export function costoDifese(S) {
  const mancaPorta = Math.max(0, S.portaMax - S.portaHp)
  const mancaCast = Math.max(0, S.castelloMax - S.castelloHp)
  if (mancaPorta <= 0 && mancaCast <= 0) return false
  const costo = {
    legno: Math.max(6, Math.round((mancaPorta * 0.08 + mancaCast * 0.06))),
    pietra: Math.max(4, Math.round((mancaPorta * 0.1 + mancaCast * 0.08))),
  }
  return costo
}

export function riparaDifese(S) {
  const costo = costoDifese(S)
  if (!costo || !paga(S, costo)) return false
  spendi(S, costo)
  S.portaHp = S.portaMax
  S.portaRotta = false
  S.castelloHp = S.castelloMax
  S.ev.push({ t: 'riparaMura' })
  registra(S, 'Porta e mura del Castello riparate.')
  return true
}
