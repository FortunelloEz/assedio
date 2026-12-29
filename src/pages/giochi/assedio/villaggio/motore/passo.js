// Passo fisso puro (1/30 s) per Assedio · Villaggio vivo.
import { passoAttacco } from './attacco'
import { passoCombattimento } from './combattimento'
import { DT, EGEMONIA_VITTORIA } from './costanti'
import { passoEconomia } from './economia'
import { passoEventi } from './eventi'
import { passoRivali } from './rivali'
import { registra } from './stato'

export function passo(S, dt = DT) {
  if (!S || S.fine) return S

  // Durante un attacco a un rivale il villaggio resta congelato: avanza solo la battaglia.
  if (S.attacco) {
    passoAttacco(S, dt)
    return S
  }

  if (S.pausa || S.pausaAuto) return S

  const mult = S.vel === 2 ? 2 : 1
  const sub = mult
  const h = dt
  for (let i = 0; i < sub; i++) {
    if (S.fine || S.pausaAuto) break
    S.t += h
    passoEconomia(S, h)
    passoCombattimento(S, h)
    if (S.fine) break
    passoEventi(S, h)
    passoRivali(S, h)

    const target = EGEMONIA_VITTORIA[S.modo] ?? EGEMONIA_VITTORIA.normale
    if (S.egemonia >= target && !S.fine) {
      S.fine = {
        vinta: true,
        motivo: 'Hai raggiunto la Corona d’egemonia!',
        t: S.t,
      }
      S.ev.push({ t: 'vittoria' })
      registra(S, 'Vittoria! Il regno riconosce il tuo vessillo.')
      break
    }
  }
  return S
}
