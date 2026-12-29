// Economia viva: viaggi di consegna reali, trasformazioni grano->pane e ferro->armi, fame e anti-blocco.
import { EDIFICI, LOTTI_VILLAGGIO, SAGRATO_POS, casataDi } from './costanti'
import { bonusZona, haFucina, haMercato, registra } from './stato'
import { posLotto, posRiposoOmino } from './strada'

// Quantità consegnata a ogni viaggio completo lotto -> Castello.
const RESA_VIAGGIO = {
  campo: { stock: 'grano', qta: 4.5, direttoPane: 2.2 },
  taglialegna: { ris: 'legno', qta: 4.4 },
  cava: { ris: 'pietra', qta: 3.6 },
  miniera: { stock: 'ferro', qta: 1.6 },
  mercato: { ris: 'oro', qta: 4.2 },
  mulino: { trasforma: 'grano' },
  fucina: { trasforma: 'ferro' },
}

const VEL_OMINO = 1.65

export function paga(S, costo) {
  if (!costo) return true
  for (const [k, v] of Object.entries(costo)) {
    if ((S.risorse[k] ?? 0) < v) return false
  }
  return true
}

export function spendi(S, costo) {
  if (!costo) return
  for (const [k, v] of Object.entries(costo)) {
    S.risorse[k] = Math.max(0, (S.risorse[k] ?? 0) - v)
  }
}

export function racimola(S, tipo) {
  // Via di uscita anti-blocco: sempre disponibile dal Castello (piccola quantità immediata).
  const bonus = tipo === 'pane' ? 4 : tipo === 'legno' ? 4 : tipo === 'pietra' ? 2 : 0
  if (!bonus || S.effetti.racimolaT > S.t) return false
  S.risorse[tipo] += bonus
  S.effetti.racimolaT = S.t + 6
  S.ev.push({ t: 'risorsa', tipo, qta: bonus, x: SAGRATO_POS[0], y: SAGRATO_POS[1] })
  registra(S, `Racimolato +${bonus} ${tipo} a mani nude.`)
  return true
}

export function scambiaMercato(S, da, a, qta = 10) {
  if (da === a || qta <= 0 || !haMercato(S)) return false
  if ((S.risorse[da] ?? 0) < qta) return false
  const c = casataDi(S.casata)
  const perdita = c.bonus.scambio ?? 0.25
  const ricevi = Math.max(1, Math.floor(qta * (1 - perdita) * (a === 'armi' ? 0.2 : da === 'armi' ? 3.5 : 1)))
  S.risorse[da] -= qta
  S.risorse[a] += ricevi
  S.ev.push({ t: 'scambio', da, a, qta, ricevi })
  registra(S, `Mercato: ${qta} ${da} → ${ricevi} ${a}.`)
  return true
}

function muoviVerso(a, tx, ty, vel, dt) {
  const dx = tx - a.x
  const dy = ty - a.y
  const d = Math.hypot(dx, dy)
  if (d <= vel * dt || d < 0.08) {
    a.x = tx
    a.y = ty
    return true
  }
  a.x += (dx / d) * vel * dt
  a.y += (dy / d) * vel * dt
  return false
}

export function passoEconomia(S, dt) {
  const c = casataDi(S.casata)
  const malus = S.effetti.malusLavoroFino > S.t ? 0.78 : 1
  const fame = S.risorse.pane <= 0.1 ? 0.6 : 1
  const ritardoDanno = (l) => (l.spento ? 0 : l.danneggiato ? 0.5 : 1)
  const vel = VEL_OMINO * (c.bonus.velOmini ?? 1) * malus * fame

  // Avanzamento cantieri lotti villaggio.
  for (const l of S.lotti) {
    if (!l.tipo || l.pronto || l.spento) continue
    const def = EDIFICI[l.tipo]
    l.progresso += dt * (l.danneggiato ? 0.5 : 1)
    if (l.progresso >= def.tempo) {
      l.progresso = def.tempo
      l.pronto = true
      l.hp = l.maxHp = def.hp
      S.stats.edificiCostruiti++
      if (l.tipo === 'mura') {
        S.portaRotta = false
        S.portaMax += 45
        S.portaHp = Math.min(S.portaMax, S.portaHp + 45)
        S.castelloMax += 60
        S.castelloHp = Math.min(S.castelloMax, S.castelloHp + 60)
      }
      S.ev.push({ t: 'costruito', lotto: l.id, tipo: l.tipo })
      registra(S, `${def.nome} completato.`)
    }
  }

  // Avanzamento cantieri torri del campo.
  for (const p of S.piazzole) {
    if (!p.tipo || p.pronto) continue
    p.progresso += dt
    if (p.progresso >= 7) {
      p.progresso = 7
      p.pronto = true
      S.ev.push({ t: 'torrePronta', id: p.id, tipo: p.tipo })
      registra(S, `Torre nel campo pronta.`)
    }
  }

  // Trasformazioni automatiche nei lotti attivi (Mulino: grano -> pane, Fucina: ferro -> armi).
  const muliniAttivi = S.lotti.filter((l) => l.tipo === 'mulino' && l.pronto && !l.spento)
  for (const m of muliniAttivi) {
    const resa = bonusZona(LOTTI_VILLAGGIO[m.id], m.tipo) * (m.addetti > 0 ? 1.35 : 0.45) * ritardoDanno(m) * malus
    const usa = Math.min(S.stock.grano, dt * 0.45 * resa)
    if (usa > 0) {
      S.stock.grano -= usa
      S.risorse.pane += usa * 1.55 * (c.bonus.pane ?? 1)
    }
  }
  // Anche senza mulino il forno del castello trasforma lentamente il grano in pane.
  if (S.stock.grano > 0) {
    const base = Math.min(S.stock.grano, dt * 0.25)
    S.stock.grano -= base
    S.risorse.pane += base * 0.95 * (c.bonus.pane ?? 1)
  }

  if (haFucina(S)) {
    for (const f of S.lotti.filter((l) => l.tipo === 'fucina' && l.pronto && !l.spento)) {
      const rate = bonusZona(LOTTI_VILLAGGIO[f.id], f.tipo) * (f.addetti > 0 ? 1.35 : 0.4) * ritardoDanno(f) * malus * (c.bonus.armi ?? 1)
      if (S.stock.ferro >= 1) {
        f.colpoT += dt * 0.14 * rate
        if (f.colpoT >= 1 && S.stock.ferro >= 2) {
          f.colpoT = 0
          S.stock.ferro -= 2
          S.risorse.armi += 1
          S.ev.push({ t: 'armaForgiata', lotto: f.id })
          registra(S, 'La Fucina ha forgiato un’arma.')
        }
      }
    }
  }

  // Rendita minima del castello (anti-blocco) e mercati.
  S.risorse.oro += dt * (0.09 * (c.bonus.oro ?? 1))
  for (const mk of S.lotti.filter((l) => l.tipo === 'mercato' && l.pronto && !l.spento)) {
    S.risorse.oro += dt * (0.075 * (mk.addetti > 0 ? 1.5 : 0.6) * ritardoDanno(mk) * (c.bonus.oro ?? 1))
  }
  // Controllo di Città Vecchia genera egemonia e oro.
  if (S.controlloCitta) {
    S.egemonia += dt * 0.35
    S.risorse.oro += dt * 0.12
  }

  // Movimento e consegne reali dei lavoratori (viaggio vero lotto <-> Castello!).
  for (let i = 0; i < S.abitanti.length; i++) {
    const a = S.abitanti[i]
    if (a.ruolo !== 'lavoratore' || a.inMissione) continue

    if (S.inAllarme) {
      a.rifugiato = true
      muoviVerso(a, SAGRATO_POS[0], SAGRATO_POS[1] + 0.4, vel * 1.4, dt)
      a.stato = 'rifugio'
      continue
    }
    a.rifugiato = false

    if (a.lotto === null) {
      const p = posRiposoOmino(i)
      a.stato = muoviVerso(a, p.x, p.y, vel, dt) ? 'fermo' : 'torna'
      continue
    }

    const lotto = S.lotti[a.lotto]
    if (!lotto || !lotto.tipo || !lotto.pronto || lotto.spento) {
      a.lotto = null
      a.stato = 'fermo'
      continue
    }

    const def = RESA_VIAGGIO[lotto.tipo]
    const lp = posLotto(lotto.id)
    const mult =
      ritardoDanno(lotto) *
      bonusZona(LOTTI_VILLAGGIO[lotto.id], lotto.tipo) *
      malus *
      fame *
      (1 + (lotto.liv - 1) * 0.32)

    if (!def || def.trasforma) {
      // Sta sul lotto a far girare mulino o fucina.
      muoviVerso(a, lp.x, lp.y + 0.35, vel, dt)
      a.stato = 'lavora'
      continue
    }

    if (a.stato === 'consegna') {
      if (muoviVerso(a, SAGRATO_POS[0], SAGRATO_POS[1], vel, dt)) {
        if (def.ris) {
          const bonusCasata = c.bonus[def.ris] ?? 1
          const q = a.qta * bonusCasata
          S.risorse[def.ris] += q
          S.ev.push({ t: 'consegna', ris: def.ris, qta: q, x: SAGRATO_POS[0], y: SAGRATO_POS[1] })
        } else if (def.stock === 'grano') {
          S.stock.grano += a.qta * 0.72
          S.risorse.pane += a.qta * 0.38 * (c.bonus.pane ?? 1)
          S.ev.push({ t: 'consegna', ris: 'pane', qta: a.qta * 0.38, x: SAGRATO_POS[0], y: SAGRATO_POS[1] })
        } else if (def.stock === 'ferro') {
          S.stock.ferro += a.qta * (c.bonus.armi ?? 1)
          S.ev.push({ t: 'consegna', ris: 'ferro', qta: a.qta, x: SAGRATO_POS[0], y: SAGRATO_POS[1] })
        }
        a.qta = 0
        a.porta = null
        a.progresso = 0
        a.stato = 'andata'
      }
    } else if (a.stato === 'raccoglie') {
      a.progresso += dt * mult
      if (a.progresso >= 3.2) {
        a.qta = def.qta * (1 + (lotto.liv - 1) * 0.25)
        a.porta = def.ris ?? def.stock
        a.progresso = 0
        a.stato = 'consegna'
      }
    } else {
      a.stato = 'andata'
      if (muoviVerso(a, lp.x, lp.y + 0.35, vel, dt)) {
        a.stato = 'raccoglie'
        a.progresso = 0
      }
    }
  }

  // Consumo pane: graduale, non uccide mai i lavoratori; se dura troppo si ritira un soldato alla volta.
  const consumo = (S.abitanti.length * 0.032 + S.soldati.filter((u) => u.vita > 0).length * 0.04) * dt
  S.risorse.pane = Math.max(0, S.risorse.pane - consumo)
  if (S.risorse.pane <= 0.05) {
    S.effetti.fameTempo += dt
    if (S.effetti.fameTempo > 35 && S.soldati.some((u) => !u.inSpedizione && u.vita > 0)) {
      S.effetti.fameTempo = 0
      const u = S.soldati.find((x) => !x.inSpedizione && x.vita > 0)
      if (u) {
        u.vita = 0
        if (u.abitanteId) {
          const ab = S.abitanti.find((a) => a.id === u.abitanteId)
          if (ab) {
            ab.ruolo = 'lavoratore'
            ab.lotto = null
            ab.stato = 'fermo'
          }
        }
        registra(S, 'Manca pane: un soldato torna ai campi.')
        S.ev.push({ t: 'diserta' })
      }
    }
  } else {
    S.effetti.fameTempo = Math.max(0, S.effetti.fameTempo - dt * 2)
  }
}
