// Dove stanno alberi, case e rocce: mai sulla strada, mai dove si costruisce, sempre negli stessi posti.
import * as THREE from 'three'
import { dado } from '../motore/dado'
import { verso, stradeDi } from '../motore/strade'
import { castello, pezzo } from './modelli/paese'
import { X, Z, lastra } from './spazio'

const RICETTE = {
  1: { alberi: ['pino', 'quercia', 'autunno'], sassi: 'roccia', case: 'casa', quante: 5, fitto: 118, basso: 'cespuglio' },
  2: { alberi: ['cipresso', 'ulivo'], sassi: 'roccia', case: 'casaMare', quante: 13, fitto: 96, basso: 'cespuglio' },
  3: { alberi: ['nevoso', 'nevoso', 'morto'], sassi: 'rocciaN', case: 'casaNeve', quante: 4, fitto: 88, basso: 'rocciaN' },
  4: { alberi: ['autunno', 'quercia', 'autunno', 'pino'], sassi: 'roccia', case: 'casa', quante: 4, fitto: 104, basso: 'cespuglio' },
}
export function creaDecoro(M, T, alto, materia) {
  const gruppo = new THREE.Group(), r = dado(M.n * 31 + 7), A = lastra(M), R = { ...RICETTE[M.capitolo], ...(M.id === 'lazzaretto' && { alberi: ['morto', 'autunno', 'morto'] }) }, posti = {}, occupati = [], fuochi = []
  const metti = (nome, x, y, s = 1, ry = r() * 6.3, su = 0) => (posti[nome] ??= []).push([x, y, s, ry, su])
  const libero = (x, y, via, spazio) => T.dStrada(x, y) > via && !M.piazzole.some(([a, b]) => Math.hypot(a - x, b - y) < 0.5 + spazio) && !(M.leve ?? []).some(l => Math.hypot(l.pos[0] - x, l.pos[1] - y) < 0.62 + spazio || Math.hypot(l.punto[0] - x, l.punto[1] - y) < 0.8)
    && !M.feudi?.some(f => Math.hypot(f.pos[0] - x, f.pos[1] - y) < 0.9 + spazio)
    && Math.hypot(x - 4.5, (y - 12.3) * 0.8) > 1.45 && T.dFiume(x, y) > 0.72 && T.dLago(x, y) > 0.25 && (!M.mare || x < T.costa(y) - 0.35) && !occupati.some(([a, b, q]) => Math.hypot(a - x, b - y) < q + spazio)
  const prova = (n, via, spazio, f, fascia = [A.x0 - 0.5, A.x1 + 0.5, A.y0 - 0.5, A.y1 + 0.4]) => { let ok = 0; for (let i = 0; i < n * 14 && ok < n; i++) { const x = fascia[0] + r() * (fascia[1] - fascia[0]), y = fascia[2] + r() * (fascia[3] - fascia[2]); if (libero(x, y, via, spazio)) { f(x, y); occupati.push([x, y, spazio]); ok++ } } }
  if (M.capitolo === 3) { prova(5, 0.95, 0.5, (x, y) => metti('monte', x, y, 0.7 + r() * 0.45), [-0.4, 1.1, 0.5, 11]); prova(5, 0.95, 0.5, (x, y) => metti('monte', x, y, 0.7 + r() * 0.45), [7.9, 9.4, 0.5, 11]) }
  if (M.id === 'mercato') prova(9, 0.72, 0.16, (x, y) => metti('banco', x, y, 1, r() * 6.3), [1.5, 7.5, 2, 10])
  prova(R.quante, 0.78, 0.26, (x, y) => metti(R.case, x, y, 0.95 + r() * 0.25, Math.round(r() * 4) * 1.57 + (r() - 0.5) * 0.5))
  // Boschi a macchie: un seme e i suoi vicini, non alberi sparsi come coriandoli.
  prova(Math.round(R.fitto * A.quanto / 6), 0.62, 0.05, (x, y) => { for (let k = 0; k < 6; k++) { const a = r() * 6.3, q = r() * 0.55, tx = x + Math.cos(a) * q, ty = y + Math.sin(a) * q; if (tx > A.x0 - 0.6 && tx < A.x1 + 0.6 && ty > A.y0 - 0.6 && ty < A.y1 + 0.5 && libero(tx, ty, 0.7, 0.02)) { metti(R.alberi[Math.floor(r() * R.alberi.length)], tx, ty, 0.72 + r() * 0.55); occupati.push([tx, ty, 0.12]) } } })
  prova(16, 0.7, 0.08, (x, y) => metti(R.sassi, x, y, 0.5 + r() * 0.8)); prova(26, 0.66, 0.03, (x, y) => metti(R.basso, x, y, M.capitolo === 3 ? 0.35 + r() * 0.3 : 0.7 + r() * 0.6))
  if (M.mare) for (const [x, y, s, a] of [[8.75, 2.2, 1.05, 0.5], [9, 5.9, 0.8, -0.6], [8.8, 11, 1.1, 2.6]]) metti('nave', x, y, s, a, 0.02)
  // Gli accampamenti nemici all'ingresso di ogni strada.
  const S = stradeDi(M), visti = []
  for (const k of Object.keys(M.strade)) {
    const s = S[k], x = s.px[6], y = s.py[6], v = verso(s, 0.6)
    if (visti.some(q => Math.hypot(q[0] - x, q[1] - y) < 1)) continue
    visti.push([x, y])
    for (const o of [-0.85, 0.85]) { const tx = Math.min(A.x1 + 0.3, Math.max(A.x0 - 0.3, x - v.y * o)), ty = Math.min(12.6, Math.max(A.y0 - 0.3, y + v.x * o)); if (T.dStrada(tx, ty) > 0.5 && (!M.mare || tx < 7.6)) metti('tenda', tx, ty, 0.95, Math.atan2(v.x, v.y)) }
  }
  if (M.notturna) for (const s of Object.keys(M.strade)) for (let d = 1.6; d < S[s].lung - 1.5; d += 2.7) { const i = Math.round(d * 10), v = verso(S[s], d), o = (Math.round(d) % 2 ? 1 : -1) * 0.72, x = S[s].px[i] - v.y * o, y = S[s].py[i] + v.x * o; if (T.dStrada(x, y) > 0.62 && libero(x, y, 0.62, -0.2)) { metti('braciere', x, y, 1); fuochi.push([X(x), alto(x, y) + 0.4, Z(y)]) } }
  // Dove la strada passa il fiume c'è un ponte di assi (la chiusa vuole il guado: lì niente).
  if (T.fiume) for (const k of Object.keys(M.strade)) { const s = S[k]; for (let i = 5; i < s.px.length - 5; i++) if (T.dFiume(s.px[i], s.py[i]) < 0.06 && !M.leve?.some(l => l.tipo === 'diga' && Math.hypot(l.punto[0] - s.px[i], l.punto[1] - s.py[i]) < 1)) { const v = verso(s, i * 0.1); metti('assi', s.px[i], s.py[i], 1, Math.atan2(v.x, v.y), 0.16); i += 20 } }

  if (T.fiume && M.leve?.some(l => l.tipo === 'diga')) for (const k of Object.keys(M.strade)) { const s = S[k]; for (let i = 5; i < s.px.length; i += 2) if (T.dFiume(s.px[i], s.py[i]) < 0.62) for (const o of [-0.22, 0.02, 0.24]) metti('guado', s.px[i] + o + (r() - 0.5) * 0.1, s.py[i] + (r() - 0.5) * 0.14, 0.7 + r() * 0.5) }

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), asse = new THREE.Vector3(0, 1, 0)
  for (const [nome, l] of Object.entries(posti)) {
    const im = new THREE.InstancedMesh(conPasso(pezzo(nome), l.length), materia, l.length)
    l.forEach(([x, y, s, ry, su], i) => im.setMatrixAt(i, m.compose(new THREE.Vector3(X(x), (nome === 'nave' ? -0.1 : nome === 'assi' ? -0.13 : alto(x, y)) + su - (nome === 'nave' || nome === 'assi' ? 0 : 0.015), Z(y)), q.setFromAxisAngle(asse, ry), new THREE.Vector3(s, s, s))))
    im.castShadow = nome !== 'cespuglio'; im.receiveShadow = true; im.frustumCulled = false
    gruppo.add(im)
  }
  const c = new THREE.Mesh(castello(M.capitolo), materia); c.position.set(X(4.5), alto(4.5, 12.2) - 0.02, Z(12.35)); c.scale.setScalar(1.12); c.castShadow = c.receiveShadow = true; gruppo.add(c)
  return { gruppo, fuochi, castello: c }
}
/** Le geometrie sono condivise; il passo delle gambe no, ogni schiera ha il suo. */
export function conPasso(geo, n) {
  const g = new THREE.BufferGeometry()
  for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k])
  const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); a.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('passo', a)
  return g
}
