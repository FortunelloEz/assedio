import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { nomePacchetto, specificatori, urlCss } from './specificatori.mjs'

export const GIOCO = 'src/pages/giochi/assedio'
export const COPERTINA = 'public/assets/giochi/assedio.jpg'

const MINIMO = 100
const CODICE = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx'])
const STILE = new Set(['.css'])
const SALTA = new Set(['node_modules', '.git', 'dist'])
const EXTRA = ['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.css']
const INGRESSI_MODI = new Set(['villaggio/VillaggioApp.jsx', 'conquista/Conquista.jsx'])

export function pubblica(sorgente, destinazione, opzioni = {}) {
  const scrivi = opzioni.scrivi === true
  const minimo = opzioni.minimo ?? MINIMO
  const da = path.resolve(sorgente)
  const a = path.resolve(destinazione)
  const giocoDa = sotto(da, GIOCO)
  const giocoA = sotto(a, GIOCO)
  const fonti = elenca(giocoDa)
  // Un push vuoto o spezzato non deve cancellare il gioco già pubblicato.
  if (fonti.length < minimo) throw new Error(`Il gioco ha ${fonti.length} file, sotto il minimo di ${minimo}. Non pubblico.`)
  if (!fonti.some(f => f.rel === 'index.jsx')) throw new Error('Manca index.jsx. Non pubblico.')
  const doppio = collisione(fonti.map(f => f.rel))
  if (doppio) throw new Error(`Due file con lo stesso nome a parte le maiuscole: ${doppio}. Non pubblico.`)
  const pacchetti = leggiPacchetti(a)
  for (const file of fonti) {
    if (CODICE.has(file.est)) controllaCodice(file, da, a, giocoDa, pacchetti)
    else if (STILE.has(file.est)) controllaStile(file, da, a, giocoDa)
  }
  const piano = confronta(fonti, giocoA, da, a)
  const modiRimossi = piano.cancellati.filter(rel => INGRESSI_MODI.has(rel))
  if (modiRimossi.length) throw new Error(`La pubblicazione toglierebbe modalità già presenti in Conti: ${modiRimossi.join(', ')}. Allinea il repo Assedio prima di pubblicare.`)
  if (scrivi) applica(piano, giocoA)
  return {
    aggiunti: piano.aggiunti,
    aggiornati: piano.aggiornati,
    cancellati: piano.cancellati,
    copertina: piano.copertina,
  }
}

export function messaggio(repo) {
  const radice = path.resolve(repo)
  const git = (args) => execFileSync('git', ['-C', radice, ...args], { encoding: 'utf8' }).replace(/\r/g, '').trim()
  const sha = git(['rev-parse', 'HEAD'])
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('Commit non valido')
  const oggetto = git(['log', '-1', '--format=%s']).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (!oggetto) throw new Error('Messaggio vuoto')
  const riga = (oggetto.startsWith('Assedio:') ? oggetto : `Assedio: ${oggetto}`).slice(0, 180)
  return `${riga}\n\nDa FortunelloEz/assedio@${sha}.\nSolo il gioco: src/pages/giochi/assedio e la copertina.\n`
}

function controllaCodice(file, da, a, giocoDa, pacchetti) {
  const testo = fs.readFileSync(file.pieno, 'utf8')
  for (const spec of specificatori(testo)) verificaSpec(spec, file, da, a, giocoDa, pacchetti)
}

function controllaStile(file, da, a, giocoDa) {
  const testo = fs.readFileSync(file.pieno, 'utf8')
  for (const url of urlCss(testo)) {
    const pulito = senzaQuery(url)
    if (pulito.startsWith('/')) verificaPubblico(pulito, da, a, file)
    else if (pulito.startsWith('.')) verificaRelativo(file.pieno, pulito, da, a, giocoDa, false, file.rel)
    else throw new Error(`url non ammesso in ${file.rel}: ${url}`)
  }
}

function verificaSpec(spec, file, da, a, giocoDa, pacchetti) {
  const pulito = senzaQuery(spec)
  if (!pulito) return
  if (pulito.startsWith('.')) {
    verificaRelativo(file.pieno, pulito, da, a, giocoDa, /[*?{]/.test(pulito), file.rel)
    return
  }
  if (pulito.startsWith('/') || pulito.startsWith('\\')) throw new Error(`Import assoluto non ammesso in ${file.rel}: ${pulito}`)
  const nome = nomePacchetto(pulito)
  if (!pacchetti.has(nome)) throw new Error(`Pacchetto sconosciuto in ${file.rel}: ${nome}`)
}

function verificaRelativo(file, spec, da, destinazione, giocoDa, glob, rel) {
  const usato = glob ? prefissoGlob(spec) : spec
  const base = path.resolve(path.dirname(file), usato)
  if (glob) {
    const dir = usato.endsWith('/') ? base : path.dirname(base)
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`Manca ${spec} richiesto da ${rel}`)
    if (dentro(giocoDa, dir)) return
    verificaFuori(dir, da, destinazione, rel, spec, true)
    return
  }
  const candidati = espandi(base)
  if (candidati.some(c => dentro(giocoDa, c))) {
    if (candidati.some(c => dentro(giocoDa, c) && eFile(c))) return
    throw new Error(`Manca ${spec} richiesto da ${rel}`)
  }
  for (const candidato of candidati) {
    if (verificaFuori(candidato, da, destinazione, rel, spec, false)) return
  }
  throw new Error(`Manca in Conti ${spec} richiesto da ${rel}`)
}

function verificaFuori(candidato, da, destinazione, rel, spec, deveEsistere) {
  const relativo = path.relative(da, candidato)
  if (relativo.startsWith('..') || path.isAbsolute(relativo)) throw new Error(`Import fuori dal repo in ${rel}: ${spec}`)
  const li = path.resolve(destinazione, relativo)
  if (!dentro(destinazione, li)) throw new Error(`Import fuori dalla destinazione in ${rel}: ${spec}`)
  if (eFile(li) || (deveEsistere && fs.existsSync(li) && fs.statSync(li).isDirectory())) return true
  if (deveEsistere) throw new Error(`Manca in Conti ${spec} richiesto da ${rel}`)
  return false
}

function verificaPubblico(url, da, a, file) {
  if (url.includes('..') || url.includes('\\')) throw new Error(`url non ammesso in ${file.rel}: ${url}`)
  const rel = path.posix.join('public', url.slice(1))
  if (rel === COPERTINA) {
    if (eFile(sotto(da, COPERTINA)) || eFile(sotto(a, COPERTINA))) return
    throw new Error(`Manca la copertina richiesta da ${file.rel}`)
  }
  const dest = path.resolve(a, ...rel.split('/'))
  if (!dentro(a, dest) || !eFile(dest)) throw new Error(`File pubblico non pubblicato (${url}) richiesto da ${file.rel}. Si copia solo la copertina.`)
}

function confronta(fonti, giocoA, da, a) {
  const presenti = new Set(fonti.map(f => f.rel))
  const aggiunti = []
  const aggiornati = []
  for (const file of fonti) {
    const dest = path.join(giocoA, ...file.rel.split('/'))
    if (!fs.existsSync(dest)) aggiunti.push(file.rel)
    else if (!fs.readFileSync(dest).equals(fs.readFileSync(file.pieno))) aggiornati.push(file.rel)
  }
  const cancellati = fs.existsSync(giocoA)
    ? elenca(giocoA).map(f => f.rel).filter(rel => !presenti.has(rel))
    : []
  return { aggiunti, aggiornati, cancellati, copertina: pianoCopertina(da, a), fonti, da, a }
}

function pianoCopertina(da, a) {
  const sorg = sotto(da, COPERTINA)
  const dest = sotto(a, COPERTINA)
  if (!fs.existsSync(sorg)) return 'assente'
  if (fs.lstatSync(sorg).isSymbolicLink()) throw new Error('Collegamento non ammesso: copertina')
  if (!fs.existsSync(dest)) return 'aggiunta'
  if (fs.lstatSync(dest).isSymbolicLink()) throw new Error('Collegamento non ammesso: copertina di destinazione')
  return fs.readFileSync(sorg).equals(fs.readFileSync(dest)) ? 'invariata' : 'aggiornata'
}

function applica(piano, giocoA) {
  for (const rel of [...piano.aggiunti, ...piano.aggiornati]) {
    const daFile = piano.fonti.find(f => f.rel === rel).pieno
    const aFile = path.join(giocoA, ...rel.split('/'))
    fs.mkdirSync(path.dirname(aFile), { recursive: true })
    fs.copyFileSync(daFile, aFile)
  }
  for (const rel of piano.cancellati) {
    const aFile = path.join(giocoA, ...rel.split('/'))
    if (fs.lstatSync(aFile).isSymbolicLink()) throw new Error(`Non cancello un collegamento: ${rel}`)
    fs.unlinkSync(aFile)
  }
  pulisciVuote(giocoA)
  // La copertina di MyLife resta se questa copia non la porta.
  if (piano.copertina === 'aggiunta' || piano.copertina === 'aggiornata') {
    const dest = sotto(piano.a, COPERTINA)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(sotto(piano.da, COPERTINA), dest)
  }
}

function elenca(radice) {
  if (!fs.existsSync(radice)) return []
  if (fs.lstatSync(radice).isSymbolicLink()) throw new Error('Collegamento non ammesso: gioco')
  const out = []
  const visita = (dir) => {
    for (const voce of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SALTA.has(voce.name)) continue
      if (voce.name === '.' || voce.name === '..' || voce.name.includes('/') || voce.name.includes('\\')) {
        throw new Error(`Nome non ammesso: ${voce.name}`)
      }
      const pieno = path.join(dir, voce.name)
      if (voce.isSymbolicLink()) throw new Error(`Collegamento non ammesso: ${path.relative(radice, pieno)}`)
      if (voce.isDirectory()) visita(pieno)
      else if (voce.isFile()) {
        const rel = path.relative(radice, pieno).split(path.sep).join('/')
        if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error(`Percorso fuori dal gioco: ${rel}`)
        out.push({ rel, pieno, est: path.extname(voce.name).toLowerCase() })
      }
    }
  }
  visita(radice)
  return out
}

function leggiPacchetti(radice) {
  const pieno = path.join(radice, 'package.json')
  if (!fs.existsSync(pieno)) throw new Error('Manca package.json nella destinazione')
  let pkg
  try { pkg = JSON.parse(fs.readFileSync(pieno, 'utf8')) }
  catch { throw new Error('package.json della destinazione non è leggibile') }
  return new Set([
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ])
}

function espandi(base) {
  const out = [base, ...EXTRA.map(est => base + est)]
  for (const est of ['.js', '.jsx', '.mjs', '.ts', '.tsx']) out.push(path.join(base, `index${est}`))
  return out
}

function prefissoGlob(spec) {
  const stella = spec.search(/[*?{]/)
  return stella < 0 ? spec : spec.slice(0, stella)
}

function senzaQuery(spec) {
  return spec.split('?')[0].split('#')[0]
}

function sotto(radice, rel) {
  return path.join(radice, ...rel.split('/'))
}

function dentro(radice, file) {
  const rel = path.relative(radice, file)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}

function eFile(pieno) {
  if (!fs.existsSync(pieno)) return false
  const st = fs.lstatSync(pieno)
  if (st.isSymbolicLink()) throw new Error(`Collegamento non ammesso: ${pieno}`)
  return st.isFile()
}

function collisione(relativi) {
  const visti = new Map()
  for (const rel of relativi) {
    const chiave = rel.toLowerCase()
    if (visti.has(chiave)) return `${visti.get(chiave)} e ${rel}`
    visti.set(chiave, rel)
  }
  return ''
}

function pulisciVuote(dir) {
  if (!fs.existsSync(dir)) return
  for (const voce of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!voce.isDirectory() || voce.isSymbolicLink()) continue
    const pieno = path.join(dir, voce.name)
    pulisciVuote(pieno)
    if (fs.readdirSync(pieno).length === 0) fs.rmdirSync(pieno)
  }
}

function main() {
  const args = process.argv.slice(2)
  if (args[0] === '--messaggio') {
    process.stdout.write(messaggio(args[1] || '.'))
    return
  }
  const scrivi = !args.includes('--controlla')
  const percorsi = args.filter(x => x !== '--controlla')
  if (percorsi.length !== 2) {
    console.error('Uso: node scripts/pubblica.mjs <sorgente> <destinazione> [--controlla]')
    process.exit(2)
  }
  const esito = pubblica(percorsi[0], percorsi[1], { scrivi })
  const righe = [
    ...esito.aggiunti.map(f => `aggiunto ${f}`),
    ...esito.aggiornati.map(f => `aggiornato ${f}`),
    ...esito.cancellati.map(f => `cancellato ${f}`),
    `copertina ${esito.copertina}`,
  ]
  console.log(righe.join('\n'))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main() }
  catch (errore) {
    console.error(errore.message || errore)
    process.exit(1)
  }
}
