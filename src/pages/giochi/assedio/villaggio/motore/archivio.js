import { validaStato } from './stato'

export const chiaveVillaggio = (uid) => `assedio_villaggio_v1_${uid || 'ospite'}`

const versioni = new WeakMap()

export function caricaVillaggio(uid) {
  try {
    const raw = localStorage.getItem(chiaveVillaggio(uid))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const S = parsed?.S ?? parsed
    if (!validaStato(S)) return null
    versioni.set(S, raw)
    return S
  } catch {
    return null
  }
}

export function salvaVillaggio(uid, S) {
  if (!validaStato(S)) return false
  try {
    const copia = { ...S, ev: [] }
    const key = chiaveVillaggio(uid)
    if (versioni.has(S) && versioni.get(S) !== localStorage.getItem(key)) return false
    const raw = JSON.stringify({ v: 1, salvatoIl: Date.now(), S: copia })
    localStorage.setItem(key, raw)
    versioni.set(S, raw)
    return true
  } catch {
    return false
  }
}

export function cancellaVillaggio(uid, S) {
  try {
    if (versioni.has(S) && versioni.get(S) !== localStorage.getItem(chiaveVillaggio(uid))) return false
    localStorage.removeItem(chiaveVillaggio(uid))
    return true
  } catch {
    return false
  }
}
