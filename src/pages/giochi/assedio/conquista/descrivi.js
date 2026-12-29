import { CASE, stagione } from './regno'

export const descrivi = (p) => (p.annullata ? 'Annullata · ' : '') + CASE[p.io].nome + ' · ' + stagione(p.turno) + ' ' + p.turno + ' · ' + p.diario[0]
