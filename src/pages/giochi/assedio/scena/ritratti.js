// I ritratti: la stessa miniatura che sta sul tavolo, fotografata una volta sola per pulsanti e bestiario.
import * as THREE from 'three'
import { creaMateria } from './materia'
import { miniatura } from './modelli/miniature'
import { TRAPPOLE } from './modelli/regno'
import { modelloTorre } from './modelli/torri'

const foto = new Map(), LATO = 168
let studio = null, spegni = 0
function apriStudio() {
  if (studio) return studio
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  r.setSize(LATO, LATO, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15
  const s = new THREE.Scene(), sole = new THREE.DirectionalLight('#ffe9c8', 3.4), dietro = new THREE.DirectionalLight('#8fb8ff', 1.5)
  sole.position.set(-2, 3.4, 3); dietro.position.set(2, 1.5, -3)
  s.add(sole, dietro, new THREE.HemisphereLight('#fff1d8', '#5a4a3c', 1.7))
  return (studio = { r, s, cam: new THREE.PerspectiveCamera(24, 1, 0.1, 30), m: creaMateria() })
}
function scatta(chiave) {
  const { r, s, cam, m } = apriStudio(), g = new THREE.Group(), [che, tipo, liv, ramo] = chiave.split(':')
  if (che === 'torre') {
    const T = modelloTorre(tipo, +liv, ramo || null)
    g.add(new THREE.Mesh(T.fisso, m))
    if (T.mobile) { const o = new THREE.Mesh(T.mobile, m); o.position.set(...T.perno); if (T.gira) o.rotation.y = -0.75; if (T.braccio) { const b = new THREE.Mesh(T.braccio, m); b.position.set(...T.pernoB); o.add(b) } g.add(o) }
    g.rotation.y = 0.45
  } else if (che === 'trappola') { g.add(new THREE.Mesh(TRAPPOLE[tipo]().geo(0), m)); g.rotation.y = 0.5 } else { g.add(new THREE.Mesh(miniatura(tipo), m)); g.rotation.y = tipo === 'viverna' ? -0.75 : 0.55 }
  s.add(g)
  const q = new THREE.Box3().setFromObject(g), c = q.getCenter(new THREE.Vector3()), R = q.getSize(new THREE.Vector3()).length() / 2, d = R / Math.sin(12 * Math.PI / 180) * (che === 'torre' ? 0.86 : 0.8)
  cam.position.set(c.x, c.y + d * 0.42, c.z + d * 0.9); cam.lookAt(c); r.render(s, cam); s.remove(g)
  const png = r.domElement.toDataURL('image/png')
  g.traverse(o => o.geometry?.dispose())
  return png
}
export function ritratto(chiave) {
  if (!foto.has(chiave)) { try { foto.set(chiave, scatta(chiave)) } catch { foto.set(chiave, null) } }
  clearTimeout(spegni)
  // Un telefono regge pochi contesti 3D: quello dello studio si chiude appena non serve.
  spegni = setTimeout(() => { if (!studio) return; studio.m.dispose(); studio.r.dispose(); studio.r.forceContextLoss?.(); studio = null }, 1500)
  return foto.get(chiave)
}
export const giaFatto = chiave => foto.get(chiave)
