// Il campo che cambia a metà battaglia: una nave che attracca, un costone che cede. Si legge dall'ondata, così vale anche per una partita ripresa.
import * as THREE from 'three'
import { dove, stradeDi } from '../motore/strade'
import { pezzo } from './modelli/paese'
import { X, Z } from './spazio'

const SASSI = [[0, 0, 2.5], [-0.32, 0.12, 1.9], [0.3, 0.16, 2], [-0.12, -0.28, 1.8], [0.2, -0.26, 1.7], [0.02, 0.32, 1.6]], ALTI = 5
export function creaCambio(M, S0, alto, materia, P, scuoti) {
  const gruppo = new THREE.Group(), C = M.cambia
  if (!C) return { gruppo, disegna() {} }
  const strade = stradeDi(M), fatto = () => S0.ondata >= C.ondata
  const mesh = nome => { const o = new THREE.Mesh(pezzo(nome), materia); o.castShadow = o.receiveShadow = true; gruppo.add(o); return o }
  /** Un mucchio di massi all'imbocco di una strada: c'è quando `chiusa` dice di sì. */
  const mucchio = (k, chiusa, d) => {
    const p = dove(strade[k], d), pezzi = SASSI.map(([x, y, s], i) => { const o = mesh(M.capitolo === 3 ? 'rocciaN' : 'roccia'); o.position.set(X(p.x + x), 0, Z(p.y + y)); o.scale.setScalar(s); o.rotation.y = i * 1.7; return { o, y: alto(p.x + x, p.y + y), i } })
    return { p, chiusa, pezzi, q: chiusa() ? 1 : 0 }
  }
  const massi = [C.chiude && mucchio(C.chiude, fatto, 2.5), C.apre && !M.mare && mucchio(C.apre, () => !fatto(), 1.1)].filter(Boolean)
  const nave = M.mare && C.apre ? mesh('nave') : null, molo = nave && M.strade[C.apre][0]
  let arrivo = fatto() ? 1 : 0
  if (nave) nave.scale.setScalar(1.7)
  return {
    gruppo,
    disegna(S, dt, t) {
      for (const m of massi) {
        const meta = m.chiusa() ? 1 : 0, prima = m.q
        m.q = meta ? Math.min(1, m.q + dt * 1.6) : Math.max(0, m.q - dt * 0.8)
        // I massi cadono dall'alto quando la strada si chiude, sprofondano quando si apre.
        for (const { o, y, i } of m.pezzi) { const q = Math.min(1, Math.max(0, m.q * 1.5 - i * 0.09)); o.visible = m.q > 0; o.position.y = meta ? y + (1 - q * q) * ALTI : y - (1 - m.q) * 0.8 }
        if (meta && prima < 0.7 && m.q >= 0.7) { scuoti(0.16); P.scoppio(X(m.p.x), alto(m.p.x, m.p.y) + 0.1, Z(m.p.y), 36, { forza: 2.2, su: 1.5, r: 0.26, cresce: 0.35, colore: ['#8d959e', '#eef6fa'], a: 0.6, vita: 1.1, attrito: 2 }) }
      }
      if (!nave) return
      // All'ondata prima la nave è già in vista, a metà strada.
      const meta = S.ondata >= C.ondata ? 1 : S.ondata >= C.ondata - 1 ? 0.45 : 0
      arrivo += (meta - arrivo) * (1 - Math.exp(-dt * 0.9))
      nave.visible = arrivo > 0.02
      nave.position.set(X(molo[0] - 0.55 + (1 - arrivo) * 2.4), -0.06 + Math.sin(t * 1.3) * 0.02, Z(molo[1] - (1 - arrivo) * 2.2)); nave.rotation.y = 0.35 + (1 - arrivo) * 0.8; nave.rotation.z = Math.sin(t * 1.1) * 0.03
    },
  }
}
