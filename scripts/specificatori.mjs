// Estrae i moduli citati da un file, ignorando stringhe e commenti.

export function specificatori(testo) {
  const trovati = []
  scansiona(testo, 0, testo.length, trovati)
  return trovati
}

export function urlCss(testo) {
  const pulito = testo.replace(/\/\*[\s\S]*?\*\//g, ' ')
  const trovati = []
  const re = /url\(\s*(?:(['"])([\s\S]*?)\1|([^'")\s]+))\s*\)/g
  let preso
  while ((preso = re.exec(pulito))) {
    const valore = (preso[2] ?? preso[3] ?? '').trim()
    if (!valore || /^(?:data:|https?:|\/\/|#)/i.test(valore)) continue
    trovati.push(valore)
  }
  return trovati
}

export function nomePacchetto(spec) {
  if (spec.startsWith('@')) {
    const [ambito, nome] = spec.split('/')
    if (!ambito || !nome) throw new Error(`Pacchetto non valido: ${spec}`)
    return `${ambito}/${nome}`
  }
  const nome = spec.split('/')[0]
  if (!nome) throw new Error(`Pacchetto non valido: ${spec}`)
  return nome
}

function scansiona(testo, da, a, trovati) {
  let i = da
  while (i < a) {
    const c = testo[i]
    if (c === '/' && testo[i + 1] === '/') {
      i = finoA(testo, '\n', i, a) + 1
      continue
    }
    if (c === '/' && testo[i + 1] === '*') {
      i = finoA(testo, '*/', i + 2, a) + 2
      continue
    }
    if (c === "'" || c === '"') {
      i = leggiStringa(testo, i, a).fine
      continue
    }
    if (c === '`') {
      i = fineTemplate(testo, i, a, trovati)
      continue
    }
    if (parola(testo, i) && testo.startsWith('import', i) && bordo(testo, i + 6)) {
      i = leggiImport(testo, i, a, trovati)
      continue
    }
    if (inizioIstruzione(testo, i) && testo.startsWith('export', i) && bordo(testo, i + 6)) {
      i = leggiExport(testo, i, a, trovati)
      continue
    }
    if (parola(testo, i) && testo.startsWith('require', i) && testo[i + 7] === '(') {
      i = primaStringa(testo, i + 7, a, trovati)
      continue
    }
    if (parola(testo, i) && testo.startsWith('vi.mock', i) && testo[i + 8] === '(') {
      i = primaStringa(testo, i + 8, a, trovati)
      continue
    }
    i++
  }
}

function leggiImport(testo, i, a, trovati) {
  const dopo = i + 6
  if (testo[dopo] === '(' || testo.startsWith('.meta.glob', dopo)) return primaStringaDa(testo, dopo, a, trovati)
  if (testo[dopo] === '.') return dopo + 1
  if (!inizioIstruzione(testo, i)) return i + 1
  return leggiSpec(testo, dopo, a, trovati, true)
}

function leggiExport(testo, i, a, trovati) {
  const j = saltaSpazi(testo, i + 6, a)
  const prima = parolaQui(testo, j)
  if (['default', 'function', 'class', 'const', 'let', 'var', 'async', 'enum'].includes(prima)) return Math.max(j, i + 1)
  if (prima === 'type') {
    const k = saltaSpazi(testo, j + 4, a)
    if (testo[k] !== '{' && testo[k] !== '*') return Math.max(j, i + 1)
  }
  return leggiSpec(testo, j, a, trovati, false)
}

function leggiSpec(testo, i, fine, trovati, diretto) {
  let j = i
  let depth = 0
  let vistoFrom = false
  let vistoToken = false
  const limite = Math.min(fine, i + 8000)
  while (j < limite) {
    const c = testo[j]
    if (c === ' ' || c === '\t' || c === '\r') { j++; continue }
    if (c === '/' && testo[j + 1] === '/') { j = finoA(testo, '\n', j, limite) + 1; continue }
    if (c === '/' && testo[j + 1] === '*') { j = finoA(testo, '*/', j + 2, limite) + 2; continue }
    if ((c === "'" || c === '"') && depth === 0 && (vistoFrom || (diretto && !vistoToken))) {
      const letta = leggiStringa(testo, j, limite)
      const valore = letta.valore.trim()
      if (valore) trovati.push(valore)
      return letta.fine
    }
    if (c === "'" || c === '"') {
      j = leggiStringa(testo, j, limite).fine
      vistoToken = true
      continue
    }
    if (c === '{' || c === '(' || c === '[') { depth++; vistoToken = true; j++; continue }
    if (c === '}' || c === ')' || c === ']') { depth = Math.max(0, depth - 1); j++; continue }
    if (depth === 0 && c === ';') return j + 1
    if (depth === 0 && c === '\n') {
      const k = saltaSpazi(testo, j + 1, limite)
      if (parolaQui(testo, k) !== 'from') return j + 1
      j++
      continue
    }
    if (depth === 0 && parola(testo, j) && parolaQui(testo, j) === 'from') {
      vistoFrom = true
      j += 4
      continue
    }
    vistoToken = true
    j++
  }
  return j > i ? j : i + 1
}

function primaStringaDa(testo, i, a, trovati) {
  const apre = testo.indexOf('(', i)
  if (apre < 0 || apre > i + 40) return Math.min(a, i + 1)
  return primaStringa(testo, apre, a, trovati)
}

function primaStringa(testo, i, a, trovati) {
  let j = saltaSpazi(testo, i + 1, a)
  if (j < a && (testo[j] === '/' && (testo[j + 1] === '/' || testo[j + 1] === '*'))) {
    j = testo[j + 1] === '/' ? finoA(testo, '\n', j, a) + 1 : finoA(testo, '*/', j + 2, a) + 2
    j = saltaSpazi(testo, j, a)
  }
  if (testo[j] === "'" || testo[j] === '"') {
    const letta = leggiStringa(testo, j, a)
    const valore = letta.valore.trim()
    if (valore) trovati.push(valore)
    return letta.fine
  }
  return Math.min(a, Math.max(j + 1, i + 1))
}

function fineTemplate(testo, i, a, trovati) {
  let j = i + 1
  while (j < a) {
    if (testo[j] === '\\') { j += 2; continue }
    if (testo[j] === '`') return j + 1
    if (testo[j] === '$' && testo[j + 1] === '{') {
      const fine = fineGraffa(testo, j + 1, a)
      scansiona(testo, j + 2, fine, trovati)
      j = fine + 1
      continue
    }
    j++
  }
  return j
}

function fineGraffa(testo, i, a) {
  let depth = 0
  let j = i
  while (j < a) {
    const c = testo[j]
    if (c === '/' && testo[j + 1] === '/') { j = finoA(testo, '\n', j, a) + 1; continue }
    if (c === '/' && testo[j + 1] === '*') { j = finoA(testo, '*/', j + 2, a) + 2; continue }
    if (c === "'" || c === '"') { j = leggiStringa(testo, j, a).fine; continue }
    if (c === '`') { j = fineTemplate(testo, j, a, []); continue }
    if (c === '{') depth++
    if (c === '}') {
      depth--
      if (depth === 0) return j
    }
    j++
  }
  return j
}

function leggiStringa(testo, i, a) {
  const cita = testo[i]
  let j = i + 1
  let valore = ''
  while (j < a) {
    if (testo[j] === '\\') {
      valore += testo[j + 1] || ''
      j += 2
      continue
    }
    if (testo[j] === cita || testo[j] === '\n') return { valore, fine: testo[j] === cita ? j + 1 : j }
    valore += testo[j]
    j++
  }
  return { valore, fine: j }
}

function finoA(testo, ago, da, a) {
  const i = testo.indexOf(ago, da)
  return i < 0 || i >= a ? a : i
}

function saltaSpazi(testo, i, a) {
  while (i < a && (testo[i] === ' ' || testo[i] === '\t' || testo[i] === '\r' || testo[i] === '\n')) i++
  return i
}

function parola(testo, i) {
  return i === 0 || !/[\w$]/.test(testo[i - 1])
}

function bordo(testo, i) {
  return i >= testo.length || !/[\w$]/.test(testo[i])
}

function parolaQui(testo, i) {
  let j = i
  while (j < testo.length && /[\w$]/.test(testo[j])) j++
  return testo.slice(i, j)
}

function inizioIstruzione(testo, i) {
  let j = i - 1
  while (j >= 0 && (testo[j] === ' ' || testo[j] === '\t' || testo[j] === '\r')) j--
  return j < 0 || testo[j] === '\n' || testo[j] === ';' || testo[j] === '{' || testo[j] === '}'
}
