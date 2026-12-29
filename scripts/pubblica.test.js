import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { COPERTINA, messaggio, pubblica } from './pubblica.mjs'

function luogo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'pubblica-'))
}

function scrivi(radice, rel, testo) {
  const pieno = path.join(radice, ...rel.split('/'))
  fs.mkdirSync(path.dirname(pieno), { recursive: true })
  fs.writeFileSync(pieno, testo)
  return pieno
}

function leggi(radice, rel) {
  return fs.readFileSync(path.join(radice, ...rel.split('/')), 'utf8')
}

function base() {
  const da = luogo()
  const a = luogo()
  scrivi(a, 'package.json', JSON.stringify({
    dependencies: { react: '1', three: '1', '@fontsource/grenze': '1' },
    devDependencies: { vitest: '1' },
  }))
  scrivi(a, 'src/pages/giochi/ChiudiPartita.jsx', 'export default function Chiudi() { return null }\n')
  scrivi(a, 'src/lib/supabase.js', 'export const supabase = null\n')
  return { da, a }
}

function gioco(da, rel, testo) {
  return scrivi(da, `src/pages/giochi/assedio/${rel}`, testo)
}

function indice(da, corpo = "import React from 'react'\n") {
  gioco(da, 'index.jsx', corpo)
}

it('copia solo il gioco', () => {
  const { da, a } = base()
  indice(da)
  gioco(da, 'schermate/Ingresso.jsx', "import Chiudi from '../../ChiudiPartita'\n")
  gioco(da, 'nota.txt', 'ciao')
  scrivi(da, 'src/main.jsx', 'NON COPIARE')
  scrivi(da, 'package.json', '{"name":"bomba"}')
  const esito = pubblica(da, a, { scrivi: true, minimo: 1 })
  expect(esito.aggiunti.sort()).toEqual(['index.jsx', 'nota.txt', 'schermate/Ingresso.jsx'])
  expect(leggi(a, 'src/pages/giochi/assedio/nota.txt')).toBe('ciao')
  expect(fs.existsSync(path.join(a, 'src/main.jsx'))).toBe(false)
  expect(JSON.parse(leggi(a, 'package.json')).name).toBeUndefined()
})

it('non riscrive i file identici', () => {
  const { da, a } = base()
  indice(da)
  pubblica(da, a, { scrivi: true, minimo: 1 })
  const esito = pubblica(da, a, { scrivi: true, minimo: 1 })
  expect(esito.aggiunti).toEqual([])
  expect(esito.aggiornati).toEqual([])
  expect(esito.cancellati).toEqual([])
})

it('cancella solo dentro il gioco e toglie la cartella vuota', () => {
  const { da, a } = base()
  indice(da)
  scrivi(a, 'src/pages/giochi/assedio/sotto/vecchio.js', 'x')
  scrivi(a, 'src/pages/altro.js', 'resta')
  const esito = pubblica(da, a, { scrivi: true, minimo: 1 })
  expect(esito.cancellati).toEqual(['sotto/vecchio.js'])
  expect(fs.existsSync(path.join(a, 'src/pages/giochi/assedio/sotto'))).toBe(false)
  expect(leggi(a, 'src/pages/altro.js')).toBe('resta')
})

it.each(['villaggio/VillaggioApp.jsx', 'conquista/Conquista.jsx'])('blocca la pubblicazione se sparirebbe %s', ingresso => {
  const { da, a } = base()
  indice(da, 'export const dopo = true\n')
  indice(a, 'export const prima = true\n')
  gioco(a, ingresso, 'export default function Partita() { return null }\n')

  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/toglierebbe modalità già presenti/)
  expect(leggi(a, 'src/pages/giochi/assedio/index.jsx')).toBe('export const prima = true\n')
  expect(fs.existsSync(path.join(a, 'src/pages/giochi/assedio', ingresso))).toBe(true)
})

it('rifiuta un gioco troppo piccolo e non scrive', () => {
  const { da, a } = base()
  indice(da)
  scrivi(a, 'src/pages/giochi/assedio/vecchio.js', 'x')
  expect(() => pubblica(da, a, { scrivi: true, minimo: 5 })).toThrow(/minimo/)
  expect(leggi(a, 'src/pages/giochi/assedio/vecchio.js')).toBe('x')
})

it('rifiuta senza index.jsx', () => {
  const { da, a } = base()
  gioco(da, 'altro.js', 'export const x = 1\n')
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/index\.jsx/)
  expect(fs.existsSync(path.join(a, 'src/pages/giochi/assedio'))).toBe(false)
})

it('rifiuta un import che in Conti non c’è e non scrive', () => {
  const { da, a } = base()
  indice(da, "import X from '../../Manca'\n")
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/Manca/)
  expect(fs.existsSync(path.join(a, 'src/pages/giochi/assedio'))).toBe(false)
})

it('rifiuta un import fuori dal repo', () => {
  const { da, a } = base()
  indice(da, "import x from '../../../../../../segreto'\n")
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/fuori/)
})

it('rifiuta un pacchetto sconosciuto', () => {
  const { da, a } = base()
  indice(da, "import x from 'pacchetto-falso'\n")
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/pacchetto-falso/)
})

it('accetta three, i font e vitest', () => {
  const { da, a } = base()
  indice(da, [
    "import * as THREE from 'three'",
    "import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'",
    "import '@fontsource/grenze/400.css'",
    "import { expect } from 'vitest'",
    '',
  ].join('\n'))
  expect(pubblica(da, a, { scrivi: true, minimo: 1 }).aggiunti).toContain('index.jsx')
})

it('segue import multilinea, dinamici e con query', () => {
  const { da, a } = base()
  gioco(da, 'lib.js', 'export const a = 1\n')
  gioco(da, 'pezzo.js', 'export const x = 1\n')
  gioco(da, 'Conquista.jsx', 'export default function C() { return null }\n')
  gioco(da, 'conquista/archivio.test.js', "import { expect } from 'vitest'\nvi.mock('../../../../lib/supabase')\n")
  indice(da, [
    "import {",
    '  a',
    "} from './lib'",
    "import x from './pezzo.js?raw'",
    "const C = import('./Conquista.jsx')",
    "import React from 'react'",
    '',
  ].join('\n'))
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).not.toThrow()
})

it('ignora un import chiuso in un commento o in una stringa', () => {
  const { da, a } = base()
  indice(da, "import React from 'react'\n// import x from 'pacchetto-falso'\nconst s = `import y from 'altro-falso'`\n")
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).not.toThrow()
})

it('rifiuta un url css mancante e ignora url(#id)', () => {
  const { da, a } = base()
  indice(da, "import React from 'react'\nimport './a.css'\n")
  gioco(da, 'a.css', 'rect { mask: url(#nebbia); }\nbody { background: url(\'./manca.png\'); }\n')
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/manca\.png/)
  gioco(da, 'a.css', 'rect { mask: url(#nebbia); }\n')
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).not.toThrow()
})

it('accetta un glob dentro il gioco e rifiuta una cartella che non c’è', () => {
  const { da, a } = base()
  gioco(da, 'pezzi/uno.js', 'export const u = 1\n')
  indice(da, "import React from 'react'\nimport.meta.glob('./pezzi/*.js')\n")
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).not.toThrow()
  indice(da, "import React from 'react'\nimport.meta.glob('./assente/*.js')\n")
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/assente/)
})

it('non cancella la copertina se in sorgente manca', () => {
  const { da, a } = base()
  indice(da, "import React from 'react'\nimport './a.css'\n")
  gioco(da, 'a.css', "body { background: url('/assets/giochi/assedio.jpg'); }\n")
  scrivi(a, COPERTINA, 'jpg-dest')
  const esito = pubblica(da, a, { scrivi: true, minimo: 1 })
  expect(esito.copertina).toBe('assente')
  expect(leggi(a, COPERTINA)).toBe('jpg-dest')
})

it('aggiorna la copertina e al controllo non scrive', () => {
  const { da, a } = base()
  indice(da)
  scrivi(da, COPERTINA, 'nuova')
  scrivi(a, COPERTINA, 'vecchia')
  const visto = pubblica(da, a, { scrivi: false, minimo: 1 })
  expect(visto.copertina).toBe('aggiornata')
  expect(visto.aggiunti).toEqual(['index.jsx'])
  expect(fs.existsSync(path.join(a, 'src/pages/giochi/assedio'))).toBe(false)
  expect(leggi(a, COPERTINA)).toBe('vecchia')
  const scritto = pubblica(da, a, { scrivi: true, minimo: 1 })
  expect(scritto.copertina).toBe('aggiornata')
  expect(leggi(a, COPERTINA)).toBe('nuova')
})

it('rifiuta un collegamento dentro il gioco', () => {
  const { da, a } = base()
  indice(da)
  const vera = path.join(da, 'src/pages/giochi/assedio/vera')
  fs.mkdirSync(vera)
  let fatto = false
  try {
    fs.symlinkSync(vera, path.join(da, 'src/pages/giochi/assedio/ponte'), 'junction')
    fatto = true
  } catch (errore) {
    if (errore.code !== 'EPERM' && errore.code !== 'EACCES') throw errore
  }
  if (!fatto) return
  expect(() => pubblica(da, a, { scrivi: true, minimo: 1 })).toThrow(/Collegamento/)
  expect(fs.existsSync(path.join(a, 'src/pages/giochi/assedio'))).toBe(false)
})

it('compone il messaggio dal commit senza prendere il corpo', () => {
  const repo = luogo()
  const git = (args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' })
  git(['init'])
  git(['config', 'user.email', 'a@b.c'])
  git(['config', 'user.name', 'T'])
  fs.writeFileSync(path.join(repo, 'a.txt'), 'a')
  git(['add', 'a.txt'])
  git(['commit', '-m', 'Riga uno\n\n[skip ci] e un corpo'])
  const testo = messaggio(repo)
  expect(testo.startsWith('Assedio: Riga uno\n')).toBe(true)
  expect(testo).toMatch(/Da FortunelloEz\/assedio@[0-9a-f]{40}\./)
  expect(testo).not.toMatch(/skip ci/)
  git(['commit', '--allow-empty', '-m', 'Assedio: gia fatto'])
  expect(messaggio(repo).startsWith('Assedio: gia fatto\n')).toBe(true)
})
