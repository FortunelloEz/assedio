// Scena 3D scolpita per il villaggio vivo (Campo -> Porta -> Villaggio -> Castello) e per l'attacco.
import * as THREE from 'three'
import { C } from '../../arte/colori'
import { creaMateria } from '../../scena/materia'
import { conPasso } from '../../scena/decoro'
import { creaParticelle } from '../../scena/particelle'
import { GRADINI, creaRitmo } from '../../scena/ritmo'
import { forma } from '../../scena/forma'
import {
  CASTELLO_POS,
  LARG,
  LOTTI_VILLAGGIO,
  LUNG,
  PIAZZOLE_CAMPO,
  PORTA_POS,
  casataDi,
} from '../motore/costanti'
import { STRADA_CAMPO_A, STRADA_CAMPO_B, STRADA_VIALE } from '../motore/strada'
import { creaCameraVillaggio } from './cameraVillaggio'
import { modelloVillaggio, pulisciModelli } from './modelli'

const X3 = (x) => x - LARG / 2
const Z3 = (y) => y - LUNG / 2
const MAX_UNI = 48
const MAX_BARRE = 54

const COLORE_CARICO = {
  pane: '#e5be58',
  grano: '#d4a63a',
  legno: '#8f5932',
  pietra: '#b8b0a2',
  ferro: '#8a4a35',
  oro: '#ffcf48',
}

function creaNastroStrada(curva, larg = 0.92) {
  const pos = []
  const idx = []
  const n = curva.px.length
  for (let i = 0; i < n; i++) {
    const i0 = Math.max(0, i - 1)
    const i1 = Math.min(n - 1, i + 1)
    const tx = curva.px[i1] - curva.px[i0]
    const ty = curva.py[i1] - curva.py[i0]
    const l = Math.hypot(tx, ty) || 1
    const nx = (-ty / l) * (larg / 2)
    const ny = (tx / l) * (larg / 2)
    pos.push(X3(curva.px[i] - nx), 0.04, Z3(curva.py[i] - ny))
    pos.push(X3(curva.px[i] + nx), 0.04, Z3(curva.py[i] + ny))
    if (i < n - 1) {
      const k = i * 2
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function creaDecorazioni() {
  const f = forma()
  // Pini sul lato nord e nelle fasce bosco.
  const pini = [
    [0.8, 1.5], [8.2, 1.6], [0.7, 4.5], [8.3, 4.8], [0.8, 8.2], [8.2, 8.4],
    [0.7, 13.0], [8.2, 13.1], [7.8, 14.5], [0.6, 18.8], [1.0, 20.6], [8.3, 21.8],
  ]
  for (const [x, y] of pini) {
    f.gruppo({ x: X3(x), z: Z3(y), s: 0.9 + ((x * 7 + y) % 3) * 0.1 }, (g) => {
      g.cil(0.05, 0.07, 0.25, 5, C.legnoS, { y: 0.12 })
      g.cono(0.28, 0.45, 7, '#355c32', { y: 0.42 })
      g.cono(0.22, 0.42, 7, '#46733b', { y: 0.65 })
      g.cono(0.14, 0.34, 7, '#588642', { y: 0.86 })
    })
  }
  // Rocce vicino ai lotti cava.
  for (const [x, y] of [[8.3, 15.8], [8.1, 16.9], [8.0, 19.8], [7.7, 20.9]]) {
    f.sfera(0.24, C.pietra, { x: X3(x), y: 0.12, z: Z3(y), s: [1.1, 0.7, 1] }, 0)
  }
  // Affioramenti scuri di ferro vicino ai lotti vena.
  for (const [x, y] of [[7.6, 17.8], [7.7, 18.6], [7.2, 22.0]]) {
    f.sfera(0.2, '#6d4132', { x: X3(x), y: 0.11, z: Z3(y), s: [1.2, 0.8, 0.9], metallo: 0.5 }, 0)
  }
  // Prato di grano decorativo attorno ai lotti fertili.
  for (const [x, y] of [[1.4, 13.7], [1.6, 14.6], [0.9, 15.5], [1.5, 22.1]]) {
    f.box(0.55, 0.05, 0.38, '#b59a42', { x: X3(x), y: 0.025, z: Z3(y) })
  }
  return f.geo(0.32, 0.4)
}

function creaMiniCorpo(colore, scudo = false, scala = 1) {
  const f = forma()
  f.cil(0.11 * scala, 0.14 * scala, 0.32 * scala, 7, colore, { y: 0.18 * scala })
  f.sfera(0.095 * scala, C.pelle, { y: 0.41 * scala }, 0)
  f.cono(0.11 * scala, 0.11 * scala, 7, scudo ? C.ferro : C.cuoio, { y: 0.48 * scala })
  if (scudo) f.box(0.18 * scala, 0.24 * scala, 0.04 * scala, C.ferro, { x: 0.11 * scala, y: 0.22 * scala, z: 0.08 * scala, metallo: 0.6 })
  return f.geo(0.25, 0.3)
}

export function creaScenaVillaggio(el, { S, modalita = 'villaggio', suTocco, ridotto = false }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const piena = Math.min(1.65, window.devicePixelRatio || 1)
  let densita = piena
  let ombraOgni = 2
  let giri = 0
  renderer.setPixelRatio(densita)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false

  const canvas = renderer.domElement
  canvas.className = 'vl-tela'
  el.appendChild(canvas)

  const scena = new THREE.Scene()
  scena.background = new THREE.Color('#21150f')
  scena.fog = new THREE.Fog('#21150f', 26, 56)



  const camera = creaCameraVillaggio(modalita === 'attacco' ? 'attacco' : 'villaggio')
  const materia = creaMateria()
  const particelle = creaParticelle()

  // Luci calde medievali.
  const sole = new THREE.DirectionalLight('#ffe4ba', 2.8)
  sole.position.set(-7, 16, 8)
  sole.castShadow = true
  sole.shadow.mapSize.setScalar(1024)
  Object.assign(sole.shadow.camera, { left: -7, right: 7, top: 15, bottom: -15, near: 2, far: 42 })
  sole.shadow.bias = -0.0005
  scena.add(sole, new THREE.HemisphereLight('#fff2dc', '#676344', 1.52))

  // Tavolo di legno e lastra di prato verticale.
  const tavoloMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 62).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#38241a', roughness: 0.72 }),
  )
  tavoloMesh.position.y = -0.58
  tavoloMesh.receiveShadow = true
  scena.add(tavoloMesh)

  const terra = new THREE.Mesh(
    new THREE.BoxGeometry(LARG + 0.6, 0.6, LUNG + 0.6),
    new THREE.MeshStandardMaterial({ color: '#5b8247', roughness: 0.92 }),
  )
  terra.position.y = -0.3
  terra.receiveShadow = true
  scena.add(terra)

  // Fascia del campo leggermente più calda/polverosa per leggere il confine visivo.
  const campoPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(LARG + 0.2, 11.8).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#6b8045', roughness: 0.94 }),
  )
  campoPatch.position.set(0, 0.008, -7.1)
  campoPatch.receiveShadow = true
  scena.add(campoPatch)

  // Piazza ciottolata del villaggio davanti al castello.
  const piazza = new THREE.Mesh(
    new THREE.CircleGeometry(2.3, 24).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#a89a82', roughness: 0.88 }),
  )
  piazza.position.set(0, 0.015, Z3(22.2))
  piazza.receiveShadow = true
  scena.add(piazza)

  // Strade continue esatte dal motore.
  const matStrada = new THREE.MeshStandardMaterial({ color: '#c49d6e', roughness: 0.9 })
  for (const curva of [STRADA_CAMPO_A, STRADA_CAMPO_B, STRADA_VIALE]) {
    const m = new THREE.Mesh(creaNastroStrada(curva, curva === STRADA_VIALE ? 1.0 : 0.86), matStrada)
    m.receiveShadow = true
    scena.add(m)
  }

  // Cornice di legno e ottone attorno alla plancia.
  const corn = forma()
  for (const sx of [-1, 1]) corn.box(0.32, 0.72, LUNG + 1.2, C.legnoS, { x: sx * (LARG / 2 + 0.44), y: -0.22 })
  for (const sz of [-1, 1]) corn.box(LARG + 1.2, 0.72, 0.32, C.legnoS, { z: sz * (LUNG / 2 + 0.44), y: -0.22 })
  const cornMesh = new THREE.Mesh(corn.geo(0.3, 0.2), materia)
  cornMesh.receiveShadow = true
  scena.add(cornMesh)

  // Decorazioni ambientali (bosco, rocce, ferro, campi).
  const decMesh = new THREE.Mesh(creaDecorazioni(), materia)
  decMesh.castShadow = true
  decMesh.receiveShadow = true
  scena.add(decMesh)

  const coloreCasa = casataDi(S.casata).colore
  const coloreRivale = modalita === 'attacco' && S.attacco ? casataDi(S.attacco.rivaleId).colore : coloreCasa

  // Castello principale (sud).
  const castelloMesh = new THREE.Mesh(modelliCastello(coloreRivale), materia)
  castelloMesh.position.set(X3(CASTELLO_POS[0]), 0, Z3(CASTELLO_POS[1]))
  castelloMesh.castShadow = true
  castelloMesh.receiveShadow = true
  scena.add(castelloMesh)

  // Porta del campo (centro).
  const portaGroup = new THREE.Group()
  portaGroup.position.set(X3(PORTA_POS[0]), 0, Z3(PORTA_POS[1]))
  const portaMesh = new THREE.Mesh(modelloVillaggio('porta', coloreRivale).fisso, materia)
  portaMesh.castShadow = true
  portaMesh.receiveShadow = true
  portaGroup.add(portaMesh)
  scena.add(portaGroup)

  function modelliCastello(c) {
    return modelloVillaggio('castello', c).fisso
  }

  // Lotti villaggio e piazzole campo.
  const padGeo = new THREE.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2)
  const ringGeo = new THREE.RingGeometry(0.56, 0.68, 22).rotateX(-Math.PI / 2)
  const lottiView = LOTTI_VILLAGGIO.map((l) => {
    const g = new THREE.Group()
    g.position.set(X3(l.x), 0, Z3(l.y))
    const pad = new THREE.Mesh(
      padGeo,
      new THREE.MeshStandardMaterial({
        color:
          l.zona === 'bosco'
            ? '#527042'
            : l.zona === 'roccia'
              ? '#8f897e'
              : l.zona === 'ferro'
                ? '#78574a'
                : l.zona === 'campo'
                  ? '#9a914b'
                  : '#9c927d',
        roughness: 0.9,
      }),
    )
    pad.position.y = 0.02
    pad.receiveShadow = true
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: '#f1c671', transparent: true, opacity: 0.35 }),
    )
    ring.position.y = 0.035
    g.add(pad, ring)
    scena.add(g)
    return { id: l.id, g, ring, mesh: null, pale: null, chiave: '' }
  })

  const piazzoleView = PIAZZOLE_CAMPO.map((p) => {
    const g = new THREE.Group()
    g.position.set(X3(p.x), 0, Z3(p.y))
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(0.54, 16).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#8f836c', roughness: 0.88 }),
    )
    pad.position.y = 0.02
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.49, 0.6, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.4 }),
    )
    ring.position.y = 0.035
    g.add(pad, ring)
    scena.add(g)
    return { id: p.id, g, ring, mesh: null, chiave: '' }
  })

  // Istanze unità (lavoratori, soldati, nemici, carichi risorse).
  const imLav = new THREE.InstancedMesh(conPasso(creaMiniCorpo('#d9b77c', false, 0.88), MAX_UNI), materia, MAX_UNI)
  const imSol = new THREE.InstancedMesh(conPasso(creaMiniCorpo(coloreCasa, true, 0.98), MAX_UNI), materia, MAX_UNI)
  const imNem = new THREE.InstancedMesh(conPasso(creaMiniCorpo('#9e1f2d', true, 1.0), MAX_UNI), materia, MAX_UNI)
  const imCarico = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), new THREE.MeshStandardMaterial({ roughness: 0.7 }), MAX_UNI)
  const imColpi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffe59c' }), 48)
  const imBarre = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.6, 0.09),
    new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide }),
    MAX_BARRE,
  )
  for (const im of [imLav, imSol, imNem]) {
    im.castShadow = true
    im.frustumCulled = false
    im.count = 0
    scena.add(im)
  }
  for (const im of [imCarico, imColpi, imBarre]) {
    im.frustumCulled = false
    im.count = 0
    scena.add(im)
  }

  scena.add(particelle.punti)

  // Gestione puntatore: 1 dito pan verticale, 2 dita pinch zoom, rotella desktop, tap netto su lotti/piazzole.
  let puntiAttivi = new Map()
  let distPinch = null
  let dragStart = null
  let mosso = false
  const raggio = new THREE.Raycaster()
  const pianoTerra = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

  function colpoSuTerra(clientX, clientY) {
    const rect = canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    raggio.setFromCamera(ndc, camera.cam)
    const out = new THREE.Vector3()
    if (!raggio.ray.intersectPlane(pianoTerra, out)) return null
    return { x: out.x + LARG / 2, y: out.z + LUNG / 2 }
  }

  function gestisciTap(clientX, clientY) {
    if (modalita === 'attacco') return
    const p = colpoSuTerra(clientX, clientY)
    if (!p) return
    let hit = null
    let minD = 1.05
    for (const l of LOTTI_VILLAGGIO) {
      const d = Math.hypot(p.x - l.x, p.y - l.y)
      if (d < minD) {
        minD = d
        hit = { kind: 'lotto', id: l.id }
      }
    }
    for (const t of PIAZZOLE_CAMPO) {
      const d = Math.hypot(p.x - t.x, p.y - t.y)
      if (d < minD) {
        minD = d
        hit = { kind: 'torre', id: t.id }
      }
    }
    if (!hit && Math.hypot(p.x - CASTELLO_POS[0], p.y - CASTELLO_POS[1]) < 1.9) {
      hit = { kind: 'castello', id: 'castello' }
    }
    suTocco?.(hit)
  }

  const onDown = (e) => {
    canvas.setPointerCapture?.(e.pointerId)
    puntiAttivi.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (puntiAttivi.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY }
      mosso = false
    } else if (puntiAttivi.size === 2) {
      const [a, b] = [...puntiAttivi.values()]
      mosso = true
      distPinch = Math.hypot(a.x - b.x, a.y - b.y)
    }
  }
  const onMove = (e) => {
    if (!puntiAttivi.has(e.pointerId)) return
    puntiAttivi.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (puntiAttivi.size === 2) {
      const [a, b] = [...puntiAttivi.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      if (distPinch && d > 20) camera.zoom(distPinch / d)
      distPinch = d
      mosso = true
    } else if (dragStart) {
      const dx = e.clientX - dragStart.lastX
      const dy = e.clientY - dragStart.lastY
      if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 12) mosso = true
      if (mosso) camera.muovi(dx, dy, el.clientHeight)
      dragStart.lastX = e.clientX
      dragStart.lastY = e.clientY
    }
  }
  const onUp = (e) => {
    if (e.type === 'pointerup' && puntiAttivi.size === 1 && !mosso) gestisciTap(e.clientX, e.clientY)
    puntiAttivi.delete(e.pointerId)
    if (puntiAttivi.size < 2) distPinch = null
    if (puntiAttivi.size === 0) dragStart = null
  }
  const onWheel = (e) => {
    e.preventDefault()
    camera.zoom(e.deltaY > 0 ? 1.09 : 0.92)
  }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('wheel', onWheel, { passive: false })

  const finezza = (g) => {
    const q = GRADINI[g]
    ombraOgni = q.ogni
    densita = Math.max(0.75, piena * q.punti)
    renderer.setPixelRatio(densita)
    misura()
  }
  const ritmo = creaRitmo(finezza, 0)

  const misura = (sottoPx = 0) => {
    const w = el.clientWidth
    const h = el.clientHeight
    if (w < 2 || h < 2) return
    renderer.setSize(w, h, false)
    particelle.altezza(h * densita)
    camera.misura(w, h, sottoPx)
  }
  const osserva = new ResizeObserver(() => misura())
  osserva.observe(el)
  misura()

  const mat = new THREE.Matrix4()
  const quat = new THREE.Quaternion()
  const posV = new THREE.Vector3()
  const scaleV = new THREE.Vector3(1, 1, 1)
  const colTmp = new THREE.Color()
  let ultimaFase = 'attacco'
  let smontata = false
  let t = 0
  let ombreSporche = true

  function aggiornaStrutture(st, scelta, dt) {
    // Porta: si abbassa/inclina se rotta.
    const portaHp = modalita === 'attacco' && st.attacco ? st.attacco.portaHp : st.portaHp
    const portaMax = modalita === 'attacco' && st.attacco ? st.attacco.portaMax : st.portaMax
    portaGroup.position.y = portaHp <= 0 ? -0.32 : 0
    portaMesh.scale.y = portaHp <= 0 ? 0.52 : Math.max(0.7, portaHp / Math.max(1, portaMax))

    // Lotti villaggio (solo in modalità villaggio).
    for (const v of lottiView) {
      v.g.visible = modalita !== 'attacco'
      if (modalita === 'attacco') continue
      const l = st.lotti[v.id]
      const chiave = l.tipo ? `${l.pronto ? l.tipo : 'cantiere'}|${l.spento ? 1 : 0}` : ''
      if (chiave !== v.chiave) {
        v.chiave = chiave
        if (v.mesh) {
          v.g.remove(v.mesh)
          v.mesh = null
          v.pale = null
        }
        if (l.tipo) {
          const m = modelloVillaggio(l.pronto ? l.tipo : 'cantiere', coloreCasa)
          const mesh = new THREE.Mesh(m.fisso, materia)
          mesh.castShadow = true
          mesh.receiveShadow = true
          v.g.add(mesh)
          v.mesh = mesh
          if (m.pale) {
            const pale = new THREE.Mesh(m.pale, materia)
            pale.position.set(...m.palePos)
            pale.castShadow = true
            mesh.add(pale)
            v.pale = pale
          }
        }
        ombreSporche = true
      }
      if (v.pale && !l.spento) v.pale.rotation.z -= dt * (l.danneggiato ? 0.9 : 2.1)
      if (v.mesh && l.spento) v.mesh.scale.y = 0.65
      else if (v.mesh) v.mesh.scale.y = 1

      if ((l.spento || l.danneggiato) && !ridotto && Math.random() < dt * 2.4) {
        particelle.fumo(X3(LOTTI_VILLAGGIO[v.id].x), 0.55, Z3(LOTTI_VILLAGGIO[v.id].y), 0.95)
      }

      const sel = scelta?.kind === 'lotto' && scelta.id === v.id
      v.ring.material.color.set(sel ? '#7dffb0' : l.spento ? '#ff6b6b' : '#f1c671')
      v.ring.material.opacity = sel ? 0.95 : l.tipo ? (l.spento ? 0.85 : 0.16) : 0.42 + (ridotto ? 0 : Math.sin(t * 2.5 + v.id) * 0.12)
    }

    // Piazzole campo (mostrano le tue torri o quelle del rivale in attacco!).
    const listaTorri = modalita === 'attacco' && st.attacco ? st.attacco.torri : st.piazzole
    for (let i = 0; i < piazzoleView.length; i++) {
      const v = piazzoleView[i]
      const td = listaTorri[i]
      v.g.visible = modalita !== 'attacco' || !!td
      const chiave = td?.tipo ? `${td.pronto === false ? 'cantiere' : td.tipo}` : ''
      if (chiave !== v.chiave) {
        v.chiave = chiave
        if (v.mesh) {
          v.g.remove(v.mesh)
          v.mesh = null
        }
        if (td?.tipo) {
          const m = modelloVillaggio(td.pronto === false ? 'cantiere' : td.tipo, coloreRivale)
          const mesh = new THREE.Mesh(m.fisso, materia)
          mesh.castShadow = true
          mesh.receiveShadow = true
          v.g.add(mesh)
          v.mesh = mesh
        }
        ombreSporche = true
      }
      const sel = scelta?.kind === 'torre' && scelta.id === v.id
      v.ring.visible = modalita !== 'attacco' || !!td?.tipo
      v.ring.material.color.set(sel ? '#7dffb0' : modalita === 'attacco' ? '#f87171' : '#8fd3ff')
      v.ring.material.opacity = sel ? 0.95 : td?.tipo ? 0.2 : 0.48
    }
  }

  function disegnaUnita(st) {
    let nLav = 0
    let nSol = 0
    let nNem = 0
    let nCar = 0
    let nBar = 0
    let nCol = 0

    if (modalita === 'attacco' && st.attacco) {
      for (const u of st.attacco.inCampo) {
        if (nSol >= MAX_UNI) break
        const bob = Math.abs(Math.sin(t * 9 + u.id)) * 0.05
        mat.compose(posV.set(X3(u.x), bob, Z3(u.y)), quat, scaleV.set(1, 1, 1))
        imSol.setMatrixAt(nSol++, mat)
        if (nBar < MAX_BARRE && u.vita < u.vitaMax) {
          mat.compose(posV.set(X3(u.x), 0.78, Z3(u.y)), camera.cam.quaternion, scaleV.set(Math.max(0.1, u.vita / u.vitaMax), 1, 1))
          imBarre.setMatrixAt(nBar++, mat)
        }
      }
      for (const c of st.attacco.colpi) {
        if (nCol >= 48) break
        const k = Math.min(1, c.t / c.dur)
        const cx = c.x0 + (c.x - c.x0) * k
        const cy = c.y0 + (c.y - c.y0) * k
        mat.compose(posV.set(X3(cx), 0.65 + Math.sin(k * Math.PI) * 0.55, Z3(cy)), quat, scaleV.set(1, 1, 1))
        imColpi.setMatrixAt(nCol++, mat)
      }
    } else {
      for (const a of st.abitanti) {
        if (a.ruolo !== 'lavoratore' || a.inMissione || a.rifugiato || nLav >= MAX_UNI) continue
        const bob = a.stato === 'andata' || a.stato === 'consegna' ? Math.abs(Math.sin(t * 9 + a.id)) * 0.045 : 0
        mat.compose(posV.set(X3(a.x), bob, Z3(a.y)), quat, scaleV.set(1, 1, 1))
        imLav.setMatrixAt(nLav++, mat)
        if (a.porta && nCar < MAX_UNI) {
          mat.compose(posV.set(X3(a.x), 0.56 + bob, Z3(a.y)), quat, scaleV.set(1, 1, 1))
          imCarico.setMatrixAt(nCar, mat)
          imCarico.setColorAt(nCar, colTmp.set(COLORE_CARICO[a.porta] ?? '#f0c36d'))
          nCar++
        }
      }
      for (const u of st.soldati) {
        if (u.inSpedizione || u.vita <= 0 || nSol >= MAX_UNI) continue
        mat.compose(posV.set(X3(u.x), 0, Z3(u.y)), quat, scaleV.set(1, 1, 1))
        imSol.setMatrixAt(nSol++, mat)
      }
      for (const n of st.nemici) {
        if (n.vita <= 0 || nNem >= MAX_UNI) continue
        const bob = n.stato === 'marcia' ? Math.abs(Math.sin(t * 8 + n.id)) * 0.05 : 0
        const s = n.assedio ? 1.4 : 1
        mat.compose(posV.set(X3(n.x), bob, Z3(n.y)), quat, scaleV.set(s, s, s))
        imNem.setMatrixAt(nNem++, mat)
        if (nBar < MAX_BARRE) {
          mat.compose(posV.set(X3(n.x), 0.8 * s, Z3(n.y)), camera.cam.quaternion, scaleV.set(Math.max(0.08, n.vita / n.vitaMax), 1, 1))
          imBarre.setMatrixAt(nBar++, mat)
        }
      }
      for (const c of st.colpi) {
        if (nCol >= 48) break
        const k = Math.min(1, c.t / c.dur)
        const arc = c.tipo === 'trabucco' ? 1.25 : 0.45
        mat.compose(posV.set(X3(c.x), 0.55 + Math.sin(k * Math.PI) * arc, Z3(c.y)), quat, scaleV.set(c.tipo === 'trabucco' ? 1.6 : 0.9, c.tipo === 'trabucco' ? 1.6 : 0.9, c.tipo === 'trabucco' ? 1.6 : 0.9))
        imColpi.setMatrixAt(nCol++, mat)
      }
    }

    imLav.count = nLav
    imSol.count = nSol
    imNem.count = nNem
    imCarico.count = nCar
    imBarre.count = nBar
    imColpi.count = nCol
    for (const im of [imLav, imSol, imNem, imCarico, imBarre, imColpi]) {
      im.instanceMatrix.needsUpdate = true
    }
    if (imCarico.instanceColor) imCarico.instanceColor.needsUpdate = true
  }

  return {
    camera,
    misura,
    vai: (preset, subito = false) => camera.vai(preset, subito),
    fatti(ev) {
      if (!ev?.length || ridotto) return
      for (const e of ev) {
        if (e.t === 'impatto') {
          particelle.scoppio(X3(e.x), 0.25, Z3(e.y), 10, { forza: 1.2, su: 1.1, colore: ['#d6c29d', '#7a6e5c'], vita: 0.5 })
          camera.scuoti(0.05)
        } else if (e.t === 'portaCaduta' || e.t === 'colpoCastello') {
          particelle.scoppio(X3(e.x), 0.65, Z3(e.y), 16, { forza: 1.7, su: 1.6, colore: ['#ffd166', '#b84b2c'], vita: 0.7 })
          camera.scuoti(0.14)
        } else if (e.t === 'nemicoMorto') {
          particelle.scoppio(X3(e.x), 0.3, Z3(e.y), 6, { forza: 0.9, su: 0.8, colore: ['#ffd166', '#3d2c28'], vita: 0.4 })
        }
      }
    },
    disegna(st, dt, scelta = null) {
      if (smontata || !(dt >= 0)) return
      t += dt
      if (modalita === 'attacco' && st.attacco?.inCampo.length) {
        const zona = Math.max(...st.attacco.inCampo.map(u => u.y))
        const fase = zona > 18 ? 'castello' : zona > 9 ? 'porta' : 'attacco'
        if (fase !== ultimaFase) {
          camera.vai(fase)
          ultimaFase = fase
        }
      }
      camera.passo(dt)
      aggiornaStrutture(st, scelta, dt)
      disegnaUnita(st)
      particelle.passo(dt)
      if (ombreSporche || giri % (ombraOgni * 8) === 0) {
        renderer.shadowMap.needsUpdate = true
        ombreSporche = false
      }
      giri++
      renderer.render(scena, camera.cam)
      ritmo.passo(dt)
    },
    conti: () => ({
      chiamate: renderer.info.render.calls,
      triangoli: renderer.info.render.triangles,
      densita,
    }),
    smonta() {
      smontata = true
      osserva.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('wheel', onWheel)
      scena.traverse((o) => {
        for (const m of [o.material].flat()) {
          if (m) {
            m.map?.dispose()
            m.dispose()
          }
        }
        o.geometry?.dispose()
      })
      pulisciModelli()
      renderer.dispose()
      renderer.forceContextLoss?.()
      canvas.remove()
    },
  }
}
