// Combattimento continuo: campo -> porta -> saccheggio villaggio -> riserve -> frecce castello.
import { tira } from '../../motore/caso'
import {
  ANNUNCIO_RAZZIA,
  CASTELLO_POS,
  EDIFICI,
  LOTTI_VILLAGGIO,
  MAX_NEMICI,
  PIAZZOLE_CAMPO,
  PORTA_POS,
  TIPI_UNITA,
  TORRI_CAMPO,
  casataDi,
} from './costanti'
import { registra, soldatiRiserva } from './stato'
import { ANCORAGGI_LOTTI, D_PORTA, lunghezzaStrada, posRiservaSoldato, posizioneSuStrada } from './strada'

export function avviaOndata(S, { da, nome, quanti, forza = 1 }) {
  S.ondataNumero++
  S.inAllarme = true
  S.portaRotta = S.portaHp <= 0
  const n = Math.min(MAX_NEMICI, Math.max(2, Math.round(quanti)))
  for (let i = 0; i < n; i++) {
    const ramo = i % 2 === 0 ? 'a' : 'b'
    const r = tira(S)
    const tipo =
      forza >= 1.6 && i === 0
        ? 'ariete'
        : forza >= 1.2 && r > 0.78
          ? 'cavaliere'
          : forza >= 1.1 && r > 0.5
            ? 'scudato'
            : S.ondataNumero >= 2 && r > 0.45
              ? 'fante'
              : 'brigante'
    S.codaOndata.push({
      tipo,
      ramo,
      forza,
      da,
      quando: S.t + i * 0.9,
    })
  }
  S.ev.push({ t: 'razziaInizio', nome, quanti: n })
  registra(S, `${nome} entra nel campo (${n} uomini)!`)
}

function generaNemico(S, o) {
  const def = TIPI_UNITA[o.tipo] ?? TIPI_UNITA.brigante
  const pos = posizioneSuStrada(o.ramo, 0)
  const vita = Math.round(def.vita * o.forza)
  S.nemici.push({
    id: S.idSeq++,
    tipo: o.tipo,
    ramo: o.ramo,
    da: o.da,
    d: 0,
    x: pos.x,
    y: pos.y,
    vita,
    vitaMax: vita,
    danno: Math.round(def.danno * (0.85 + o.forza * 0.25)),
    arm: def.arm,
    vel: def.vel,
    oro: def.oro,
    assedio: !!def.assedio,
    lentoFino: 0,
    cad: 0.4,
    preso: false,
    lottoBersaglio: null,
    lottiSaltati: [],
    stato: 'marcia', // marcia | porta | saccheggia | castello | lotta
  })
}

function ferisciNemico(S, n, danno, ignoraArm = false) {
  if (n.vita <= 0) return
  const eff = ignoraArm ? danno : Math.max(danno * 0.35, danno - n.arm)
  n.vita -= eff
  if (n.vita <= 0) {
    n.vita = 0
    S.risorse.oro += n.oro
    S.stats.nemiciAbbattuti++
    S.ev.push({ t: 'nemicoMorto', x: n.x, y: n.y, oro: n.oro })
  }
}

export function passoCombattimento(S, dt) {
  const c = casataDi(S.casata)
  const buffDif = S.effetti.buffDifesaFino > S.t ? 1.25 : 1

  // Annuncio e lancio della razzia di strada (briganti) se prevista.
  if (S.prossimaRazzia) {
    const manca = S.prossimaRazzia.quando - S.t
    if (manca <= ANNUNCIO_RAZZIA && !S.prossimaRazzia.annunciata) {
      S.prossimaRazzia.annunciata = true
      S.ev.push({ t: 'allarme', nome: S.prossimaRazzia.nome, tra: Math.ceil(manca) })
      registra(S, `Avviso: ${S.prossimaRazzia.nome} in arrivo fra ${Math.ceil(manca)}s.`)
    }
    if (manca <= 0 && !S.inAllarme) {
      const r = S.prossimaRazzia
      avviaOndata(S, r)
      const base = S.modo === 'breve' ? 95 : 115
      S.prossimaRazzia = {
        da: 'briganti',
        nome: S.ondataNumero >= 2 ? 'Scorrerie del nord' : 'Briganti della strada',
        quando: S.t + base,
        annunciata: false,
        quanti: Math.min(20, 6 + S.ondataNumero * 2),
        forza: 1 + S.ondataNumero * 0.14,
      }
    }
  }

  // Spawn dalla coda.
  while (S.codaOndata.length && S.codaOndata[0].quando <= S.t) {
    generaNemico(S, S.codaOndata.shift())
  }

  // 1) Torri del campo.
  for (let i = 0; i < S.piazzole.length; i++) {
    const t = S.piazzole[i]
    if (!t.tipo || !t.pronto || t.mutaFino > S.t) continue
    const def = TORRI_CAMPO[t.tipo]
    const geo = PIAZZOLE_CAMPO[i]
    t.cad -= dt
    if (t.cad > 0) continue

    const raggio = def.raggio * (1 + (t.liv - 1) * 0.08)
    const bersagli = S.nemici
      .filter((n) => {
        if (n.vita <= 0) return false
        const dist = Math.hypot(n.x - geo.x, n.y - geo.y)
        return dist <= raggio && (!def.minimo || dist >= def.minimo)
      })
      .sort((a, b) => b.d - a.d)
    if (!bersagli.length) continue

    const b = bersagli[0]
    t.cad = def.cadenza * (1 - (t.liv - 1) * 0.08)
    const danno =
      def.danno * (1 + (t.liv - 1) * 0.35) * buffDif * (t.tipo === 'arcieri' ? (c.bonus.dannoArco ?? 1) : 1)

    if (t.tipo === 'brina') {
      for (const n of bersagli) {
        if (Math.hypot(n.x - geo.x, n.y - geo.y) <= raggio) {
          n.lentoFino = S.t + 2.6
          ferisciNemico(S, n, danno, true)
        }
      }
      S.ev.push({ t: 'brina', x: geo.x, y: geo.y, r: raggio })
    } else {
      S.colpi.push({
        id: S.idSeq++,
        tipo: t.tipo,
        x0: geo.x,
        y0: geo.y,
        x: geo.x,
        y: geo.y,
        tx: b.x,
        ty: b.y,
        targetId: b.id,
        danno,
        area: def.area ?? 0,
        ignoraArm: !!def.ignoraArm,
        t: 0,
        dur: t.tipo === 'trabucco' ? 0.55 : t.tipo === 'specchio' ? 0.14 : 0.24,
      })
      S.ev.push({ t: 'tiro', tipo: t.tipo, x: geo.x, y: geo.y })
    }
  }

  // 2) Il Castello spara frecce (più forti con abitanti rifugiati dentro!).
  const rifugiati = S.abitanti.filter((a) => a.ruolo === 'lavoratore' && !a.inMissione && a.rifugiato).length
  S.castelloCad -= dt
  if (S.castelloCad <= 0) {
    const target = S.nemici
      .filter((n) => n.vita > 0 && Math.hypot(n.x - CASTELLO_POS[0], n.y - CASTELLO_POS[1]) <= 6.2)
      .sort((a, b) => b.d - a.d)[0]
    if (target) {
      S.castelloCad = Math.max(0.45, 0.95 - rifugiati * 0.06)
      const danno = (15 + rifugiati * 3) * buffDif * (c.bonus.dannoArco ?? 1)
      S.colpi.push({
        id: S.idSeq++,
        tipo: 'arcieri',
        x0: CASTELLO_POS[0],
        y0: CASTELLO_POS[1] - 0.5,
        x: CASTELLO_POS[0],
        y: CASTELLO_POS[1] - 0.5,
        tx: target.x,
        ty: target.y,
        targetId: target.id,
        danno,
        area: 0,
        ignoraArm: false,
        t: 0,
        dur: 0.28,
      })
      S.ev.push({ t: 'tiroCastello' })
    }
  }

  // 3) Aggiornamento proiettili.
  for (let i = S.colpi.length - 1; i >= 0; i--) {
    const col = S.colpi[i]
    col.t += dt
    const k = Math.min(1, col.t / col.dur)
    col.x = col.x0 + (col.tx - col.x0) * k
    col.y = col.y0 + (col.ty - col.y0) * k
    if (k >= 1) {
      if (col.area > 0) {
        for (const n of S.nemici) {
          if (n.vita > 0 && Math.hypot(n.x - col.tx, n.y - col.ty) <= col.area) {
            ferisciNemico(S, n, col.danno, col.ignoraArm)
          }
        }
        S.ev.push({ t: 'impatto', x: col.tx, y: col.ty, area: col.area })
      } else {
        const tg = S.nemici.find((n) => n.id === col.targetId && n.vita > 0)
        if (tg) ferisciNemico(S, tg, col.danno, col.ignoraArm)
      }
      S.colpi.splice(i, 1)
    }
  }

  // Reset aggancio mischia.
  for (const n of S.nemici) n.preso = false

  // 4) Soldati di riserva in difesa della piazza e del viale.
  const riserve = soldatiRiserva(S)
  for (let i = 0; i < riserve.length; i++) {
    const u = riserve[i]
    const home = posRiservaSoldato(i)
    const vicino = S.nemici
      .filter((n) => n.vita > 0 && n.d >= D_PORTA[n.ramo] - 0.5)
      .sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0]
    if (vicino && Math.hypot(vicino.x - home.x, vicino.y - home.y) < 8.5) {
      const dx = vicino.x - u.x
      const dy = vicino.y - u.y
      const dist = Math.hypot(dx, dy)
      if (dist > 0.58) {
        const v = 2.0 * (c.bonus.velSoldati ?? 1)
        u.x += (dx / dist) * v * dt
        u.y += (dy / dist) * v * dt
      } else {
        vicino.preso = true
        u.cad -= dt
        if (u.cad <= 0) {
          u.cad = 0.78
          ferisciNemico(S, vicino, u.danno * buffDif)
          S.ev.push({ t: 'spada', x: vicino.x, y: vicino.y })
        }
        vicino.cad -= dt
        if (vicino.cad <= 0) {
          vicino.cad = 1.05
          u.vita -= Math.max(2, vicino.danno * 0.75)
          if (u.vita <= 0) {
            u.vita = 0
            S.stats.soldatiPersi++
            if (u.abitanteId) {
              const idxAb = S.abitanti.findIndex((a) => a.id === u.abitanteId)
              if (idxAb >= 0) S.abitanti.splice(idxAb, 1)
            }
            registra(S, 'Un soldato di riserva è caduto difendendo il borgo.')
          }
        }
      }
    } else {
      const dx = home.x - u.x
      const dy = home.y - u.y
      const dist = Math.hypot(dx, dy)
      if (dist > 0.1) {
        u.x += (dx / dist) * 1.6 * dt
        u.y += (dy / dist) * 1.6 * dt
      }
      if (!S.inAllarme) u.vita = Math.min(u.vitaMax, u.vita + dt * 4)
    }
  }

  // 5) Marcia continua dei nemici: campo -> porta -> saccheggio villaggio -> castello.
  for (const n of S.nemici) {
    if (n.vita <= 0) continue
    if (n.preso) {
      n.stato = 'lotta'
      continue
    }

    const dPorta = D_PORTA[n.ramo]
    const lung = lunghezzaStrada(n.ramo)
    const vel = n.vel * (n.lentoFino > S.t ? 0.52 : 1)

    // Fermo alla Porta finché regge.
    if (S.portaHp > 0 && n.d >= dPorta - 0.35 && n.d < dPorta + 0.4) {
      n.stato = 'porta'
      n.cad -= dt
      if (n.cad <= 0) {
        n.cad = 1.0
        const dm = n.danno * (n.assedio ? 2.4 : 1)
        S.portaHp = Math.max(0, S.portaHp - dm)
        S.ev.push({ t: 'colpoPorta', x: PORTA_POS[0], y: PORTA_POS[1] })
        if (S.portaHp <= 0 && !S.portaRotta) {
          S.portaRotta = true
          S.stats.porteCadute++
          S.ev.push({ t: 'portaCaduta', x: PORTA_POS[0], y: PORTA_POS[1] })
          registra(S, 'La Porta del campo è caduta! I nemici entrano nel villaggio!')
        }
      }
      continue
    }

    // Se nel villaggio e davanti a un lotto esposto ancora vivo, si ferma a danneggiarlo.
    if (n.d > dPorta + 0.5 && n.d < lung - 1.2) {
      const lottoHit = LOTTI_VILLAGGIO.find((ld) => {
        if (!ld.esposto || n.lottiSaltati.includes(ld.id)) return false
        const l = S.lotti[ld.id]
        if (!l || !l.tipo || l.spento) return false
        const ad = ANCORAGGI_LOTTI[ld.id].da[n.ramo]
        return Math.abs(n.d - ad) < 0.45
      })
      if (lottoHit) {
        const l = S.lotti[lottoHit.id]
        n.stato = 'saccheggia'
        n.lottoBersaglio = lottoHit.id
        n.cad -= dt
        if (n.cad <= 0) {
          n.cad = 0.95
          l.hp = Math.max(0, l.hp - n.danno * (n.assedio ? 1.8 : 1.1))
          if (l.hp < (l.maxHp || EDIFICI[l.tipo].hp) * 0.6) l.danneggiato = true
          S.ev.push({ t: 'saccheggio', lotto: l.id, x: lottoHit.x, y: lottoHit.y })
          if (l.hp <= 0) {
            l.spento = true
            l.danneggiato = true
            l.addetti = 0
            for (const ab of S.abitanti) if (ab.lotto === l.id) ab.lotto = null
            // Ruba una piccola quota dal magazzino senza mai azzerare tutto.
            S.risorse.pane = Math.min(S.risorse.pane, Math.max(4, S.risorse.pane - 6))
            S.risorse.oro = Math.max(0, S.risorse.oro - 5)
            n.lottiSaltati.push(lottoHit.id)
            registra(S, `${EDIFICI[l.tipo].nome} saccheggiato!`)
          }
        }
        continue
      }
    }

    // Arrivato al Castello: si perde SOLO se castelloHp arriva a 0!
    if (n.d >= lung - 1.1) {
      n.stato = 'castello'
      n.cad -= dt
      if (n.cad <= 0) {
        n.cad = 1.05
        const dm = n.danno * (n.assedio ? 2.5 : 1)
        S.castelloHp = Math.max(0, S.castelloHp - dm)
        S.ev.push({ t: 'colpoCastello', x: CASTELLO_POS[0], y: CASTELLO_POS[1] })
        if (S.castelloHp <= 0 && !S.fine) {
          S.fine = {
            vinta: false,
            motivo: 'Il tuo Castello è caduto',
            t: S.t,
          }
          S.ev.push({ t: 'sconfitta' })
          registra(S, 'Il Castello è caduto. Partita terminata.')
          return
        }
      }
      continue
    }

    // Marcia lungo la curva continua `d`.
    n.stato = 'marcia'
    n.d = Math.min(lung - 1.05, n.d + vel * dt)
    const p = posizioneSuStrada(n.ramo, n.d)
    n.x = p.x
    n.y = p.y
  }

  // Rimuovi caduti.
  if (S.nemici.some((n) => n.vita <= 0)) S.nemici = S.nemici.filter((n) => n.vita > 0)
  if (S.soldati.some((u) => !u.inSpedizione && u.vita <= 0)) {
    S.soldati = S.soldati.filter((u) => u.inSpedizione || u.vita > 0)
  }

  // Fine allarme se il campo è pulito.
  if (S.inAllarme && !S.codaOndata.length && !S.nemici.length) {
    S.inAllarme = false
    S.ultimaOndataT = S.t
    S.stats.razzieRespinte++
    S.egemonia += 4
    S.ev.push({ t: 'razziaRespinta' })
    registra(
      S,
      S.portaRotta
        ? 'Razzia respinta tra le case! Ripara la Porta e i lotti colpiti.'
        : 'Razzia respinta sulle mura del campo!',
    )
  }
}
