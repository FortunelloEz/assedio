// Il terreno: una lastra scolpita, con sopra una mappa dipinta (prati, strade battute, neve) e l'acqua che scorre.
import * as THREE from 'three'
import { SUOLO } from '../arte/colori'
import { dado } from '../motore/dado'
import { BORDO, LX, LY, X, Z, lastra } from './spazio'

const PX = 96
function dipingi(M, T) {
  const A = lastra(M), W = Math.round(A.w * PX), H = Math.round(A.h * PX), c = document.createElement('canvas'), g = c.getContext('2d'), S = SUOLO[M.capitolo], r = dado(M.n + 40)
  c.width = W; c.height = H
  const px = x => x * PX
  g.fillStyle = S.base; g.fillRect(0, 0, W, H)
  // Macchie di colore larghe, poi pennellate corte: da lontano è un prato, da vicino è pittura.
  for (let i = 0; i < 260 * A.quanto; i++) { const x = r() * W, y = r() * H, q = 40 + r() * 130, a = g.createRadialGradient(x, y, 0, x, y, q); a.addColorStop(0, (i % 2 ? S.chiaro : S.scuro) + '55'); a.addColorStop(1, S.base + '00'); g.fillStyle = a; g.fillRect(x - q, y - q, q * 2, q * 2) }
  for (let i = 0; i < 5200 * A.quanto; i++) { const x = r() * W, y = r() * H, l = 3 + r() * 9; g.strokeStyle = (r() < 0.5 ? S.chiaro : S.scuro) + (M.capitolo === 3 ? '30' : '58'); g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - l); g.stroke() }
  // Da qui in poi si disegna in caselle: l'angolo della lastra non è più lo zero.
  g.translate((BORDO - A.x0) * PX, (BORDO - A.y0) * PX)
  // Campi coltivati: rettangoli a solchi, dove c'è posto davvero.
  if (M.capitolo !== 3) for (let i = 0, fatti = 0; i < 260 * A.quanto && fatti < (M.capitolo === 4 ? 13 : 7); i++) {
    const x = A.x0 + 0.2 + r() * (A.x1 - A.x0 - 0.6), y = A.y0 + 0.8 + r() * (10.6 - A.y0), w = 0.55 + r() * 0.35, h = 0.4 + r() * 0.3, a = (r() - 0.5) * 0.7
    if (T.dStrada(x, y) < 0.62 + w || T.dFiume(x, y) < 0.75 + w || M.feudi?.some(f => Math.hypot(f.pos[0] - x, f.pos[1] - y) < 0.6 + w) || (M.mare && x + w > T.costa(y) - 0.4) || M.piazzole.some(([a0, b0]) => Math.hypot(a0 - x, b0 - y) < 0.5 + w) || Math.hypot(x - 4.5, y - 12.2) < 2.4) continue
    fatti++
    g.save(); g.translate(px(x), px(y)); g.rotate(a); g.fillStyle = ['#c9a545', '#8a6a3a', '#7f9a3c'][fatti % 3]; g.fillRect(-w * PX, -h * PX, w * 2 * PX, h * 2 * PX)
    for (let k = -h * PX + 4; k < h * PX; k += 9) { g.strokeStyle = ['#e3c566', '#6a4d28', '#a5bd55'][fatti % 3]; g.lineWidth = 3.5; g.setLineDash([5 + r() * 5, 2]); g.beginPath(); g.moveTo(-w * PX + 3, k); g.lineTo(w * PX - 3, k); g.stroke() }
    g.setLineDash([]); g.strokeStyle = S.scuro; g.lineWidth = 3; g.strokeRect(-w * PX, -h * PX, w * 2 * PX, h * 2 * PX); g.restore()
  }
  const via = (s, w, colore) => { g.strokeStyle = colore; g.lineWidth = w * PX; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < s.px.length; i++) g[i ? 'lineTo' : 'moveTo'](px(s.px[i]), px(s.py[i])); g.stroke() }
  if (T.fiume) { via(T.fiume, 1.75, '#c9b98a66'); via(T.fiume, 1.4, M.capitolo === 1 ? '#8d7b4d' : '#75705f') }
  if (M.lago) { g.fillStyle = '#b9dcec'; g.beginPath(); for (let a = 0; a < 6.3; a += 0.05) { let q = M.lago[2] + 0.5; while (q > 0.2 && T.dLago(M.lago[0] + Math.cos(a) * q, M.lago[1] + Math.sin(a) * q) > 0) q -= 0.03; g.lineTo(px(M.lago[0] + Math.cos(a) * q), px(M.lago[1] + Math.sin(a) * q)) } g.fill(); g.strokeStyle = '#f4fbff'; g.lineWidth = 7; g.stroke() }
  for (const s of T.strade) via(s, 1.42, S.stradaS + '50')
  for (const s of T.strade) via(s, 1.2, S.stradaS)
  for (const s of T.strade) via(s, 1.06, S.strada)
  // Solchi, impronte e sassi: la strada dev'essere stata usata.
  for (const s of T.strade) for (let i = 0; i < s.px.length; i += 1) {
    const j = Math.min(s.px.length - 1, i + 1), dx = s.px[j] - s.px[i], dy = s.py[j] - s.py[i], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l
    for (const o of [-0.3, 0.3]) { g.fillStyle = S.stradaS + '70'; g.beginPath(); g.ellipse(px(s.px[i] + nx * o), px(s.py[i] + ny * o), 6, 3.2, Math.atan2(dy, dx), 0, 7); g.fill() }
    for (let k = 0; k < 3; k++) { const o = (r() - 0.5) * 1.08, q = 1 + r() * (Math.abs(o) > 0.42 ? 5 : 2.4), x = px(s.px[i] + nx * o), y = px(s.py[i] + ny * o); g.fillStyle = r() < 0.5 ? S.chiaro + '99' : S.scuro + '66'; g.beginPath(); g.ellipse(x, y, q * 1.3, q, r() * 3, 0, 7); g.fill() }
  }
  if (M.lago) for (let i = 0; i < 26; i++) { let x = px(M.lago[0] + (r() - 0.5) * 2.6), y = px(M.lago[1] + (r() - 0.5) * 2.6); g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y) } g.stroke() }
  for (const [x, y, alta] of M.piazzole) { const k = alta ? 1 : 0.5, a = g.createRadialGradient(px(x), px(y), 20 * k, px(x), px(y), 78 * k); a.addColorStop(0, S.stradaS + (alta ? 'dd' : '55')); a.addColorStop(0.6, S.stradaS + (alta ? '88' : '33')); a.addColorStop(1, S.stradaS + '00'); g.fillStyle = a; g.beginPath(); g.arc(px(x), px(y), 80 * k, 0, 7); g.fill() }
  { const a = g.createRadialGradient(px(4.5), px(12.2), 60, px(4.5), px(12.2), 190); a.addColorStop(0, S.strada); a.addColorStop(0.7, S.strada + 'bb'); a.addColorStop(1, S.strada + '00'); g.fillStyle = a; g.fillRect(0, px(9.8), W, H) }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}

export function creaSuolo(M, T) {
  const gruppo = new THREE.Group(), S = SUOLO[M.capitolo], { w, h, cx, cz } = lastra(M), nx = Math.round(w * 9.52), ny = Math.round(h * 9.52)
  const g = new THREE.PlaneGeometry(w, h, nx, ny).rotateX(-Math.PI / 2).translate(cx, 0, cz), p = g.attributes.position, col = new Float32Array(p.count * 3), roccia = new THREE.Color(S.roccia), c = new THREE.Color()
  for (let i = 0; i < p.count; i++) p.setY(i, T.quota(p.getX(i) + LX / 2, p.getZ(i) + LY / 2))
  g.computeVertexNormals()
  for (let i = 0; i < p.count; i++) {
    // Sui fianchi ripidi affiora la roccia, nelle conche fa più scuro.
    const pend = 1 - g.attributes.normal.getY(i), k = Math.min(1, pend * 3.4), y = p.getY(i)
    c.setRGB(1, 1, 1).lerp(roccia, k * 0.75).multiplyScalar(y < -0.02 ? 0.8 : Math.min(1.12, 0.94 + y * 0.35))
    col.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const tela = dipingi(M, T), suolo = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tela, vertexColors: true, roughness: 0.95 }))
  suolo.receiveShadow = true
  gruppo.add(suolo)
  // I fianchi della lastra, a strati di terra.
  const V = [], CF = [], fianco = new THREE.Color(S.fianco), fondo = -0.75
  const lato = (a, b, n) => { for (let i = 0; i < n; i++) { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [x0, z0] = q(i / n), [x1, z1] = q((i + 1) / n), h0 = T.quota(x0 + LX / 2, z0 + LY / 2), h1 = T.quota(x1 + LX / 2, z1 + LY / 2); for (const [ya, yb, k] of [[0, 0.3, 1.25], [0.3, 0.62, 0.95], [0.62, 1, 0.66]]) { const l = (hh, t) => hh + (fondo - hh) * t; V.push(x0, l(h0, ya), z0, x0, l(h0, yb), z0, x1, l(h1, yb), z1, x0, l(h0, ya), z0, x1, l(h1, yb), z1, x1, l(h1, ya), z1); for (let j = 0; j < 6; j++) CF.push(fianco.r * k, fianco.g * k, fianco.b * k) } } }
  const a = cx - w / 2, b = cx + w / 2, su = cz - h / 2, giu = cz + h / 2
  lato([a, giu], [b, giu], 60); lato([b, giu], [b, su], 80); lato([b, su], [a, su], 60); lato([a, su], [a, giu], 80)
  const gf = new THREE.BufferGeometry()
  gf.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); gf.setAttribute('color', new THREE.Float32BufferAttribute(CF, 3)); gf.computeVertexNormals()
  gruppo.add(new THREE.Mesh(gf, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })))
  const acque = acqua(M, T, gruppo)
  return { gruppo, passo: acque }
}

function acqua(M, T, gruppo) {
  const tempo = { value: 0 }, muovi = []
  const materia = (c, opaco = 0.86) => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.16, metalness: 0.05, transparent: true, opacity: opaco })
    m.onBeforeCompile = s => {
      s.uniforms.uT = tempo
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = uv;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vA; uniform float uT;').replace('#include <color_fragment>', `#include <color_fragment>
        float o = sin(vA.x*9.0 - uT*2.2 + sin(vA.y*7.0+uT*.6)*1.4) * sin(vA.y*13.0 + sin(vA.x*4.0 - uT)*1.7);
        float s1 = smoothstep(.9,1.,o); float s2 = .5+.5*sin(vA.x*2.3+vA.y*1.7+uT*.35); diffuseColor.rgb = diffuseColor.rgb*(.86+.2*s2) + s1*.2;`)
    }
    return m
  }
  if (T.fiume) {
    const s = T.fiume, P = [], U = [], I = []
    for (let i = 0; i < s.px.length; i++) { const j = Math.min(s.px.length - 1, i + 1), k = j === i ? i - 1 : i, dx = s.px[k + 1] - s.px[k], dy = s.py[k + 1] - s.py[k], l = Math.hypot(dx, dy) || 1; for (const o of [-1, 0, 1]) { P.push(X(Math.max(-BORDO, Math.min(LX + BORDO, s.px[i] - dy / l * o * 0.62))), -0.12, Z(s.py[i] + dx / l * o * 0.62)); U.push(i * 0.1, o * 0.6) } if (i) { const b = i * 3; for (const e of [0, 1]) I.push(b - 3 + e, b + e, b - 2 + e, b + e, b + 1 + e, b - 2 + e) } }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals()
    const a = new THREE.Mesh(g, materia(M.capitolo === 1 ? '#4f93a0' : '#3d86a3'))
    a.material.side = THREE.DoubleSide; a.receiveShadow = true; gruppo.add(a)
  }
  if (M.mare) {
    const g = new THREE.PlaneGeometry(2.4, LY + BORDO * 2 - 0.02, 1, 1).rotateX(-Math.PI / 2), u = g.attributes.uv
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 12)
    const a = new THREE.Mesh(g, materia('#2f8ea6', 0.88)); a.position.set(LX / 2 + BORDO - 1.2, -0.1, 0); a.receiveShadow = true; gruppo.add(a)
  }
  if (M.lago) {
    // Sotto il ghiaccio c'è acqua nera: si vede solo quando si rompe.
    const buio = new THREE.Mesh(new THREE.CircleGeometry(1.42, 26).rotateX(-Math.PI / 2), materia('#123f58', 1)); buio.position.set(X(M.lago[0]), -0.022, Z(M.lago[1])); buio.visible = false; gruppo.add(buio)
    const zolle = [], r = dado(77), mz = new THREE.MeshStandardMaterial({ color: '#dff2fb', roughness: 0.3 })
    for (let i = 0; i < 16; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 1.25, z = new THREE.Mesh(new THREE.CylinderGeometry(0.13 + r() * 0.2, 0.12 + r() * 0.2, 0.05, 5 + Math.floor(r() * 3)), mz); z.position.set(X(M.lago[0]) + Math.cos(a) * q, 0, Z(M.lago[1]) + Math.sin(a) * q); z.rotation.y = r() * 6; z.visible = false; zolle.push(z); gruppo.add(z) }
    muovi.push(aperto => { buio.visible = aperto; zolle.forEach((z, i) => { z.visible = aperto; z.position.y = Math.sin(tempo.value * 1.6 + i) * 0.02; z.rotation.x = Math.sin(tempo.value + i) * 0.09 }) })
  }
  return (dt, { rotto = false } = {}) => { tempo.value += dt; for (const f of muovi) f(rotto) }
}
