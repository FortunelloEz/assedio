// Nemici, guardie e Comandante. Una schiera per tipo, disegnata in un colpo solo, con le barre della vita sopra.
import * as THREE from 'three'
import { creaAlone } from './aloni'
import { NEMICI } from '../dati/nemici'
import { UOMO } from '../stile'
import { verso } from '../motore/strade'
import { conPasso } from './decoro'
import { SCALA_MINI, miniatura } from './modelli/miniature'
import { X, Z } from './spazio'

/** Che miniatura ha un uomo della squadra. */
export const miniaturaDi = t => UOMO[`${t?.tipo}${t?.ramo ?? ''}`] ?? UOMO[t?.tipo] ?? 'guardia'
const MAX = 64, MAXB = 110
const ALTE = { stormo: 0.85, viverna: 1.25 }, BARRA = { alfiere: [1.05, 0.55], cinghiale: [1.35, 0.8], viverna: [0.75, 0.9], remuto: [1.6, 0.9], ariete: [0.85, 0.5], testuggine: [0.62, 0.42], stormo: [0.3, 0.26], mastino: [0.45, 0.26], carro: [0.55, 0.36], comandante: [1.12, 0.46], cavalleria: [1.1, 0.42], corazza: [0.95, 0.42], ratto: [0.36, 0.2], velato: [0.98, 0.34], picca: [0.8, 0.34] }
/** Il Cinghiale buttato giù di sella combatte a piedi: è un'altra miniatura. */
const figura = n => (n.fase === 'piedi' ? 'appiedato' : n.miniatura ?? n.tipo)
export function creaSchiere(alto, materia) {
  const gruppo = new THREE.Group(), schiere = new Map(), viste = new Map(), prec = new Map(), morti = []
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color()
  const barG = new THREE.PlaneGeometry(1, 1), vita = new THREE.InstancedBufferAttribute(new Float32Array(MAXB * 2), 2); vita.setUsage(THREE.DynamicDrawUsage); barG.setAttribute('vita', vita)
  const barre = new THREE.InstancedMesh(barG, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'attribute vec2 vita; varying vec2 vU; varying vec2 vV; void main(){ vU=uv; vV=vita; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; varying vec2 vV; void main(){ vec2 d=abs(vU-.5); if(d.x>.485||d.y>.36){ gl_FragColor=vec4(.05,.04,.05,.85); return; } vec3 pieno = vV.y>.5 ? vec3(.36,.85,.5) : mix(vec3(.93,.2,.17), vec3(.98,.76,.3), smoothstep(.25,.8,vV.x)); float k=step((vU.x-.015)/.97,vV.x); gl_FragColor=vec4(mix(vec3(.16,.13,.15),pieno*(.8+.35*vU.y),k),.95); }',
  }), MAXB)
  const gelo = creaAlone('#5fd0ff'), peste = creaAlone('#a13be0')
  barre.frustumCulled = false; barre.renderOrder = 8; gruppo.add(barre, gelo.im, peste.im)
  let nb = 0

  function schiera(tipo) {
    if (!schiere.has(tipo)) {
      const im = new THREE.InstancedMesh(conPasso(miniatura(tipo), MAX), materia, MAX)
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, c.set('#fff')); im.instanceColor.setUsage(THREE.DynamicDrawUsage)
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0
      gruppo.add(im); schiere.set(tipo, im)
    }
    return schiere.get(tipo)
  }
  function posa(tipo, x, y, z, ry, fase, ampia, { rx = 0, rz = 0, tinta = null, k = 1 } = {}) {
    const im = schiera(tipo), i = im.count
    if (i >= MAX) return
    im.count++
    const g = (SCALA_MINI[tipo] ?? 1.3) * k
    im.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(g, g, g)))
    im.setColorAt(i, tinta ? c.setRGB(...tinta) : c.setRGB(1, 1, 1))
    im.geometry.attributes.passo.setXY(i, fase, ampia)
  }
  function barra(x, y, z, larga, quota, nostro, cam) {
    if (nb >= MAXB) return
    barre.setMatrixAt(nb, m.compose(p.set(x, y, z), cam.quaternion, s.set(larga, 0.075, 1)))
    vita.setXY(nb++, Math.max(0, quota), nostro ? 1 : 0)
  }
  const gira = (o, meta, k) => { o.ry += Math.atan2(Math.sin(meta - o.ry), Math.cos(meta - o.ry)) * k }

  // Il motore fa trenta passi al secondo, lo schermo di più: qui si sta fra il passo di prima e quello di adesso.
  const fra = (id, u, a) => { const p0 = prec.get(id); return p0 && Math.hypot(p0[0] - u.x, p0[1] - u.y) < 1 ? [p0[0] + (u.x - p0[0]) * a, p0[1] + (u.y - p0[1]) * a] : [u.x, u.y] }

  // Fermi, guardano da dove arriva il nemico.
  const fronte = (S, t) => { if (!t?.strada) return Math.PI; const v = verso(S.strade[t.strada], t.d); return Math.atan2(-v.x, -v.y) }

  return {
    gruppo,
    /** Da chiamare prima di ogni passo del motore. */
    segna(S) { prec.clear(); for (const n of S.nemici) prec.set(n.id, [n.x, n.y]); for (const u of S.soldati) prec.set(`u${u.id}`, [u.x, u.y]); prec.set('uC', [S.comandante.x, S.comandante.y]) },
    muore(ev) { if (morti.length < 24) morti.push({ tipo: ev.piedi ? 'appiedato' : ev.tipo, x: X(ev.x), z: Z(ev.y), y: alto(ev.x, ev.y) + (ALTE[ev.tipo] ?? 0), t: 0, ry: Math.random() * 6.3, giu: Math.random() < 0.5 ? 1 : -1 }) },
    disegna(S, dt, t, cam, a = 1) {
      for (const im of schiere.values()) im.count = 0
      nb = 0; gelo.inizia(); peste.inizia()
      const vivi = new Set(), k = 1 - Math.exp(-dt * 16), segue = 1 - Math.exp(-dt * 45)
      for (const n of S.nemici) {
        vivi.add(n.id)
        const N = NEMICI[n.tipo], v = verso(S.strade[n.strada], n.d), corsia = N.boss || N.travolge || n.tipo === 'testuggine' ? 0 : ((n.id * 0.618) % 1 - 0.5) * 0.74
        const [nx, ny] = fra(n.id, n, a), tx = X(nx) - v.y * corsia, tz = Z(ny) + v.x * corsia, o = viste.get(n.id) ?? { x: tx, z: tz, ry: Math.atan2(v.x, v.y), f: n.id }
        viste.set(n.id, o)
        o.x += (tx - o.x) * segue; o.z += (tz - o.z) * segue; gira(o, Math.atan2(v.x, v.y), k * 0.6)
        o.f += dt * (N.vola ? (N.boss ? 4 : 13) : n.va ? N.vel * (n.corre ? 1.45 : n.fase === 'carica' ? 3 : 1) * 11 : n.fase === 'fiuta' ? 9 : 0)
        // Abbattuta, scende a terra e poi risale: mai a scatti.
        o.cala = (o.cala ?? 0) + ((n.terra > 0 ? 1 : 0) - (o.cala ?? 0)) * (1 - Math.exp(-dt * 5))
        if (n.sotto) { o.scava = true; continue }
        const terra = alto(o.x + 4.5, o.z + 6.5), lotta = n.preso ? Math.max(0, 1 - Math.abs(n.colpo - 0.85) * 6) : 0
        const salto = N.vola ? Math.sin(t * 2.2 + n.id) * 0.06 : n.va ? Math.abs(Math.sin(o.f)) * 0.022 : 0
        const tinta = n.colpito > 0 ? [2, 1.9, 1.8] : n.fermo > 0 ? [0.6, 1.25, 2] : n.brucia > 0 ? [1.7, 0.95, 0.55] : n.morsa > 0 ? [0.75, 0.95, 1.5] : n.lento > 0 ? [0.55, 1.05, 1.75] : null
        const y = terra + (ALTE[n.tipo] ?? 0) * (1 - o.cala) + salto * (1 - o.cala)
        if (n.giace > 0) { posa(n.tipo, o.x, y + 0.05, o.z, o.ry, 0, 0, { rx: -1.45 * Math.min(1, n.giace * 2, (2.4 - n.giace) * 5), tinta: [0.7, 0.9, 1.1] }); continue }
        if (n.lento > 0 && !N.vola) gelo.sotto(o.x, terra, o.z, Math.min(1, n.lento), N.boss || N.travolge ? 1.7 : 1)
        posa(figura(n), o.x, y, o.z, o.ry, o.f, N.vola ? 1 - o.cala * 0.7 : n.va || n.fase === 'fiuta' ? 0.62 : 0, { rx: lotta * 0.4 + (N.vola ? 0.08 + o.cala * 0.25 : 0) + (n.fase === 'fiuta' ? 0.12 + Math.sin(t * 13) * 0.05 : 0), rz: n.va && !N.vola ? Math.sin(o.f) * 0.05 : 0, tinta })
        if (n.vita < n.vitaMax && !N.boss) { const [h, l] = BARRA[n.tipo] ?? [0.74, 0.36]; barra(o.x, y + h, o.z, l, n.vita / n.vitaMax, false, cam) }
      }
      for (const u of [...S.soldati, S.comandante]) {
        const id = `u${u.id}`
        vivi.add(id)
        if (u.morto > 0) { viste.delete(id); continue }
        const [ux, uy] = fra(id, u, a), tx = X(ux), tz = Z(uy), o = viste.get(id) ?? { x: tx, z: tz, ry: Math.PI, f: 0 }
        viste.set(id, o)
        const capo = u.id === 'C', casa = capo ? null : S.torri.find(q0 => q0.id === u.torre), preda = u.prede[0] && S.nemici.find(n => n.id === u.prede[0])
        o.x += (tx - o.x) * segue; o.z += (tz - o.z) * segue
        gira(o, preda ? Math.atan2(X(preda.x) - o.x, Z(preda.y) - o.z) : u.va ? Math.atan2(u.gx, u.gy) : u.verso && u.colpo > 0 ? Math.atan2(...u.verso) : fronte(S, casa), k * 0.7)
        if (u.va) o.f += dt * 15
        const tipo = capo ? 'comandante' : miniaturaDi(casa)
        const colpo = u.lotta ? Math.max(0, 1 - Math.abs(u.colpo - 0.62) * 7) : 0, y = alto(o.x + 4.5, o.z + 6.5) + (u.va ? Math.abs(Math.sin(o.f)) * 0.025 : 0)
        if (u.peste > 0) peste.sotto(o.x, alto(o.x + 4.5, o.z + 6.5), o.z, 1, 0.95)
        posa(tipo, o.x, y, o.z, o.ry, o.f, u.va ? 0.65 : 0, { rx: colpo * 0.45, k: casa?.liv === 2 ? 1.08 : 1, tinta: u.peste > 0 ? [0.95, 0.5, 1.35] : casa?.offesi > 0 ? [0.55, 0.5, 0.5] : null })
        if (u.vita < u.vitaMax * 0.995) barra(o.x, y + (capo ? 0.95 : 0.72), o.z, capo ? 0.46 : 0.28, u.vita / u.vitaMax, true, cam)
      }
      for (const o of morti) { o.t += dt; const a = Math.min(1, o.t * 4.5), giu = Math.max(0, o.t - 0.9); posa(o.tipo, o.x, Math.max(alto(o.x + 4.5, o.z + 6.5), o.y - (ALTE[o.tipo] ? o.t * 2.6 : 0)) + 0.05 - giu * 0.35, o.z, o.ry, 0, 0, { rx: -1.5 * a * a * o.giu, tinta: [0.5, 0.48, 0.5] }) }
      while (morti.length && morti[0].t > 1.7) morti.shift()
      for (const id of viste.keys()) if (!vivi.has(id)) viste.delete(id)
      for (const im of schiere.values()) { im.visible = im.count > 0; if (!im.count) continue; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.geometry.attributes.passo.needsUpdate = true }
      gelo.finisci(); peste.finisci()
      barre.count = nb; barre.visible = nb > 0; barre.instanceMatrix.needsUpdate = true; vita.needsUpdate = true
    },
    dove: id => viste.get(id),
  }
}
