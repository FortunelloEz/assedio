// Le leve in scena: l'argano da toccare e la macchina che cambia la mappa.
import * as THREE from 'three'
import { levaPronta } from '../motore/leve'
import { dove, verso, vicino } from '../motore/strade'
import { MACCHINE, argano, ruota } from './modelli/leve'
import { creaRulli } from './rulli'
import { X, Z } from './spazio'

export function creaLeve(S, alto, materia, P, onda, scuoti) {
  const gruppo = new THREE.Group(), mesh = g => { const o = new THREE.Mesh(g, materia); o.castShadow = o.receiveShadow = true; return o }
  const G = { a: argano(), r: ruota() }
  const viste = S.leve.map(l => {
    const [px, py] = l.pos, grossa = ['frana', 'balista', 'tronchi', 'botti'].includes(l.tipo), base = new THREE.Group(), r = mesh(G.r), M = MACCHINE[l.tipo]()
    base.position.set(X(px), alto(px, py), Z(py))
    const macchina = new THREE.Group(), mob = mesh(M.mobile)
    macchina.add(mesh(M.fermo), mob); mob.position.set(...M.perno)
    if (grossa) { macchina.position.copy(base.position); r.visible = false; if (l.tipo === 'tronchi' || l.tipo === 'botti') macchina.rotation.y = Math.atan2(l.punto[0] - px, l.punto[1] - py) } else { base.add(mesh(G.a)); r.position.y = 0.42; base.add(r) }
    // Ponte e cancello stanno di traverso alla strada; il cancello sul ramo che chiude, poco dopo il bivio.
    if (!grossa) {
      const k = l.tipo === 'cancello' ? l.da[0] : Object.keys(S.mappa.strade).find(q => vicino(S.strade[q], ...l.punto).lontano < 0.4), s = S.strade[k], v0 = vicino(s, ...l.punto)
      if (l.tipo === 'diga') { const f = l.punto; macchina.position.set(X(f[0] - 1.05), alto(f[0] - 1.05, f[1] + 0.05) + 0.06, Z(f[1])); macchina.rotation.y = Math.PI / 2 } else if (l.tipo === 'ghiaccio') { macchina.position.set(X(l.punto[0] + 0.75), alto(l.punto[0] + 0.75, l.punto[1] - 1.7), Z(l.punto[1] - 1.7)) } else { const d = v0.d + (l.tipo === 'cancello' ? 1.15 : 0), p = dove(s, d), v = verso(s, d); macchina.position.set(X(p.x), alto(p.x, p.y), Z(p.y)); macchina.rotation.y = Math.atan2(v.x, v.y) }
    }
    const anello = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40, 1, 0, Math.PI * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd36b', transparent: true, depthWrite: false }))
    anello.position.set(X(px), alto(px, py) + 0.07, Z(py)); anello.renderOrder = 4; if (grossa) anello.scale.setScalar(1.35)
    gruppo.add(base, macchina, anello)
    return { l, base, r, macchina, mob, M, anello, giro: 0, apre: l.attiva > 0 ? 1 : 0, zolla: 0 }
  })
  const rulli = creaRulli(S.leve, alto, materia, P)
  gruppo.add(rulli.gruppo)
  return {
    gruppo,
    tira(ev) {
      const v = viste[ev.i], [x, y] = v.l.punto, gx = X(x), gz = Z(y), gy = alto(x, y)
      v.giro = 1
      if (ev.fermi > 2) onda(gx, gz, gy, 2.4, '#ffd36b', 1)
      if (ev.tipo === 'tronchi' || ev.tipo === 'botti') { v.zolla = 1; rulli.parte(ev.i); scuoti(0.1) }
      if (ev.tipo === 'frana') { v.zolla = 1; scuoti(0.16); for (let i = 0; i < 26; i++) P.una(gx + (Math.random() - 0.5) * 1.8, gy + 2.2 + Math.random() * 1.6, gz + (Math.random() - 0.5) * 1.4, { vy: -3 - Math.random() * 3, g: 6, vita: 0.55 + Math.random() * 0.3, r: 0.2 + Math.random() * 0.22, colore: i % 3 ? '#8d959e' : '#eef6fa', a: 1 }); setTimeout(() => { onda(gx, gz, gy, 1.5, '#cfd8e0', 0.6); P.scoppio(gx, gy + 0.1, gz, 30, { forza: 2.2, su: 1.4, r: 0.24, cresce: 0.3, colore: ['#c9d0d6', '#ffffff'], a: 0.55, vita: 1, attrito: 2 }) }, 330) }
      if (ev.tipo === 'diga') { v.zolla = 1; scuoti(0.06); onda(gx, gz, gy, 1.8, '#9fe0f0', 0.9) }
      if (ev.tipo === 'ghiaccio') { scuoti(0.14); onda(gx, gz, gy, 1.9, '#e6faff', 0.8); P.scoppio(gx, gy + 0.05, gz, 46, { forza: 2, su: 2.4, r: 0.13, g: 5, colore: ['#ffffff', '#bfe6f2', '#4f8fb0'], a: 0.95, vita: 0.9 }) }
      if (ev.tipo === 'balista' && ev.bersaglio) { v.zolla = 1; const b = ev.bersaglio, a = v.macchina.position, tx = X(b[0]), tz = Z(b[1]), ty = alto(...b) + 0.9; v.mob.rotation.y = -Math.atan2(tz - a.z, tx - a.x); for (let i = 0; i < 26; i++) { const k = i / 26; P.una(a.x + (tx - a.x) * k, a.y + 0.6 + (ty - a.y - 0.6) * k, a.z + (tz - a.z) * k, { vita: 0.18 + k * 0.4, r: 0.13, cresce: -0.1, colore: '#ffe9b8', a: 0.9, luce: true }) } P.scoppio(tx, ty, tz, 22, { forza: 2.2, r: 0.1, colore: ['#ffd36b', '#ffffff'], luce: true, vita: 0.5, g: 3 }); scuoti(0.1) }
    },
    disegna(dt, t) {
      rulli.passo(dt)
      for (const v of viste) {
        const { l } = v, pronta = levaPronta(l), attiva = l.attiva > 0
        v.giro = Math.max(0, v.giro - dt * 1.1); v.r.rotation.y += dt * v.giro * 12
        const q = pronta ? 1 : 1 - l.pronta / (l.piena || 1)
        v.anello.geometry.setDrawRange(0, Math.max(0, Math.floor(40 * q)) * 6)
        v.anello.material.color.set(l.muta > 0 ? '#7fdcff' : attiva ? '#ff8a4a' : pronta ? '#ffd36b' : '#8f8a80'); v.anello.material.opacity = pronta ? 0.65 + Math.sin(t * 3.4) * 0.3 : 0.55
        if (l.muta > 0 && Math.random() < dt * 14) P.una(v.base.position.x + (Math.random() - 0.5) * 0.7, v.base.position.y + 0.1 + Math.random() * 0.7, v.base.position.z + (Math.random() - 0.5) * 0.7, { vy: 0.35, vita: 0.9, r: 0.09, colore: ['#8fe8ff', '#ffffff'][Math.random() < 0.5 ? 0 : 1], luce: true, a: 0.8 })
        const meta = +attiva
        v.apre += (meta - v.apre) * (1 - Math.exp(-dt * 7))
        if (l.tipo === 'ponte') v.mob.rotation.x = v.apre * 1.35
        if (l.tipo === 'cancello') v.mob.position.y = v.M.perno[1] - v.apre * 0.4 + 0.02
        if (l.tipo === 'diga') { v.mob.position.y = v.M.perno[1] + v.apre * 0.3; if (attiva) for (let i = 0; i < 4; i++) P.una(v.macchina.position.x + Math.random() * 0.5, 0.02 + Math.random() * 0.12, v.macchina.position.z + (Math.random() - 0.5) * 0.9, { vx: 2 + Math.random() * 1.4, vy: Math.random() * 0.8, g: 2.4, vita: 0.75, r: 0.17, cresce: 0.12, colore: Math.random() < 0.4 ? '#ffffff' : '#7fc6d8', a: 0.75 }) }
        if (l.tipo === 'ghiaccio') v.mob.rotation.x = attiva ? Math.sin(t * 5) * 0.2 : Math.sin(t) * 0.05
        if (l.tipo === 'tronchi' || l.tipo === 'botti') v.mob.visible = pronta || q > 0.6
        if (l.tipo === 'frana') { v.zolla = Math.max(0, v.zolla - dt / 14); v.mob.visible = v.zolla < 0.4; const k = pronta ? 1 : 0.55 + q * 0.45; v.mob.scale.setScalar(k) }
      }
    },
    get rotto() { return S.leve.some(l => l.tipo === 'ghiaccio' && l.attiva > 0) },
  }
}
