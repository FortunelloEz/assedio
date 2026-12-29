// La scena mette insieme i pezzi e traduce i fatti del motore in quello che si vede. Le regole non le conosce.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { luceDi } from '../arte/colori'
import { DT } from '../motore/passo'
import { nuova } from '../motore/stato'
import { stradeDi } from '../motore/strade'
import { creaCambio } from './cambio'
import { creaCamera } from './camera'
import { creaColpi } from './colpi'
import { creaDecoro } from './decoro'
import { creaFeudi } from './feudi'
import { creaInviti } from './inviti'
import { creaLeve } from './leve'
import { creaMateria } from './materia'
import { creaParticelle } from './particelle'
import { GRADINI, creaRitmo } from './ritmo'
import { creaPassaggi } from './passaggi'
import { creaRotte } from './rotte'
import { creaSchiere } from './schiere'
import { BORDO, LX, LY, X, Z, creaTerreno, daX, daZ, lastra } from './spazio'
import { creaTavolo } from './tavolo'
import { creaSuolo } from './terreno'
import { creaTorri } from './torri'
import { creaTrappole } from './trappole'
import { NEMICI } from '../dati/nemici'

// Il gradino trovato vale anche per la battaglia dopo: non si ricomincia ogni volta ad arrancare.
let trovato = 0
export function creaScena(el, { mappa, S = nuova({ mappa: mappa.id }), modo = 'gioco', suTocco, ridotto = false }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const piccolo = Math.min(window.innerWidth, window.innerHeight) < 700, L = luceDi(mappa)
  const piena = Math.min(1.75, window.devicePixelRatio || 1)
  let densita = piena, ombraOgni = 1, giri = 0
  renderer.setPixelRatio(densita)
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = L.buio ? 1.12 : 1.02
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false
  const canvas = renderer.domElement
  canvas.className = 'as-tela'; el.appendChild(canvas)
  const scena = new THREE.Scene(), camera = creaCamera(mappa), A = lastra(mappa), materia = creaMateria(), P = creaParticelle()
  const pmrem = new THREE.PMREMGenerator(renderer), stanza = new RoomEnvironment(), ambiente = pmrem.fromScene(stanza, 0.04)
  scena.environment = ambiente.texture; scena.environmentIntensity = L.buio ? 0.2 : 0.32
  scena.background = new THREE.Color(L.fondo)
  const chiaro = new THREE.Color(L.fondo), bruma = new THREE.Color(L.buio ? '#3a4a63' : '#b9c2c4')
  scena.fog = new THREE.Fog(L.fondo, 30, 60)

  const largo = Math.max(1, A.h / 14.5)
  const sole = new THREE.DirectionalLight(L.sole, L.forza)
  sole.position.set(...L.da).multiplyScalar(1.6); sole.position.z += A.cz; sole.target.position.set(A.cx, 0, A.cz); scena.add(sole.target); sole.castShadow = true
  sole.shadow.mapSize.setScalar(piccolo ? 1536 : 2048)
  Object.assign(sole.shadow.camera, { left: -8.2 * largo, right: 8.2 * largo, top: 8.6 * largo, bottom: -8.6 * largo, near: 1, far: 36 })
  sole.shadow.bias = -0.0005; sole.shadow.normalBias = 0.025; sole.shadow.radius = 3
  scena.add(sole, new THREE.HemisphereLight(L.cielo, L.terra, L.aria))

  // Sul fiume non si cammina sul fondo: si passa sulle assi del ponte, o a filo d'acqua dove c'è il guado.
  const guado = mappa.leve?.some(l => l.tipo === 'diga')
  const calpesta = (x, y) => { const h = T.quota(x, y); return T.fiume && T.dFiume(x, y) < 0.8 && T.dStrada(x, y) < 0.5 ? Math.max(h, guado ? -0.09 : 0.07) : h }
  const T = creaTerreno(mappa), NX = Math.round(A.w * 10) + 1, NY = Math.round(A.h * 10) + 1, ox = BORDO - A.x0, oy = BORDO - A.y0, griglia = new Float32Array(NX * NY)
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) griglia[j * NX + i] = calpesta(i / 10 - ox, j / 10 - oy)
  const alto = (x, y) => { const a = Math.min(NX - 1.01, Math.max(0, (x + ox) * 10)), b = Math.min(NY - 1.01, Math.max(0, (y + oy) * 10)), i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j, k = j * NX + i; return (griglia[k] * (1 - u) + griglia[k + 1] * u) * (1 - w) + (griglia[k + NX] * (1 - u) + griglia[k + NX + 1] * u) * w }
  const suolo = creaSuolo(mappa, T), tavolo = creaTavolo(materia, L, mappa), decoro = creaDecoro(mappa, T, alto, materia)
  const torri = creaTorri(mappa, alto, materia, P), schiere = creaSchiere(alto, materia), colpi = creaColpi(alto, materia, P, torri, schiere)
  const inviti = creaInviti(mappa, torri.quote, ridotto), passaggi = creaPassaggi(alto, materia, P)
  const rotte = creaRotte(stradeDi(mappa), alto, ridotto)
  const leve = creaLeve(S, alto, materia, P, colpi.onda, k => !ridotto && camera.scuoti(k))
  scena.add(suolo.gruppo, tavolo.gruppo, decoro.gruppo, torri.gruppo, schiere.gruppo, colpi.gruppo, leve.gruppo, rotte.punti, inviti.gruppo, passaggi.gruppo, P.punti)
  const feudi = creaFeudi(mappa, alto, materia, P), trappole = creaTrappole(alto, materia, P); scena.add(feudi.gruppo, trappole.gruppo)
  const cambio = creaCambio(mappa, S, alto, materia, P, k => !ridotto && camera.scuoti(k)); scena.add(cambio.gruppo)
  const bracieri = decoro.fuochi.filter((_, i) => i % 3 === 0).slice(0, piccolo ? 3 : 5).map(p => { const l = new THREE.PointLight('#ff9040', 5, 4.2, 1.6); l.position.set(p[0], p[1] + 0.45, p[2]); scena.add(l); return l })
  const segno = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, depthWrite: false, depthTest: false })); segno.renderOrder = 7; segno.visible = false; scena.add(segno)
  // Il segno sotto il Comandante, quando aspetta un ordine.
  const capo = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.33, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd36b', transparent: true, depthWrite: false })); capo.renderOrder = 4; scena.add(capo)

  let t = 0, velo = 0, scelta = null, comanda = false, smontata = false
  const el3 = (x, y, h = 0) => [X(x), alto(x, y) + h, Z(y)]
  const misura = m => { const w = el.clientWidth, h = el.clientHeight; if (w < 2 || h < 2) return; renderer.setSize(w, h, false); P.altezza(h * densita); camera.misura(w, h, m) }
  const osserva = new ResizeObserver(() => misura()); osserva.observe(el)
  misura(); camera.modo(modo, true)
  const finezza = g => {
    const q = GRADINI[g], lato = Math.min(q.ombra, piccolo ? 1536 : 2048)
    trovato = g; giri = 0; ombraOgni = q.ogni; densita = Math.max(Math.min(1, piena), piena * q.punti)
    if (sole.shadow.mapSize.x !== lato && g) { sole.shadow.mapSize.setScalar(lato); sole.shadow.map?.dispose(); sole.shadow.map = null }
    renderer.setPixelRatio(densita); misura()
  }
  const ritmo = creaRitmo(finezza, trovato)
  if (trovato) finezza(trovato)

  const raggio = new THREE.Raycaster(), piano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.1)
  function punto(ev) {
    const r = canvas.getBoundingClientRect(), o = new THREE.Vector3()
    raggio.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera.cam)
    return raggio.ray.intersectPlane(piano, o) ? { x: daX(o.x), y: daZ(o.z), px: ev.clientX - r.left, py: ev.clientY - r.top } : null
  }
  let giu = null
  const premi = e => { giu = [e.clientX, e.clientY] }, lascia = e => { if (!giu || Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) > 18) return; giu = null; const p = punto(e); if (p) suTocco?.(p) }
  canvas.addEventListener('pointerdown', premi); canvas.addEventListener('pointerup', lascia)

  const scoppia = (x, y, n, o, h = 0.25) => P.scoppio(X(x), alto(x, y) + h, Z(y), n, o)
  const FATTI = {
    cade(e) { schiere.muore(e); scoppia(e.x, e.y, e.boss ? 60 : 7, { forza: e.boss ? 2.4 : 0.8, su: e.boss ? 2 : 0.7, r: 0.12, cresce: 0.2, colore: ['#2a2329', '#5b1a22'], a: 0.5, vita: 0.6 }); if (e.oro > 5 || e.boss) scoppia(e.x, e.y, 18, { forza: 1.2, su: 2.4, g: 6, r: 0.07, colore: ['#ffd36b', '#ffb52e'], luce: true, vita: 0.9 }, 0.4); if (e.boss) { if (!ridotto) camera.scuoti(0.2); colpi.onda(...(p => [p[0], p[2], p[1]])(el3(e.x, e.y)), 3, '#ffd98a', 1) } },
    para: e => scoppia(e.x, e.y, 3, { forza: 1.1, su: 0.6, r: 0.045, colore: '#ffe9b0', luce: true, vita: 0.22 }, 0.3),
    spada: e => { if (Math.random() < 0.6) scoppia(e.x, e.y, 2, { forza: 0.9, su: 0.8, r: 0.045, colore: '#fff1c9', luce: true, vita: 0.2 }, 0.32) },
    tira(e) { torri.tira(e.a); if (e.tipo === 'mangano') { const v = torri.vista(e.a); if (v) P.scoppio(v.g.position.x, v.g.position.y + 0.3, v.g.position.z, 4, { forza: 0.4, r: 0.12, cresce: 0.2, colore: '#b9ab95', a: 0.3 }) } },
    schianto(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], e.r * 1.05, e.ramo === 'a' ? '#ffc27a' : '#d8c8aa', 0.4); scoppia(e.x, e.y, 13, { forza: 1.5, su: 1.2, r: 0.17, cresce: 0.3, colore: ['#a08e74', '#c7b796'], a: 0.5, vita: 0.65, attrito: 2 }, 0.05); scoppia(e.x, e.y, 5, { forza: 1.4, su: 2.2, g: 7, r: 0.06, colore: '#5e5346', vita: 0.6 }, 0.1); camera.scuoti(ridotto ? 0 : 0.022) },
    brina(e) { const v = torri.vista(e.a); if (!v) return; torri.tira(e.a); colpi.onda(v.g.position.x, v.g.position.z, v.g.position.y, e.r, e.blocca ? '#f2fdff' : '#7cc7e6', e.blocca ? 0.7 : 0.55); if (e.blocca) P.scoppio(v.g.position.x, v.g.position.y + 0.3, v.g.position.z, 26, { forza: 2.8, su: 0.8, r: 0.09, colore: ['#ffffff', '#bfe6f2'], a: 0.9, vita: 0.6 }) },
    giace: e => scoppia(e.x, e.y, 6, { forza: 0.5, r: 0.1, colore: '#cfe9f2', a: 0.6 }, 0.1),
    risorge: e => scoppia(e.x, e.y, 14, { forza: 0.8, su: 1.8, r: 0.08, colore: ['#8fe8ff', '#ffffff'], luce: true, vita: 0.7 }, 0.1),
    richiamo(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], 2, '#ff5a4a', 0.9) },
    torcia(e) { const v = torri.vista(e.a); if (v) P.scoppio(v.g.position.x, v.g.position.y + 0.5, v.g.position.z, 16, { forza: 0.8, su: 1.4, r: 0.16, colore: ['#ff7a1c', '#ffc046'], luce: true }) },
    soffio(e) { const v = torri.vista(e.a); if (!v) return; const a = el3(e.x, e.y, 1.4), b = v.g.position; for (let i = 0; i < 60; i++) { const k = Math.random(), s = 0.05 + k * 0.4; P.una(a[0] + (b.x - a[0]) * k + (Math.random() - 0.5) * s, a[1] + (b.y + 0.4 - a[1]) * k, a[2] + (b.z - a[2]) * k + (Math.random() - 0.5) * s, { vx: (b.x - a[0]) * 0.8, vy: -0.4, vz: (b.z - a[2]) * 0.8, vita: 0.35 + k * 0.5, r: 0.14 + k * 0.22, colore: Math.random() < 0.5 ? '#ff6a14' : '#ffc046', a: 0.8, luce: true }) } if (!ridotto) camera.scuoti(0.08) },
    fiuta(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], 1.6, '#ff4a2a', 2); scoppia(e.x, e.y, 14, { forza: 0.8, su: 0.6, r: 0.16, cresce: 0.3, colore: '#a08e74', a: 0.5, vita: 0.9 }, 0.05) },
    sprona(e) { scoppia(e.x, e.y, 24, { forza: 1.6, su: 0.9, r: 0.2, cresce: 0.35, colore: ['#a08e74', '#c7b796'], a: 0.55, vita: 0.9 }, 0.05); if (!ridotto) camera.scuoti(0.06) },
    disarcionato(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], 2.2, '#ffd36b', 0.9); scoppia(e.x, e.y, 34, { forza: 2, su: 2, r: 0.18, cresce: 0.3, colore: ['#c7b796', '#ffe9b0'], a: 0.6, vita: 0.9 }, 0.2); if (!ridotto) camera.scuoti(0.16) },
    abbattuta(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], 2.4, '#ffd36b', 1); setTimeout(() => { if (smontata) return; scoppia(e.x, e.y, 40, { forza: 2.4, su: 1.4, r: 0.22, cresce: 0.4, colore: ['#a08e74', '#c7b796'], a: 0.6, vita: 1 }, 0.05); if (!ridotto) camera.scuoti(0.18) }, 380) },
    rialza: e => scoppia(e.x, e.y, 18, { forza: 1.4, su: 0.8, r: 0.18, cresce: 0.3, colore: '#c7b796', a: 0.45 }, 0.1),
    muta(e) { const [x, y] = mappa.leve[e.i].pos, p = el3(x, y); colpi.onda(p[0], p[2], p[1], 1.7, '#8fe8ff', 1.2) },
    libera(e) { const [x, y] = mappa.leve[e.i].pos, p = el3(x, y); colpi.onda(p[0], p[2], p[1], 1.4, '#a8ffcb', 0.8) },
    mirata(e) { const v = torri.vista(e.a); if (v) colpi.onda(v.g.position.x, v.g.position.z, v.g.position.y, 1, '#ff4a2a', 1.8) },
    migliorata(e) { const v = torri.vista(e.a); if (!v) return; colpi.onda(v.g.position.x, v.g.position.z, v.g.position.y, 1.35, '#ffdc69', 0.85); P.scoppio(v.g.position.x, v.g.position.y + 0.4, v.g.position.z, 22, { forza: 0.9, su: 2.2, g: 2.5, r: 0.07, colore: ['#ffd36b', '#fff3c4'], luce: true, vita: 0.9 }) },
    venduta: e => scoppia(e.x, e.y, 18, { forza: 1, r: 0.2, cresce: 0.3, colore: '#b8a488', a: 0.5, vita: 0.8 }, 0.2),
    spento(e) { const v = torri.vista(e.a); if (v) for (let i = 0; i < 8; i++) P.fumo(v.g.position.x + (Math.random() - 0.5) * 0.4, v.g.position.y + 0.5, v.g.position.z + (Math.random() - 0.5) * 0.4, 1.3, '#d9dde0', 0.45) },
    muro(e) { if (!ridotto) { camera.scuoti(0.14); colpi.onda(0, 5.4, 0.35, 1.65, '#ff4a32', 0.55) } scoppia(4.5, 11.7, 26, { forza: 1.8, su: 1.8, r: 0.18, cresce: 0.2, g: 2, colore: ['#8d8474', '#ff8a4a', '#4a4540'], a: 0.7, vita: 0.9 }, 0.4); void e },
    ordine(e) { const p = el3(e.x, e.y); segno.position.set(p[0], p[1] + 0.08, p[2]); segno.t = 0.7; segno.visible = true },
    imprevisto(e) { if (e.tipo === 'ombra') passaggi.vola(); if (e.tipo === 'imboscata') { const p = el3(e.x, e.y); for (let i = 0; i < 4; i++) setTimeout(() => !smontata && colpi.onda(p[0], p[2], p[1], 1.3, '#ff4a3a', 0.9), i * 900) } },
    leva: e => leve.tira(e),
    breccia() { if (!ridotto) camera.scuoti(0.22); const s = mappa.breccia && mappa.strade[mappa.breccia][1]; if (s) { scoppia(s[0] - 1.2, s[1], 40, { forza: 2.4, su: 2, r: 0.26, cresce: 0.4, colore: ['#8d959e', '#eef6fa'], a: 0.7, vita: 1.2 }, 0.3) } },
    perde: e => scoppia(e.x, e.y, 9, { forza: 0.7, r: 0.12, cresce: 0.2, colore: '#c9d8c4', a: 0.5 }),
    torna: e => scoppia(e.x, e.y, 8, { forza: 0.5, su: 1.5, r: 0.07, colore: '#a8ffcb', luce: true }, 0.1),
    opera(e) { const v = mappa.feudi?.[e.f]?.pos ?? [4.5, 11.6]; const p = el3(...v); colpi.onda(p[0], p[2], p[1], 1.3, '#a8ffcb', 0.9); scoppia(v[0], v[1], 14, { forza: 0.9, su: 1.8, g: 2, r: 0.08, colore: ['#ffd36b', '#a8ffcb'], luce: true, vita: 0.9 }, 0.3) },
    legge(e) { for (const f of mappa.feudi) { const p = el3(...f.pos); colpi.onda(p[0], p[2], p[1], 2, e.esito === 'salva' ? '#7dffb0' : '#ff4a32', 1.4) } },
    agguato(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], 1.5, '#ff4a3a', 1.1); scoppia(e.x, e.y, 20, { forza: 1.4, su: 1, r: 0.16, cresce: 0.25, colore: ['#6f7f3a', '#8a6a3a'], a: 0.55, vita: 0.9 }, 0.1) },
    ospiti(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], 1.4, '#7dffb0', 1); scoppia(e.x, e.y, 16, { forza: 0.8, su: 2, g: 2.4, r: 0.07, colore: ['#a8ffcb', '#ffd36b'], luce: true, vita: 0.9 }, 0.2) },
    peste: e => scoppia(e.x, e.y, 10, { forza: 0.6, su: 0.9, r: 0.13, cresce: 0.2, colore: ['#a13be0', '#cf8cff'], a: 0.5, vita: 0.8 }, 0.25),
    trappola: e => scoppia(e.x, e.y, 12, { forza: 0.9, su: 0.8, r: 0.12, cresce: 0.2, colore: '#a08e74', a: 0.5, vita: 0.6 }, 0.05),
    scatta(e) { const p = el3(e.x, e.y); colpi.onda(p[0], p[2], p[1], e.tipo === 'pece' ? 1.1 : 0.6, '#ffb545', 0.5); scoppia(e.x, e.y, e.tipo === 'pece' ? 26 : 8, e.tipo === 'pece' ? { forza: 1.4, su: 1.8, r: 0.18, colore: ['#ff7a1c', '#ffc046'], luce: true, vita: 0.7 } : { forza: 0.9, su: 1.4, g: 4, r: 0.08, colore: ['#a87a4c', '#6b4a2f'], vita: 0.5 }, 0.1) },
    sfonda(e) { scoppia(e.x, e.y, 14, { forza: 1.8, su: 1.2, r: 0.13, cresce: 0.2, colore: e.picche ? ['#ffe9b0', '#ffd36b'] : ['#a08e74', '#c7b796'], a: 0.6, luce: !!e.picche, vita: 0.6 }, 0.2); if (!ridotto) camera.scuoti(0.03) },
    vinta() { if (!ridotto) camera.celebra(); for (let i = 0; i < 5; i++) setTimeout(() => { if (!smontata) scoppia(3.4 + i * 0.55, 11.8, 26, { forza: 1.4, su: 4, g: 3.4, r: 0.09, colore: ['#ffd36b', '#7dffb0', '#fff3c4'], luce: true, vita: 1.6 }, 0.8) }, i * 260) },
    persa() { if (!ridotto) camera.scuoti(0.22); scoppia(4.5, 12, 70, { forza: 2.2, su: 2.6, r: 0.3, cresce: 0.4, colore: ['#3a3432', '#ff6a14', '#6f655a'], a: 0.7, vita: 1.6 }, 0.4) },
  }

  function atmosfera(dt, S) {
    const nebbia = S.breve?.some(b => b.tipo === 'nebbia') || S.evento?.tipo === 'nebbia', gelo = S.breve?.some(b => b.tipo === 'gelata')
    velo += ((nebbia ? 1 : 0) - velo) * Math.min(1, dt * 0.9)
    const d = camera.cam.position.length()
    scena.fog.near = d + 1.5 - velo * (d * 0.62); scena.fog.far = d + 24 - velo * 13
    scena.fog.color.copy(chiaro).lerp(bruma, velo * 0.85); scena.background.copy(scena.fog.color)
    // Pulviscolo al sole, gabbiani no: neve nel terzo capitolo, più fitta con la gelata.
    const quanta = mappa.capitolo === 3 ? (gelo ? 70 : 20) : 3
    if (!ridotto && Math.random() < quanta * dt) P.una((Math.random() - 0.5) * (A.w + 0.5), mappa.capitolo === 3 ? 4.5 : 0.4 + Math.random() * 1.6, A.cz + (Math.random() - 0.5) * (A.h - 0.5), { vx: gelo ? 2.6 : 0.25, vy: mappa.capitolo === 3 ? -0.9 : 0.05, vz: 0.15, vita: 4.5, r: mappa.capitolo === 3 ? 0.055 : 0.04, colore: L.aria3, a: mappa.capitolo === 3 ? 0.8 : 0.4, luce: mappa.capitolo !== 3 })
    for (const [x, y, z, s] of tavolo.fiamme) if (Math.random() < dt * 17) P.una(x, y, z, { vy: 0.5, vita: 0.4, r: 0.21 * s, cresce: -0.32, colore: '#ffb347', a: 0.75, luce: true })
    for (const f of decoro.fuochi) if (Math.random() < dt * 9) P.fiamma(f[0], f[1], f[2], 0.7)
    bracieri.forEach((l, i) => { l.intensity = 5 + Math.sin(t * 9 + i * 2) * 0.7 + Math.sin(t * 21 + i) * 0.5 })
    if (mappa.regno) for (const n of S.nemici) if (NEMICI[n.tipo].peste && Math.random() < dt * (n.tipo === 'untore' ? 9 : 1.2)) { const q0 = Math.random() * 6.3, r0 = Math.random() * NEMICI[n.tipo].peste; P.fumo(X(n.x + Math.cos(q0) * r0), alto(n.x, n.y) + 0.1, Z(n.y + Math.sin(q0) * r0), 0.9, '#a13be0', 0.34) }
    if (mappa.regno) for (const u of S.soldati) if (u.peste > 0 && !(u.morto > 0) && Math.random() < dt * 2.2) P.fumo(X(u.x), alto(u.x, u.y) + 0.45, Z(u.y), 0.7, '#a13be0', 0.4)
    // Il castello mostra le ferite: sotto metà fuma, sotto un quarto brucia.
    const q = S.muraMax ? S.mura / S.muraMax : 1
    if (S.ondata && q < 0.75 && Math.random() < dt * 6) P.fumo(-0.8, 1, 5.8, 1.6)
    if (S.ondata && q < 0.5 && Math.random() < dt * 22) P.fiamma(0.85, 0.75, 5.6, 1.5)
    if (S.ondata && q < 0.25 && Math.random() < dt * 30) P.fiamma(-0.2 + Math.random() * 0.6, 0.8, 5.9, 2)
  }

  return {
    canvas, camera,
    misura: m => misura(m), apri: s => camera.apri(s), modo: (m, s) => camera.modo(m, s),
    rotte: vie => rotte.mostra(vie),
    fatti(ev) { for (const e of ev) FATTI[e.t]?.(e) },
    /** Cosa è scelto adesso: una piazzola, un punto della strada, una torre col suo raggio, o il Comandante in attesa di un ordine. */
    scegli({ tipo = null, minimo = 0, p = null, via = null, raggio: r = 0, colore, comanda: c = false } = {}) {
      torri.anteprima(p, tipo)
      rotte.copri(tipo && r ? { centro: mappa.piazzole[p], r, minimo } : null)
      scelta = p; comanda = c; const [x, y] = via ? [via.x, via.y] : mappa.piazzole[p] ?? []; if (r && x !== undefined) colpi.raggio([X(x), via ? alto(x, y) : torri.quote[p], Z(y)], r, colore); else colpi.raggio(null); if (via) { segno.position.set(...el3(via.x, via.y, 0.08)); segno.t = 99; segno.visible = true } else if (segno.t > 9) { segno.t = 0; segno.visible = false } },
    /** Prima di ogni passo del motore: serve a stare fra un passo e l'altro. */
    segna: S => schiere.segna(S), dove: id => schiere.dove(id), finezza,
    disegna(S, dt, { invita = false, guidaCapo = false, avanzo = DT } = {}) {
      if (smontata || !(dt >= 0)) return
      t += dt
      camera.passo(dt); rotte.passo(dt); suolo.passo(dt, { rotto: leve.rotto }); tavolo.passo(dt); atmosfera(dt, S)
      torri.disegna(S, dt, t); schiere.disegna(S, dt, t, camera.cam, Math.min(1, avanzo / DT)); colpi.disegna(S, dt, t, avanzo < DT ? avanzo : 0); leve.disegna(dt, t); cambio.disegna(S, dt, t); passaggi.disegna(S, dt, t); feudi.disegna(S, dt, t); trappole.disegna(S, dt); P.passo(dt)
      inviti.passo(dt, t, { invita, insegna: invita && !S.ondata && !S.torri.length && S.modo !== 'ferro', scelta, occupate: new Set(S.torri.filter(q => !q.strada).map(q => q.p)) })
      const u = S.comandante, evidenzia = comanda || guidaCapo
      capo.visible = !u.morto; const cp = schiere.dove('uC'); if (cp) capo.position.set(cp.x, alto(cp.x + LX / 2, cp.z + LY / 2) + 0.05, cp.z); capo.material.opacity = evidenzia ? 0.85 + (ridotto ? 0 : Math.sin(t * 7) * 0.15) : 0.38; capo.scale.setScalar(evidenzia ? 1.25 + (ridotto ? 0 : Math.sin(t * 7) * 0.1) : 1)
      if (segno.visible) { if (segno.t < 9) { segno.t -= dt; segno.material.opacity = Math.max(0, segno.t); segno.scale.setScalar(0.5 + segno.t * 0.7); if (segno.t <= 0) segno.visible = false } else { segno.material.opacity = 0.8; segno.scale.setScalar(0.75) } }
      renderer.shadowMap.needsUpdate = giri++ % ombraOgni === 0
      renderer.render(scena, camera.cam)
      // Un telefono che arranca perde nitidezza, non fluidità.
      ritmo.passo(dt)
    },
    schermo(x, y, h = 0) { const v = new THREE.Vector3(...el3(x, y, h)).project(camera.cam); return { x: (v.x + 1) / 2 * el.clientWidth, y: (1 - v.y) / 2 * el.clientHeight } },
    conti: () => ({ chiamate: renderer.info.render.calls, triangoli: renderer.info.render.triangles, densita }),
    smonta() {
      smontata = true
      osserva.disconnect()
      canvas.removeEventListener('pointerdown', premi); canvas.removeEventListener('pointerup', lascia)
      scena.traverse(o => { for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose() } o.dispose?.() })
      // Anche le forme condivise fra una scena e l'altra: finché non si liberano tengono in vita questo renderer. Si ricaricano da sole.
      scena.traverse(o => o.geometry?.dispose())
      ambiente.dispose(); pmrem.dispose(); stanza.dispose?.(); renderer.dispose(); renderer.forceContextLoss?.(); canvas.remove()
    },
  }
}
