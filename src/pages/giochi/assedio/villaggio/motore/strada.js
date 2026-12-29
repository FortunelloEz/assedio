// Curva continua campo -> porta -> villaggio -> castello e percorsi degli omini (senza A*).
import { dove, traccia, verso } from '../../motore/strade'
import { CASTELLO_POS, LOTTI_VILLAGGIO, PORTA_POS, SAGRATO_POS } from './costanti'

const RAMO_A_CAMPO = [[4.5, 0.2], [2.1, 2.2], [1.7, 5.2], [3.8, 7.6], [2.2, 9.8], PORTA_POS]
const RAMO_B_CAMPO = [[4.5, 0.2], [6.9, 2.2], [7.3, 5.2], [5.2, 7.6], [6.8, 9.8], PORTA_POS]
const VIALE_VILLAGGIO = [PORTA_POS, [4.5, 14.0], [3.7, 16.5], [5.2, 19.2], [4.5, 21.8], [4.5, 23.0], CASTELLO_POS]

// Una curva sola per ramo: la coordinata `d` va da 0 (ingresso campo) fino alla porta del castello.
export const STRADE = {
  a: traccia([...RAMO_A_CAMPO, ...VIALE_VILLAGGIO.slice(1)]),
  b: traccia([...RAMO_B_CAMPO, ...VIALE_VILLAGGIO.slice(1)]),
}

export const STRADA_CAMPO_A = traccia(RAMO_A_CAMPO)
export const STRADA_CAMPO_B = traccia(RAMO_B_CAMPO)
export const STRADA_VIALE = traccia(VIALE_VILLAGGIO)

// Distanza scalare `d` alla quale si trova la Porta su ciascun ramo.
export const D_PORTA = {
  a: STRADA_CAMPO_A.lung,
  b: STRADA_CAMPO_B.lung,
}

// Punto del viale più vicino a ciascun lotto esposto: i nemici si fermano lì per saccheggiare.
function puntoPiuVicino(curva, x, y) {
  let migliore = { d: 0, dist: Infinity, x: curva.px[0], y: curva.py[0] }
  for (let i = 0; i < curva.px.length; i++) {
    const dist = Math.hypot(curva.px[i] - x, curva.py[i] - y)
    if (dist < migliore.dist) migliore = { d: i * 0.1, dist, x: curva.px[i], y: curva.py[i] }
  }
  return migliore
}

export const ANCORAGGI_LOTTI = Object.fromEntries(
  LOTTI_VILLAGGIO.map((l) => {
    const p = puntoPiuVicino(STRADA_VIALE, l.x, l.y)
    return [
      l.id,
      {
        dViale: p.d,
        da: { a: D_PORTA.a + p.d, b: D_PORTA.b + p.d },
        ax: p.x,
        ay: p.y,
        dist: p.dist,
      },
    ]
  }),
)

export function posizioneSuStrada(ramo, d) {
  const s = STRADE[ramo] ?? STRADE.a
  return dove(s, Math.max(0, Math.min(s.lung, d)))
}

export function direzioneSuStrada(ramo, d) {
  const s = STRADE[ramo] ?? STRADE.a
  return verso(s, Math.max(0, Math.min(s.lung, d)))
}

export function lunghezzaStrada(ramo) {
  return (STRADE[ramo] ?? STRADE.a).lung
}

// Percorso discreto pulito per un lavoratore tra due punti passando dal viale se serve.
export function camminoLavoratore(x0, y0, x1, y1) {
  return { x: x1, y: y1, dist: Math.hypot(x1 - x0, y1 - y0) }
}

export function posRiposoOmino(i) {
  const ang = (i * 1.15) % (Math.PI * 2)
  const rad = 0.45 + (i % 3) * 0.22
  return {
    x: SAGRATO_POS[0] + Math.cos(ang) * rad,
    y: SAGRATO_POS[1] - 0.15 + Math.sin(ang) * (rad * 0.6),
  }
}

export function posRiservaSoldato(i) {
  const col = (i % 5) - 2
  const riga = Math.floor(i / 5)
  return {
    x: SAGRATO_POS[0] + col * 0.48,
    y: 21.1 - riga * 0.55,
  }
}

export function posLotto(id) {
  const l = LOTTI_VILLAGGIO[id]
  return l ? { x: l.x, y: l.y } : { x: SAGRATO_POS[0], y: SAGRATO_POS[1] }
}
