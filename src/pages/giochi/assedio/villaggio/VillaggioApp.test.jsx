// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Assedio from '../index'
import { caricaVillaggio, salvaVillaggio } from './motore/archivio'
import { comandoAttacco, preparaAttacco } from './motore/attacco'
import { avviaOndata } from './motore/combattimento'
import { passo } from './motore/passo'
import { nuovaPartita } from './motore/stato'

vi.mock('./scena/scenaVillaggio', () => ({
  creaScenaVillaggio: () => ({
    camera: { cam: {} },
    misura: () => {},
    vai: () => {},
    fatti: () => {},
    disegna: () => {},
    conti: () => ({ chiamate: 18, triangoli: 12400, densita: 1 }),
    smonta: vi.fn(),
  }),
}))
vi.mock('../scena/scena', () => ({
  creaScena: () => ({
    misura: () => {},
    apri: () => {},
    modo: () => {},
    fatti: () => {},
    rotte: () => {},
    segna: () => {},
    scegli: () => {},
    disegna: () => {},
    schermo: () => ({ x: 0, y: 0 }),
    conti: () => ({}),
    smonta: vi.fn(),
  }),
}))
vi.mock('../scena/ritratti', () => ({ ritratto: () => null, giaFatto: () => null }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let box, root
beforeEach(() => {
  localStorage.clear()
  window.scrollTo = () => {}
  box = document.body.appendChild(document.createElement('div'))
  root = createRoot(box)
})
afterEach(() => {
  act(() => root.unmount())
  box.remove()
})

function Host({ iniziale }) {
  const [p, setP] = useState(iniziale)
  const [schermo, ...resto] = p.split('/')
  return (
    <div data-path={p}>
      <Assedio
        utente={{ id: 'u-vl' }}
        schermo={schermo}
        extra={resto.join('/')}
        record={{}}
        onRecord={() => {}}
        onNav={(x) => setP(x || '')}
        onTornaHub={() => {}}
      />
    </div>
  )
}

const apri = async (via, chiave = 'v') => {
  await act(async () => root.render(<Host key={chiave} iniziale={via} />))
  for (let i = 0; i < 40; i++) {
    if (!box.textContent.includes('Apro il borgo')) break
    await act(async () => { await new Promise((r) => setTimeout(r, 25)) })
  }
}
const dove = () => box.querySelector('[data-path]').dataset.path
const clicca = async (testo) => {
  const b = [...box.querySelectorAll('button')].find((el) => el.textContent.trim().includes(testo))
  if (!b) throw new Error(`Bottone «${testo}» non trovato in: ${box.textContent.slice(0, 260)}`)
  await act(async () => b.click())
  for (let i = 0; i < 40; i++) {
    if (!box.textContent.includes('Apro il borgo')) break
    await act(async () => { await new Promise((r) => setTimeout(r, 25)) })
  }
}

it('si entra da Assedio, si sceglie casata e si fonda il borgo', async () => {
  await apri('')
  expect([...box.querySelectorAll('button')].some(b => b.textContent.includes('Conquista'))).toBe(true)
  await clicca('Villaggio vivo')
  expect(dove()).toBe('villaggio')
  expect(box.textContent).toContain('Solo dispositivo')
  await clicca('Malerba')
  await clicca('Fonda il borgo')
  expect(dove()).toBe('villaggio/borgo')
  expect(box.textContent).toContain('Castello')
  expect(box.textContent).toContain('Porta')
  expect(caricaVillaggio('u-vl')?.casata).toBe('malerba')
})

it('naviga tra Borgo, Castello, Lotto, Mappa e Missioni con path dedicati', async () => {
  const S = nuovaPartita({ casata: 'rovere', seme: 5 })
  salvaVillaggio('u-vl', S)
  await apri('villaggio/borgo')
  await clicca('Borgo')
  expect(dove()).toBe('villaggio/lotto/castello')
  expect(box.textContent).toContain('+ Abitante')
  await clicca('Mappa')
  expect(dove()).toBe('villaggio/mappa')
  expect(box.textContent).toContain('Mappa in pausa')
  await clicca('Borgo')
  expect(dove()).toBe('villaggio/borgo')
})

it('riprende una partita a metà razzia dopo ricarica', async () => {
  const S = nuovaPartita({ casata: 'fornace', seme: 9 })
  avviaOndata(S, { da: 'briganti', nome: 'Test', quanti: 5, forza: 1 })
  for (let i = 0; i < 60; i++) passo(S)
  salvaVillaggio('u-vl', S)

  await apri('villaggio')
  expect(box.textContent).toContain('Riprendi borgo')
  await clicca('Riprendi borgo')
  expect(dove()).toBe('villaggio/borgo')
  expect(box.textContent).toContain('Razzia nel campo')
})

it.each(['mappa', 'fine', 'borgo', 'attacco/salina', 'lotto/0'])('riconcilia %s con la spedizione salvata', async via => {
  const S = nuovaPartita()
  S.nodi.find((n) => n.id === 'malerba').scoperto = true
  preparaAttacco(S, 'malerba')
  comandoAttacco(S, 'b')
  salvaVillaggio('u-vl', S)
  await apri('villaggio/' + via)
  expect(dove()).toBe('villaggio/attacco/malerba')
  expect(box.textContent).toContain('Villaggio congelato')
  await clicca('Ritira la colonna')
  await clicca('Torna al villaggio')
  expect(dove()).toBe('villaggio/borgo')
  expect(caricaVillaggio('u-vl').attacco).toBeNull()
})

it('una casata nella nebbia non si mostra e non si assalta finché non la scopri', async () => {
  salvaVillaggio('u-vl', nuovaPartita({ casata: 'rovere', seme: 12 }))
  await apri('villaggio/mappa/malerba', 'prima')
  expect(box.textContent).toContain('Zona nella nebbia')
  expect(box.textContent).not.toContain('Dichiara assalto')
  expect(box.textContent).not.toContain('Brughiera')
  const T = caricaVillaggio('u-vl')
  T.nodi.find((n) => n.id === 'malerba').scoperto = true
  salvaVillaggio('u-vl', T)
  await apri('villaggio/mappa/malerba', 'dopo')
  expect(box.textContent).toContain('Brughiera')
  expect(box.textContent).toContain('Dichiara assalto')
})

it('un indirizzo di fine partita non conclude il borgo attivo', async () => {
  salvaVillaggio('u-vl', nuovaPartita())
  await apri('villaggio/fine')
  expect(dove()).toBe('villaggio/borgo')
  await clicca('Aiuto')
  expect(dove()).toBe('villaggio/guida')
  await clicca('Torna al menu')
  await clicca('Annulla partita')
  expect(caricaVillaggio('u-vl')).toBeTruthy()
  await clicca('No, resta')
  expect(caricaVillaggio('u-vl')).toBeTruthy()
})
