import { describe, expect, it } from 'vitest'
import { stradeDi, vicino } from '../motore/strade'
import { leggi, ondataNotte } from '../motore/ondate'
import { nuova } from '../motore/stato'
import { gioca, dado, pianoCaso, pianoMisto, pianoSensato, pianoSolo } from '../prove/difensori'
import { SOLUZIONI } from '../prove/soluzioni'
import { quota, soloUna } from '../prove/tara.mjs'
import { areaDi } from './mappe/area'
import { CARTE, DONI } from './consiglio'
import { GIURAMENTI } from './giuramenti'
import { IMPREVISTI } from './imprevisti'
import { CAMPAGNA, MAPPA, NOTTI } from './mappe'
import { NEMICI } from './nemici'

describe.each([...CAMPAGNA, ...NOTTI].map(M => [M.id, M]))('mappa %s', (_, M) => {
  const S = stradeDi(M), A = areaDi(M), vie = Object.keys(M.strade)
  it('le strade arrivano tutte al castello', () => {
    for (const k of vie) expect(Math.hypot(S[k].px.at(-1) - 4.5, S[k].py.at(-1) - 12.1), k).toBeLessThan(0.4)
  })
  it('le piazzole stanno fuori strada, lontane fra loro e a portata di dito', () => {
    expect(M.piazzole.length).toBeGreaterThanOrEqual(25)
    M.piazzole.forEach(([x, y], i) => {
      expect(Math.min(...vie.map(k => vicino(S[k], x, y).lontano)), `piazzola ${i}`).toBeGreaterThan(0.85)
      expect(x).toBeGreaterThan(A.x0 + 0.45); expect(x).toBeLessThan(A.x1 - 0.45); expect(y).toBeGreaterThan(A.y0 + 0.45); expect(y).toBeLessThan(12.4)
      // Di profondità la mappa è schiacciata: a 320 pixel due piazzole devono restare a circa trenta pixel.
      M.piazzole.slice(i + 1).forEach(([a, b], j) => expect(Math.hypot(a - x, (b - y) * 0.8), `piazzole ${i} e ${i + j + 1}`).toBeGreaterThan(0.99))
    })
  })
  it('ondate, imprevisti e leve esistono davvero', () => {
    for (const o of M.ondate) for (const g of leggi(o)) expect(vie).toContain(g.strada)
    for (const i of M.imprevisti ?? []) expect(IMPREVISTI[i]).toBeTruthy()
    for (const l of M.leve ?? []) if (!['balista'].includes(l.tipo)) expect(Math.min(...vie.map(k => vicino(S[k], ...l.punto).lontano))).toBeLessThan(0.6)
  })
})
it.each(CAMPAGNA.filter(M => M.cambia).map(M => [M.id, M]))('%s: prima del cambio nessuno usa la strada nuova, dopo nessuno quella chiusa', (_, M) => {
  const { ondata, apre, chiude } = M.cambia, usate = M.ondate.map(o => leggi(o).map(g => g.strada))
  expect(ondata).toBeGreaterThan(2)
  usate.forEach((u, i) => { if (i + 1 < ondata) expect(u, `ondata ${i + 1}`).not.toContain(apre); else if (chiude) expect(u, `ondata ${i + 1}`).not.toContain(chiude) })
  expect(usate.slice(ondata - 1).flat()).toContain(apre)
})
// Giocano battaglie intere: su un PC carico ci vuole più dei cinque secondi di serie.
describe('si vince con una strategia', { timeout: 60000 }, () => {
  it.each(CAMPAGNA.map(M => [M.id]))('%s ha una difesa che regge', id => {
    const g = gioca(id, SOLUZIONI[id].piano)
    expect(g.vinta).toBe(true)
    expect(g.stelle).toBe(3)
  })
  it.each(CAMPAGNA.map(M => [M.id]))('%s si vince anche di ferro', id => {
    expect(gioca(id, SOLUZIONI[id].ferro, { modo: 'ferro', seme: 7 }).stelle).toBe(3)
  })
  it.each([['bivio'], ['rada'], ['lago'], ['porta']])('%s non si vince a caso', id => {
    const r = dado(21)
    let v = 0
    for (let i = 0; i < 10; i++) if (gioca(id, pianoCaso(id, r), { sveglio: false, seme: i }).vinta) v++
    expect(v).toBeLessThanOrEqual(5)
  })
  it.each([['arcieri', 'b'], ['fanti', 'a'], ['scudati', 'a'], ['tiratori', 'a'], ['mangano', 'a'], ['specchio', 'b']])('l’ultima porta non cade con soli %s', (tipo, ramo) => {
    expect(gioca('porta', pianoSolo('porta', tipo, ramo, dado(2)), { sveglio: false }).vinta).toBe(false)
  })
  it.each([['moli', 'mangano', 'b'], ['passo', 'fanti', 'b'], ['fuochi', 'brina', 'a'], ['bivio', 'arcieri', 'a']])('%s non si tiene con soli %s', (id, tipo, ramo) => {
    expect(soloUna(id, tipo, ramo, 4)).toBeLessThanOrEqual(1)
  })
  it.each([['moli'], ['rada'], ['porta'], ['corona']])('%s in Racconto si vince quasi sempre', id => {
    expect(quota(id, { modo: 'storia', partite: 12 }).vince).toBeGreaterThanOrEqual(0.75)
  })
  it('una battaglia dura fra tre e otto minuti a velocità normale, nei feudi fino a dieci', () => {
    for (const M of CAMPAGNA) { const { t } = gioca(M.id, SOLUZIONI[M.id].piano); expect(t, M.id).toBeGreaterThan(170); expect(t, M.id).toBeLessThan(M.capitolo === 4 ? 620 : 480) }
  })
  // Un cerusico tenuto fermo dagli scudi si curava per sempre, e la battaglia non finiva più.
  it.each([['guado'], ['cinghiale'], ['passo'], ['lago'], ['porta'], ['boscaglia'], ['lazzaretto'], ['corona']])('%s finisce sempre, anche con difese storte', id => {
    const r = dado(3)
    for (let i = 0; i < 16; i++) expect(gioca(id, i % 2 ? pianoMisto(id, r) : pianoSensato(id, r), { seme: i + 1 }).t, `partita ${i}`).toBeLessThan(MAPPA[id].capitolo === 4 ? 800 : 600)
  })
})
it('senza alba le ondate non finiscono mai le idee', () => {
  const S = nuova({ mappa: 'notte', seme: 3 })
  for (let n = 1; n < 80; n++) { const g = leggi(ondataNotte(S, n)); expect(g.length).toBeGreaterThan(0); if (n % 10 === 0) expect(NEMICI[g[0].tipo].boss).toBe(true) }
})
it('ogni effetto di carte, doni, giuramenti e imprevisti è letto dal motore', async () => {
  const fonti = import.meta.glob('../motore/*.js', { query: '?raw', import: 'default', eager: true }), testo = Object.values(fonti).join('')
  const chiavi = new Set([...CARTE.flatMap(c => c.scelte.map(s => s.k)), ...[...DONI, ...GIURAMENTI, ...Object.values(IMPREVISTI)].map(d => d.k)].filter(Boolean).flatMap(Object.keys))
  for (const k of chiavi) expect(testo.includes(`'${k}'`) || (k.includes('.') && testo.includes(`${k.split('.')[0]}.\${`)), k).toBe(true)
})
