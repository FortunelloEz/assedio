// Gusti di questo dispositivo: volume, vibrazione, velocità. Non sono dati dell'account.
const CHIAVE = 'assedio_opzioni'
export const BASE = { suoni: true, musica: true, vibra: true, fermo: false, vel: 1 }
export function leggiOpzioni() { try { return { ...BASE, ...JSON.parse(localStorage.getItem(CHIAVE) || '{}') } } catch { return { ...BASE } } }
export function scriviOpzioni(o) { try { localStorage.setItem(CHIAVE, JSON.stringify(o)) } catch { /* si gioca lo stesso */ } }
export const ridotto = o => o.fermo || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export const vibra = (o, ms) => { if (o.vibra) navigator.vibrate?.(ms) }
