// Rivali IA vivi: crescono con le stesse tabelle di costo, decidono a punteggio e annunciano gli attacchi.
import { tira } from '../../motore/caso'
import { avviaOndata } from './combattimento'
import { paga, spendi } from './economia'
import { costoTorre } from './edifici'
import { casataDi, OMINO_COSTO_PANE, SOLDATO_COSTO } from './costanti'
import { registra } from './stato'

const TICK_IA = 2.5

const nomeScoperto = (S, r) => (S.nodi?.find((n) => n.id === r.id)?.scoperto ? r.nome : null)

export function forzaRivale(r) {
  return Math.round(r.soldati * 1.4 + r.torri.length * 2.2 + r.portaHp / 45 + (r.forzaBase ?? 3))
}

export function passoRivali(S, dt) {
  if (S.fine) return
  S._iaAcc = (S._iaAcc ?? 0) + dt
  if (S._iaAcc < TICK_IA) return
  S._iaAcc -= TICK_IA

  const vivi = S.rivali.filter((r) => r.viva)
  if (!vivi.length) {
    S.fine = {
      vinta: true,
      motivo: 'Hai conquistato tutti i castelli rivali!',
      t: S.t,
    }
    return
  }

  for (const r of vivi) {
    const c = casataDi(r.id)
    const sab = r.granoSabotatoFino > S.t ? 0.45 : 1
    // Crescita onesta basata sui suoi abitanti reali.
    r.risorse.pane += r.abitanti * 0.42 * sab * (c.bonus.pane ?? 1)
    r.risorse.legno += r.abitanti * 0.34 * (c.bonus.legno ?? 1)
    r.risorse.pietra += r.abitanti * 0.2 * (c.bonus.pietra ?? 1)
    r.risorse.oro += (0.28 + r.abitanti * 0.08) * (c.bonus.oro ?? 1)
    if (r.risorse.pietra >= 16) r.risorse.armi += 0.22 * (c.bonus.armi ?? 1)

    // Le mura si rialzano: come il giocatore con riparaDifese, il rivale rimette in piedi
    // Porta e Castello col tempo, pagandoli in pietra.
    const portaMax = r.portaMax ?? 130
    const castelloMax = r.castelloMax ?? 220
    if (r.portaHp < portaMax) {
      const cura = Math.min(3, portaMax - r.portaHp)
      r.portaHp += cura
      r.risorse.pietra = Math.max(0, r.risorse.pietra - cura * 0.4)
      r.ultimeAzioni = 'Ripara la Porta'
    }
    if (r.castelloHp < castelloMax) r.castelloHp = Math.min(castelloMax, r.castelloHp + 3)

    // Decisione a punteggio con il carattere della casata.
    const vuoleTorre = r.carattere === 'fortezza' ? 0.65 : 0.35
    const vuoleSoldati = r.carattere === 'aggressivo' ? 0.72 : r.carattere === 'mercante' ? 0.42 : 0.52

    const tipo = ['arcieri', 'trabucco', 'brina', 'specchio'][r.torri.length]
    const costo = tipo && costoTorre({ casata: r.id }, tipo)
    if (r.abitanti < 12 && r.risorse.pane >= OMINO_COSTO_PANE && tira(S) < 0.38) {
      r.risorse.pane -= OMINO_COSTO_PANE
      r.abitanti++
      r.ultimeAzioni = 'Nuovi abitanti'
    } else if (costo && paga(r, costo) && tira(S) < vuoleTorre) {
      spendi(r, costo)
      r.torri.push({ id: `t${r.torri.length}`, tipo, liv: 1 })
      r.ultimeAzioni = 'Torre rinforzata'
    } else if (r.soldati < 16 && r.abitanti > 2 && paga(r, SOLDATO_COSTO) && tira(S) < vuoleSoldati) {
      spendi(r, SOLDATO_COSTO)
      r.abitanti--
      r.soldati++
      r.ultimeAzioni = 'Arruola truppe'
    } else if (r.risorse.oro >= 45 && r.carattere === 'mercante' && r.soldati < 14) {
      r.risorse.oro -= 30
      r.soldati++
      r.ultimeAzioni = 'Mercenari'
    }

    // Attrito casuale fra rivali lontani (semplificato con formula forza).
    if (vivi.length > 1 && tira(S) < 0.04) {
      const altro = vivi.find((x) => x.id !== r.id)
      if (altro) {
        const fA = forzaRivale(r)
        const fB = forzaRivale(altro)
        if (fA > fB + 2) {
          altro.soldati = Math.max(0, altro.soldati - 1)
          r.risorse.oro += 8
        }
      }
    }

    // Attacco annunciato contro il giocatore (mai due insieme nei primi minuti).
    if (!S.inAllarme && r.soldati >= 2 && S.t > r.treguaFino && S.t >= r.prossimoAttacco && S.t >= 160) {
      const f = Math.min(r.soldati, 18, Math.max(2, Math.floor(r.soldati * (0.55 + r.rancore * 0.08))))
      r.soldati -= f
      r.prossimoAttacco = S.t + Math.max(115, 195 - r.rancore * 16)
      avviaOndata(S, {
        da: r.id,
        nome: nomeScoperto(S, r) ? `Incursione di ${r.nome}` : 'Incursione nemica',
        quanti: f,
        forza: 1 + r.rancore * 0.1 + Math.min(0.8, S.t / 1200),
      })
      r.ultimeAzioni = 'Ha inviato un’incursione'
      break
    }
  }

  // Avviso visibile quando un rivale raduna truppe vicino alla scadenza.
  for (const r of vivi) {
    const manca = r.prossimoAttacco - S.t
    if (manca > 0 && manca <= 45 && !r.avvisato && S.t >= 115 && S.t > r.treguaFino) {
      r.avvisato = true
      registra(S, `${nomeScoperto(S, r) ?? 'Una casata vicina'} raduna uomini verso il tuo campo (~${Math.ceil(manca)}s).`)
      S.ev.push({ t: 'avvisoRivale', casata: r.id })
    }
    if (manca > 60) r.avvisato = false
  }
}
