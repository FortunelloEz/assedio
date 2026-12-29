// Attacco tattico a parti scambiate contro una casata rivale (il tuo villaggio resta congelato).
import { casataDi, CASTELLO_POS, PIAZZOLE_CAMPO } from './costanti'
import { registra, soldatiRiserva } from './stato'
import { D_PORTA, lunghezzaStrada, posizioneSuStrada } from './strada'

export function preparaAttacco(S, rivaleId, quante = null) {
  if (S.attacco || S.fine || S.eventoAttivo || S.inAllarme) return false
  if (!S.nodi.find((n) => n.id === rivaleId)?.scoperto) return false
  const rivale = S.rivali.find((r) => r.id === rivaleId && r.viva)
  if (!rivale) return false
  const disp = soldatiRiserva(S)
  if (!disp.length) return false

  const n = Math.max(1, Math.min(disp.length, quante ?? disp.length))
  const scelti = disp.slice(0, n)
  for (const u of scelti) u.inSpedizione = true

  const torri = rivale.torri.map((t, i) => ({
    ...PIAZZOLE_CAMPO.find(p => p.id === t.id),
    id: t.id,
    tipo: t.tipo,
    liv: t.liv,
    cad: 0.4,
    mutaFino: rivale.torreMuta && i === 0 ? 999 : 0,
  }))

  const c = casataDi(S.casata)
  S.attacco = {
    rivaleId: rivale.id,
    nome: rivale.nome,
    t: 0,
    esito: null, // null | 'vinta' | 'razzia' | 'persa' | 'ritiro'
    soldatiIds: scelti.map((u) => u.id),
    riserve: scelti.map((u) => ({
      id: u.id,
      tipo: u.tipo,
      vita: u.vita,
      vitaMax: u.vitaMax,
      danno: Math.round(u.danno * (c.bonus.assedio ?? 1)),
    })),
    inCampo: [],
    colpi: [],
    torri,
    portaHp: rivale.portaAperta ? 0 : rivale.portaHp,
    portaMax: rivale.portaHp,
    castelloHp: rivale.castelloHp,
    castelloMax: rivale.castelloMax,
    scudiUsi: 1,
    caricaUsi: 1,
    fuocoUsi: 1,
    caricaFino: 0,
    scudiFino: 0,
    presidio: rivale.soldati,
    persi: 0,
    distrutte: 0,
  }
  if (rivale.portaAperta) {
    S.attacco.portaHp = 0
    rivale.portaAperta = false
  }
  rivale.torreMuta = false
  registra(S, `Assalto avviato contro ${rivale.nome} (${scelti.length} uomini).`)
  S.ev.push({ t: 'attaccoInizio', rivale: rivale.id })
  return true
}

export function comandoAttacco(S, cmd, arg) {
  const A = S.attacco
  if (!A || A.esito) return false

  if (cmd === 'a' || cmd === 'b') {
    if (!A.riserve.length) return false
    const gruppo = A.riserve.splice(0, Math.min(3, A.riserve.length))
    const p0 = posizioneSuStrada(cmd, 0)
    for (let i = 0; i < gruppo.length; i++) {
      const u = gruppo[i]
      A.inCampo.push({
        ...u,
        ramo: cmd,
        d: -i * 0.55,
        x: p0.x,
        y: p0.y,
        vel: u.tipo === 'cavaliere' ? 2.15 : u.tipo === 'ariete' ? 1.0 : 1.48,
        cad: 0.4,
      })
    }
    S.ev.push({ t: 'invioGruppo', ramo: cmd, n: gruppo.length })
    return true
  }

  if (cmd === 'scudi' && A.scudiUsi > 0 && A.inCampo.length) {
    A.scudiUsi--
    A.scudiFino = A.t + 5
    for (const u of A.inCampo) u.vita = Math.min(u.vitaMax + 45, u.vita + 45)
    S.ev.push({ t: 'attaccoScudi' })
    return true
  }

  if (cmd === 'carica' && A.caricaUsi > 0 && A.inCampo.length) {
    A.caricaUsi--
    A.caricaFino = A.t + 5
    S.ev.push({ t: 'attaccoCarica' })
    return true
  }

  if (cmd === 'fuoco' && A.fuocoUsi > 0) {
    const t = A.torri.find((x) => x.id === arg && x.mutaFino <= A.t) ?? A.torri.find((x) => x.mutaFino <= A.t)
    if (t) {
      A.fuocoUsi--
      t.mutaFino = A.t + 14
      A.portaHp = Math.max(0, A.portaHp - 35)
      S.ev.push({ t: 'attaccoFuoco', torre: t.id })
      return true
    }
  }

  if (cmd === 'ritiro') {
    // Razzia se ha già abbattuto la porta, altrimenti ritiro ordinato.
    A.esito = A.portaHp <= 0 ? 'razzia' : 'ritiro'
    return true
  }
  return false
}

export function passoAttacco(S, dt) {
  const A = S.attacco
  if (!A || A.esito) return
  A.t += dt
  const velMult = (A.caricaFino > A.t ? 1.75 : 1) * (casataDi(S.casata).bonus.velSped ?? 1)
  const scudoMult = A.scudiFino > A.t ? 0.45 : 1

  // Torri del rivale sparano sui tuoi soldati.
  for (const t of A.torri) {
    if (t.mutaFino > A.t) continue
    t.cad -= dt
    if (t.cad > 0) continue
    const tg = A.inCampo.find((u) => u.vita > 0 && Math.hypot(u.x - t.x, u.y - t.y) <= 3.6)
    if (!tg) continue
    t.cad = t.tipo === 'trabucco' ? 2.1 : 0.85
    const dm = (t.tipo === 'trabucco' ? 20 : 10) * (1 + (t.liv - 1) * 0.25) * scudoMult
    tg.vita -= dm
    A.colpi.push({ x0: t.x, y0: t.y, x: tg.x, y: tg.y, t: 0, dur: 0.25, tipo: t.tipo })
    if (tg.vita <= 0) {
      tg.vita = 0
      A.persi++
    }
  }

  // Le frecce della guarnigione impediscono a un solo superstite di espugnare ogni sede.
  A.cadCastello = (A.cadCastello ?? 0) - dt
  if (A.cadCastello <= 0) {
    const [x0, y0] = CASTELLO_POS
    const u = A.inCampo.find(u => u.vita > 0 && Math.hypot(u.x - x0, u.y - y0) <= 5)
    if (u) {
      A.cadCastello = 1.15
      u.vita -= (7 + Math.min(7, (A.presidio ?? 3) * 0.5)) * scudoMult
      A.colpi.push({ x0, y0, x: u.x, y: u.y, t: 0, dur: 0.28, tipo: 'arcieri' })
      if (u.vita <= 0) A.persi++
    }
  }

  // Avanza i soldati d'assalto verso porta e castello.
  for (const u of A.inCampo) {
    if (u.vita <= 0) continue
    const dp = D_PORTA[u.ramo]
    const lung = lunghezzaStrada(u.ramo)

    if (A.portaHp > 0 && u.d >= dp - 0.45) {
      u.cad -= dt
      if (u.cad <= 0) {
        u.cad = 0.8
        A.portaHp = Math.max(0, A.portaHp - u.danno * (u.tipo === 'ariete' ? 2.6 : 1))
        if (A.portaHp <= 0) A.distrutte++
      }
      continue
    }
    if (u.d >= lung - 1.1) {
      u.cad -= dt
      if (u.cad <= 0) {
        u.cad = 0.85
        A.castelloHp = Math.max(0, A.castelloHp - u.danno * (u.tipo === 'ariete' ? 2.8 : 1.15))
        if (A.castelloHp <= 0) {
          A.inCampo = A.inCampo.filter(u => u.vita > 0)
          A.esito = 'vinta'
          return
        }
      }
      continue
    }
    u.d = Math.min(lung - 1.05, u.d + u.vel * velMult * dt)
    const p = posizioneSuStrada(u.ramo, Math.max(0, u.d))
    u.x = p.x
    u.y = p.y
  }

  A.inCampo = A.inCampo.filter((u) => u.vita > 0)
  for (let i = A.colpi.length - 1; i >= 0; i--) {
    A.colpi[i].t += dt
    if (A.colpi[i].t >= A.colpi[i].dur) A.colpi.splice(i, 1)
  }

  if (!A.riserve.length && !A.inCampo.length && !A.esito) {
    A.esito = A.portaHp <= 0 ? 'razzia' : 'persa'
  }
}

export function chiudiAttacco(S) {
  const A = S.attacco
  if (!A?.esito) return false
  const rivale = S.rivali.find((r) => r.id === A.rivaleId)
  const viviIds = new Set([...A.riserve, ...A.inCampo].filter((u) => u.vita > 0).map((u) => u.id))
  const c = casataDi(S.casata)
  const multBottino = c.bonus.bottino ?? 1

  // Aggiorna la riserva reale: chi è caduto libera lo slot abitante; chi sopravvive torna al castello.
  for (let i = S.soldati.length - 1; i >= 0; i--) {
    const u = S.soldati[i]
    if (!u.inSpedizione) continue
    if (viviIds.has(u.id)) {
      u.inSpedizione = false
      const superstite = A.inCampo.find(x => x.id === u.id)
      if (superstite) u.vita = Math.min(u.vitaMax, superstite.vita)
    } else {
      S.stats.soldatiPersi++
      if (u.abitanteId) {
        const abIdx = S.abitanti.findIndex((a) => a.id === u.abitanteId)
        if (abIdx >= 0) S.abitanti.splice(abIdx, 1)
      }
      S.soldati.splice(i, 1)
    }
  }

  if (rivale) {
    if (A.esito === 'vinta') {
      rivale.viva = false
      rivale.castelloHp = 0
      const nodo = S.nodi.find((n) => n.id === rivale.id)
      if (nodo) nodo.presidio = S.casata
      S.stats.attacchiVinti++
      S.egemonia += 35
      S.risorse.pane += Math.round(35 * multBottino)
      S.risorse.legno += Math.round(30 * multBottino)
      S.risorse.pietra += Math.round(25 * multBottino)
      S.risorse.oro += Math.round(55 * multBottino)
      registra(S, `Vittoria! La sede di ${rivale.nome} è caduta!`)
    } else if (A.esito === 'razzia') {
      const bot = Math.round(24 * multBottino)
      S.risorse.pane += bot
      S.risorse.legno += Math.round(18 * multBottino)
      S.risorse.oro += Math.round(26 * multBottino)
      rivale.portaHp = Math.max(50, Math.round(rivale.portaHp * 0.65))
      rivale.rancore += 1
      S.egemonia += 12
      registra(S, `Razzia riuscita su ${rivale.nome}: torni col bottino!`)
    } else {
      rivale.rancore += 1
      rivale.prossimoAttacco = Math.max(S.t + 45, rivale.prossimoAttacco - 35)
      registra(S, A.esito === 'ritiro' ? `Ritirata da ${rivale.nome}.` : `Assalto respinto da ${rivale.nome}.`)
    }
  }

  S.attacco = null
  S.pausaAuto = false
  if (!S.rivali.some((r) => r.viva)) {
    S.fine = {
      vinta: true,
      motivo: 'Hai conquistato tutti i castelli rivali!',
      t: S.t,
    }
  }
  return true
}
