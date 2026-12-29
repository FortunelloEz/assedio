// Eventi casuali a doppia scelta (mazzo senza ripetizioni ravvicinate) e missioni dal Covo delle spie.
import { mescola, tira } from '../../motore/caso'
import { EVENTI, MISSIONI, NODI_MAPPA, casataDi } from './costanti'
import { paga, spendi } from './economia'
import { haCovo, lettiTotali, lavoratoriLiberi, registra, zonaEsplorabile } from './stato'

export function passoEventi(S, dt) {
  if (S.fine) return

  // Avanzamento missioni spie in corso.
  for (let i = S.missioniAttive.length - 1; i >= 0; i--) {
    const m = S.missioniAttive[i]
    m.resto -= dt
    if (m.resto <= 0) {
      risolviMissione(S, m)
      S.missioniAttive.splice(i, 1)
    }
  }

  // Eventi casuali solo quando non c'è già un evento aperto né una razzia attiva.
  if (!S.eventoAttivo && !S.inAllarme && !S.attacco && S.t >= S.prossimoEventoT) {
    let pool = EVENTI.filter((e) => !S.eventiUsati.includes(e.id))
    if (!pool.length) {
      const ultimo = S.eventiUsati.at(-1)
      S.eventiUsati = []
      pool = EVENTI.filter(e => e.id !== ultimo)
    }
    const scelto = mescola(S, pool)[0]
    S.eventiUsati.push(scelto.id)
    S.eventoAttivo = scelto.id
    S.pausaAuto = true
    S.prossimoEventoT = S.t + 85 + Math.floor(tira(S) * 40)
    S.ev.push({ t: 'evento', id: scelto.id })
    registra(S, `Evento: ${scelto.titolo}.`)
  }
}

export function sceltaPossibile(S, opzione) {
  const ef = opzione.effetto
  return (!ef.soldati || S.abitanti.length + ef.soldati <= lettiTotali(S)) &&
    Object.keys(S.risorse).every(k => S.risorse[k] + (ef[k] ?? 0) >= 0)
}

export function scegliEvento(S, scelta) {
  if (!S.eventoAttivo) return false
  const ev = EVENTI.find((x) => x.id === S.eventoAttivo)
  if (!ev) return false
  const opz = scelta === 'b' ? ev.b : ev.a
  if (scelta === 'passa') {
    if (sceltaPossibile(S, ev.a) || sceltaPossibile(S, ev.b)) return false
    S.eventoAttivo = null
    S.pausaAuto = false
    registra(S, 'Mancano scorte o letti. Il messaggero riparte.')
    return true
  }
  if (!sceltaPossibile(S, opz)) return false
  const ef = opz.effetto ?? {}

  for (const k of ['pane', 'legno', 'pietra', 'armi', 'oro']) {
    if (ef[k]) S.risorse[k] = Math.max(0, (S.risorse[k] ?? 0) + ef[k])
  }
  if (ef.malusLavoro) S.effetti.malusLavoroFino = S.t + ef.malusLavoro
  if (ef.buffDifesa) S.effetti.buffDifesaFino = S.t + ef.buffDifesa
  if (ef.ritardaRazzia && S.prossimaRazzia) S.prossimaRazzia.quando += ef.ritardaRazzia
  if (ef.egemonia) S.egemonia += ef.egemonia
  if (ef.rancore) {
    const r = S.rivali.find((x) => x.viva)
    if (r) r.rancore += ef.rancore
  }
  if (ef.disturbaRivale) {
    const r = S.rivali.find((x) => x.viva)
    if (r) r.soldati = Math.max(0, r.soldati - 2)
  }
  if (ef.soldati) {
    for (let i = 0; i < ef.soldati; i++) {
      const abitanteId = S.idSeq++
      S.abitanti.push({ id: abitanteId, ruolo: 'soldato', lotto: null, stato: 'riserva', x: 4.1 + i * 0.5, y: 21.1 })
      S.soldati.push({
        id: S.idSeq++,
        tipo: 'fante',
        vita: 80,
        vitaMax: 80,
        danno: 11,
        x: 4.1 + i * 0.5,
        y: 21.1,
        cad: 0,
        bersaglio: null,
        inSpedizione: false,
        abitanteId,
      })
    }
    if (ef.rischioSpia && tira(S) < ef.rischioSpia) {
      const r = S.rivali.find((x) => x.viva)
      if (r) r.rancore += 1
      registra(S, 'Uno dei disertori ha riferito le tue difese al nemico!')
    }
  }
  S.stats.eventiScelti++
  S.eventoAttivo = null
  S.pausaAuto = false
  S.ev.push({ t: 'sceltaEvento', id: ev.id, scelta })
  registra(S, `${ev.titolo}: scelto «${opz.label.split(' (')[0]}».`)
  return true
}

export function probabilitaMissione(S, missioneId) {
  const m = MISSIONI.find((x) => x.id === missioneId)
  if (!m) return 0
  const bonus = Math.round((casataDi(S.casata).bonus.spie ?? 0) * 100)
  return Math.max(15, Math.min(95, m.prob + bonus))
}

export function puoInviare(S, missioneId, bersaglioId) {
  const m = MISSIONI.find((x) => x.id === missioneId)
  if (!m) return false
  if (missioneId !== 'esplora' && !haCovo(S)) return false
  if (!paga(S, m.costo)) return false
  const agente = lavoratoriLiberi(S)[0] ?? S.abitanti.find((a) => a.ruolo === 'lavoratore' && !a.inMissione)
  if (!agente) return false
  if (S.missioniAttive.some((x) => x.missioneId === missioneId && x.bersaglioId === bersaglioId)) return false

  if (missioneId === 'esplora') {
    const nodo = S.nodi.find((n) => n.id === bersaglioId)
    return !!nodo && !nodo.scoperto && zonaEsplorabile(S, bersaglioId)
  }
  return S.rivali.some(r => r.id === bersaglioId && r.viva) && S.nodi.some(n => n.id === bersaglioId && n.scoperto)
}

export function lanciaMissione(S, missioneId, bersaglioId) {
  if (!puoInviare(S, missioneId, bersaglioId)) return false
  const m = MISSIONI.find(x => x.id === missioneId)
  const agente = lavoratoriLiberi(S)[0] ?? S.abitanti.find(a => a.ruolo === 'lavoratore' && !a.inMissione)
  if (agente.lotto !== null) {
    const l = S.lotti[agente.lotto]
    if (l && l.addetti > 0) l.addetti--
    agente.lotto = null
  }
  spendi(S, m.costo)
  agente.inMissione = true
  S.missioniAttive.push({
    id: S.idSeq++,
    missioneId,
    bersaglioId,
    agenteId: agente.id,
    durata: m.durata,
    resto: m.durata,
    prob: probabilitaMissione(S, missioneId),
  })
  S.ev.push({ t: 'missionePartita', id: missioneId })
  registra(S, `Agente inviato: ${m.nome}.`)
  return true
}

function risolviMissione(S, m) {
  const ok = tira(S) * 100 < m.prob
  const agente = S.abitanti.find((a) => a.id === m.agenteId)
  const libera = () => {
    if (agente) {
      agente.inMissione = false
      agente.stato = 'fermo'
    }
  }

  if (m.missioneId === 'esplora') {
    libera()
    const nodo = S.nodi.find((n) => n.id === m.bersaglioId)
    const def = NODI_MAPPA.find((n) => n.id === m.bersaglioId)
    if (nodo && def) {
      nodo.scoperto = true
      if (def.premio && ok) {
        for (const [k, v] of Object.entries(def.premio)) S.risorse[k] += v
        registra(S, `Esplorato ${def.nome}: trovate scorte preziose!`)
      } else {
        registra(S, `Esplorato ${def.nome}.`)
      }
      if (ok) S.stats.missioniRiuscite++
    }
    return
  }

  const rivale = S.rivali.find((r) => r.id === m.bersaglioId && r.viva)
  if (!rivale) {
    libera()
    return
  }

  if (ok) {
    libera()
    S.stats.missioniRiuscite++
    if (m.missioneId === 'spia') {
      rivale.spiatoFino = S.t + 300
      registra(S, `Spia riuscita su ${rivale.nome}: difese rivelate per 5 min.`)
    } else if (m.missioneId === 'ruba') {
      S.risorse.pane += 16
      S.risorse.legno += 14
      S.risorse.oro += 18
      rivale.risorse.oro = Math.max(0, rivale.risorse.oro - 18)
      registra(S, `Scorte rubate da ${rivale.nome}!`)
    } else if (m.missioneId === 'granaio') {
      rivale.granoSabotatoFino = S.t + 120
      registra(S, `Granaio di ${rivale.nome} sabotato (produzione rallentata).`)
    } else if (m.missioneId === 'cancello') {
      rivale.portaAperta = true
      rivale.torreMuta = true
      registra(S, `Colpo maestro: la porta e una torre di ${rivale.nome} sono aperte!`)
    } else if (m.missioneId === 'discordia') {
      rivale.soldati = Math.max(0, rivale.soldati - 2)
      rivale.treguaFino = Math.max(rivale.treguaFino, S.t + 120)
      registra(S, `Discordia riuscita: ${rivale.nome} distratta dai vicini!`)
    }
    S.ev.push({ t: 'missioneOk', id: m.missioneId })
  } else {
    rivale.rancore += 1
    rivale.prossimoAttacco = Math.max(S.t + 25, rivale.prossimoAttacco - 40)
    // Una spia catturata su missioni ad alto rischio è persa (coerenza con la scelta reale).
    if (agente && (m.missioneId === 'cancello' || m.missioneId === 'granaio')) {
      const idx = S.abitanti.findIndex((a) => a.id === agente.id)
      if (idx >= 0) S.abitanti.splice(idx, 1)
      registra(S, `Agente catturato da ${rivale.nome}! Rancore aumentato.`)
    } else {
      libera()
      registra(S, `Missione fallita su ${rivale.nome}: l’agente rientra ferito.`)
    }
    S.ev.push({ t: 'missioneNo', id: m.missioneId })
  }
}

export function conquistaCitta(S) {
  if (S.controlloCitta) return false
  if (!S.nodi.find((n) => n.id === 'citta')?.scoperto) return false
  const costo = { pane: 30, oro: 40 }
  if (!paga(S, costo) || soldatiRiservaCount(S) < 3) return false
  spendi(S, costo)
  S.controlloCitta = true
  S.nodi.find(n => n.id === 'citta').presidio = S.casata
  S.egemonia += 20
  registra(S, 'Hai preso il controllo di Città Vecchia! L’egemonia sale.')
  S.ev.push({ t: 'cittaPresa' })
  return true
}

function soldatiRiservaCount(S) {
  return S.soldati.filter((u) => !u.inSpedizione && u.vita > 0).length
}
