// Il tavolo di guerra: legno scuro, cornice intagliata con gli angoli d'ottone, candele, carte e monete. È la stanza in cui si gioca.
import * as THREE from 'three'
import { C } from '../arte/colori'
import { dado } from '../motore/dado'
import { forma } from './forma'
import { lastra } from './spazio'

function venature(base) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), r = dado(9)
  c.width = c.height = 1024
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024)
  for (let a = 0; a < 6; a++) {
    const x0 = a * 170.7
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,210,160'},${0.05 + r() * 0.08})`; g.fillRect(x0, 0, 170.7, 1024)
    for (let i = 0; i < 46; i++) { const x = x0 + r() * 170; g.strokeStyle = `rgba(20,8,2,${0.07 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 1.8; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.006 + i + a) * 7, y); g.stroke() }
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x0 - 1.5, 0, 3, 1024)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
function pergamena() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), r = dado(31)
  c.width = 512; c.height = 360
  g.fillStyle = '#d9c08a'; g.fillRect(0, 0, 512, 360)
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,70,25,${r() * 0.09})`; g.beginPath(); g.arc(r() * 512, r() * 360, 10 + r() * 60, 0, 7); g.fill() }
  g.strokeStyle = '#5b3a1c'; g.lineWidth = 2.5; g.beginPath(); for (let a = 0; a < 6.4; a += 0.16) g.lineTo(250 + Math.cos(a) * (150 + r() * 40), 180 + Math.sin(a) * (95 + r() * 30)); g.stroke()
  g.lineWidth = 1.6; for (let i = 0; i < 22; i++) { const x = 130 + r() * 230, y = 110 + r() * 130; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x, y - 14); g.lineTo(x + 9, y); g.stroke() }
  g.setLineDash([7, 6]); g.strokeStyle = '#8f1f22'; g.lineWidth = 3; g.beginPath(); g.moveTo(120, 130); g.quadraticCurveTo(240, 250, 370, 200); g.stroke()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function creaTavolo(materia, luce, M) {
  const L = lastra(M), gruppo = new THREE.Group(), W = L.w / 2, H = L.h / 2, fiamme = []
  const piano = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: venature(luce.tavolo), roughness: 0.55, metalness: 0.05 }))
  piano.position.y = -1.05; piano.receiveShadow = true; gruppo.add(piano)
  const f = forma(), t = 0.34
  for (const s of [-1, 1]) {
    f.box(W * 2 + t * 2, 0.62, t, C.legnoS, { z: s * (H + t / 2), y: -0.72 }); f.box(t, 0.62, H * 2, C.legnoS, { x: s * (W + t / 2), y: -0.72 })
    f.box(W * 2 + t * 2.3, 0.07, t * 1.25, C.legno, { z: s * (H + t / 2), y: -0.4 }); f.box(t * 1.25, 0.07, H * 2, C.legno, { x: s * (W + t / 2), y: -0.4 })
    f.box(W * 2, 0.03, 0.03, C.ottone, { z: s * (H + t / 2), y: -0.355, metallo: 1 }); f.box(0.03, 0.03, H * 2, C.ottone, { x: s * (W + t / 2), y: -0.355, metallo: 1 })
    for (const q of [-1, 1]) { f.box(0.62, 0.7, 0.62, C.ottone, { x: s * (W + 0.1), z: q * (H + 0.1), y: -0.71, metallo: 1 }); f.cil(0.2, 0.26, 0.1, 10, C.ottone, { x: s * (W + 0.17), z: q * (H + 0.17), y: -0.32, metallo: 1 }); f.sfera(0.13, C.oro, { x: s * (W + 0.17), z: q * (H + 0.17), y: -0.2, metallo: 1 }) }
    // Ruote dentate sui fianchi: è una mappa che si muove, e si vede da cosa.
    for (let i = -2; i <= 2; i++) f.gruppo({ x: s * (W + t + 0.04), z: i * 2.5, y: -0.7, rz: Math.PI / 2 }, g => { const r = i % 2 ? 0.2 : 0.27; g.cil(r, r, 0.07, 18, C.ottone, { metallo: 1 }); for (let k = 0; k < 10; k++) g.box(0.07, 0.07, 0.07, C.ottone, { x: Math.sin(k * 0.628) * (r + 0.02), z: Math.cos(k * 0.628) * (r + 0.02), ry: k * 0.628, metallo: 1 }) })
  }
  const candela = (x, z, h, s = 1) => { f.gruppo({ x, y: -1.05, z, s }, g => { g.cil(0.42, 0.48, 0.07, 14, C.ottone, { y: 0.035, metallo: 1 }); g.cil(0.16, 0.18, h, 10, '#efe3c4', { y: h / 2 + 0.06 }); g.cil(0.19, 0.17, 0.08, 10, '#f7edd2', { y: h * 0.8 }); g.cil(0.012, 0.012, 0.1, 4, C.nero, { y: h + 0.1 }) }); fiamme.push([x, -1.05 + (h + 0.24) * s, z, s]) }
  candela(-W - 1.7, -4.2, 1.5); candela(-W - 2.5, -3.2, 0.9); candela(W + 1.9, 4.4, 1.2); candela(W + 2.2, -5.4, 1.7); candela(-W - 2, 5.6, 1)
  // Monete, pugnale, bussola, cubi di legno delle riserve.
  const r = dado(4)
  for (let i = 0; i < 15; i++) f.cil(0.15, 0.15, 0.035, 12, C.oro, { x: W + 1.6 + r() * 1.3, z: 0.2 + r() * 1.4, y: -1.03 + (i % 4) * 0.036, metallo: 1 })
  f.gruppo({ x: -W - 1.9, y: -0.98, z: 0.9, ry: 0.7 }, g => { g.box(0.09, 0.03, 1.2, C.ferro, { z: 0.55, metallo: 1 }); g.cono(0.05, 0.25, 4, C.ferro, { z: 1.27, rx: 1.57, metallo: 1 }); g.box(0.42, 0.06, 0.08, C.ottone, { z: -0.08, metallo: 1 }); g.cil(0.045, 0.045, 0.4, 7, C.cuoio, { z: -0.3, rx: 1.57 }); g.sfera(0.07, C.oro, { z: -0.53, metallo: 1 }) })
  f.gruppo({ x: W + 2.1, y: -1, z: -2.4 }, g => { g.cil(0.62, 0.66, 0.12, 24, C.ottone, { metallo: 1 }); g.cil(0.53, 0.53, 0.02, 24, C.panna, { y: 0.065 }); g.cono(0.05, 0.44, 4, C.cremisi, { y: 0.09, z: -0.2, rx: -1.57 }); g.cono(0.05, 0.44, 4, C.ferroS, { y: 0.09, z: 0.2, rx: 1.57 }); g.sfera(0.05, C.ottone, { y: 0.09, metallo: 1 }) })
  const cornice = new THREE.Mesh(f.geo(0.25, 0.1), materia); cornice.castShadow = cornice.receiveShadow = true; gruppo.add(cornice)
  const carta = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4, 12, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: pergamena(), roughness: 0.9, side: THREE.DoubleSide })), p = carta.geometry.attributes.position
  for (let i = 0; i < p.count; i++) { const q = Math.abs(p.getX(i)) / 1.7; p.setY(i, q > 0.8 ? (q - 0.8) ** 2 * 9 : 0.012) }
  carta.geometry.computeVertexNormals(); carta.position.set(-W - 2.6, -1.03, -0.9); carta.rotation.y = 0.35; carta.receiveShadow = true; gruppo.add(carta)
  const calda = new THREE.PointLight('#ff9c45', 26, 11, 1.7); calda.position.set(-W - 1.9, 1.1, -3.6)
  const calda2 = new THREE.PointLight('#ff9c45', 20, 10, 1.7); calda2.position.set(W + 1.9, 0.9, 4.2)
  gruppo.add(calda, calda2)
  gruppo.position.set(L.cx, 0, L.cz)
  let q = 0
  return { gruppo, fiamme: fiamme.map(([x, y, z, s]) => [x + L.cx, y, z + L.cz, s]), passo(dt) { q += dt; calda.intensity = 25 + Math.sin(q * 9) * 2 + Math.sin(q * 23) * 1.4; calda2.intensity = 19 + Math.sin(q * 11 + 1) * 1.6 + Math.sin(q * 19) * 1.2 } }
}
