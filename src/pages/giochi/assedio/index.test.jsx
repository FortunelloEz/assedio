// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { passo, chiama } from './motore/passo'
import { salva } from './motore/deposito'
import { costruisci } from './motore/comandi'
import { nuova } from './motore/stato'
import Assedio from './index'

let rotta = false
const vista = { misura: () => {}, apri: () => {}, modo: () => {}, fatti: () => {}, rotte: () => {}, segna: () => {}, scegli: () => {}, disegna: () => {}, schermo: () => ({ x: 0, y: 0 }), conti: () => ({}), smonta: vi.fn() }
vi.mock('./scena/scena', () => ({ creaScena: () => { if (rotta) throw new Error('niente 3D'); return vista } }))
vi.mock('./scena/ritratti', () => ({ ritratto: () => null, giaFatto: () => null }))
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let box, root, record
beforeEach(() => { localStorage.clear(); window.scrollTo = () => {}; rotta = false; record = {}; box = document.body.appendChild(document.createElement('div')); root = createRoot(box) })
afterEach(() => { act(() => root.unmount()); box.remove() })
function Seduta({ via, rec }) {
  const [p, setP] = useState(via), [r, setR] = useState(rec), [schermo, ...resto] = p.split('/')
  return <div data-path={p}><Assedio utente={{ id: 'u' }} schermo={schermo} extra={resto.join('/')} record={r} onRecord={(k, v) => { record[k] = v; setR(x => ({ ...x, [k]: Math.max(x[k] ?? 0, v) })) }} onNav={x => setP(x || '')} onTornaHub={() => {}} /></div>
}
const apri = async (via, rec = {}) => { await act(async () => root.render(<Seduta via={via} rec={rec} />)) }
const dove = () => box.querySelector('[data-path]').dataset.path
const tocca = async t => { const b = [...box.querySelectorAll('button')].find(b => b.textContent.trim().startsWith(t)); if (!b) throw new Error(`Manca «${t}»: ${box.textContent.slice(0, 300)}`); await act(async () => b.click()) }

it.each([['', 'Restiamo in piedi'], ['campagna', 'La strada vecchia'], ['campagna/sentiero', 'Alla battaglia'], ['bestiario', 'Razziatore'], ['giuramenti', 'Spada giurata'], ['regole', 'Difendi il castello'], ['opzioni', 'Vibrazione']])('«%s» si apre', async (via, testo) => {
  await apri(via)
  expect(dove()).toBe(via)
  expect(box.textContent).toContain(testo)
})
it.each([['battaglia', ''], ['fine', ''], ['notte', ''], ['campagna/porta', 'campagna'], ['campagna/boh', 'campagna']])('«%s» senza averne diritto porta a «%s»', async (via, arrivo) => {
  await apri(via)
  expect(dove()).toBe(arrivo)
})
it('dalla scheda si va in battaglia', async () => {
  await apri('campagna/sentiero'); await tocca('Alla battaglia')
  expect(dove()).toBe('battaglia')
  expect(box.textContent).toContain('Che vengano')
  expect(box.querySelector('.as-guida').textContent).toContain('+ dorato')
  expect(box.querySelector('.as-chiama').classList.contains('as-btn-legno')).toBe(true)
  await tocca('Comandante')
  expect(box.querySelector('.as-guida')).toBeNull()
  expect(box.textContent).toContain('Tocca la strada dove mandare il Comandante')
})
it('senza 3D la battaglia lo dice e si può uscire', async () => {
  rotta = true
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await apri('campagna/sentiero'); await tocca('Alla battaglia')
  await act(async () => { await new Promise(r => setTimeout(r, 20)) })
  expect(box.querySelector('.as-guasto')).toBeTruthy()
  expect(box.querySelectorAll('.as-guasto button').length).toBeGreaterThan(0)
})
it('una partita lasciata a metà si riprende da dov’era', async () => {
  const S = nuova({ mappa: 'guado' })
  costruisci(S, 0, 'arcieri'); chiama(S)
  for (let i = 0; i < 90; i++) passo(S)
  salva('u', S)
  await apri('', { as_sentiero: 1 })
  expect(box.textContent).toContain('Il guado')
  await tocca('Riprendi')
  expect(dove()).toBe('battaglia')
})
it('dalla scheda della stessa mappa si riprende, da un’altra si avvisa', async () => {
  const S = nuova({ mappa: 'guado' })
  costruisci(S, 0, 'arcieri'); chiama(S); passo(S); salva('u', S)
  await apri('campagna/guado', { as_sentiero: 1 })
  expect(box.textContent).toContain('Qui non puoi costruire: Specchio ardente, Mulino.')
  await tocca('Riprendi')
  expect(dove()).toBe('battaglia')
  await act(async () => root.render(<Seduta key="altra" via="campagna/sentiero" rec={{ as_sentiero: 1 }} />))
  expect(box.textContent).toContain('Comincia qui e lascia Il guado')
  expect(box.textContent).not.toContain('Riprendi')
})
