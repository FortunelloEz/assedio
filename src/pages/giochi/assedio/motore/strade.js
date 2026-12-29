// Una strada è una curva campionata a passo fisso: i nemici hanno una coordinata sola, quanto ne hanno percorsa.
const PASSO = 0.1

function curva(p) {
  const out = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t, T = 0.42
      const h = j => {
        const m1 = (c[j] - a[j]) * T, m2 = (d[j] - b[j]) * T
        return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[j] + (t3 - t2) * m2
      }
      out.push([h(0), h(1)])
    }
  }
  out.push([...p[p.length - 1]])
  return out
}

export function traccia(punti) {
  const fitti = curva(punti), px = [fitti[0][0]], py = [fitti[0][1]]
  let resto = PASSO
  for (let i = 1; i < fitti.length; i++) {
    let [ax, ay] = fitti[i - 1]
    const [bx, by] = fitti[i]
    let d = Math.hypot(bx - ax, by - ay)
    while (d >= resto) {
      const t = resto / d
      ax += (bx - ax) * t; ay += (by - ay) * t
      px.push(ax); py.push(ay)
      d -= resto; resto = PASSO
    }
    resto -= d
  }
  return { px, py, lung: (px.length - 1) * PASSO }
}

export function dove(s, d) {
  const q = Math.min(s.px.length - 1.001, Math.max(0, d / PASSO)), i = Math.floor(q), t = q - i
  return { x: s.px[i] + (s.px[i + 1] - s.px[i]) * t, y: s.py[i] + (s.py[i + 1] - s.py[i]) * t }
}
export function verso(s, d) {
  const i = Math.min(s.px.length - 3, Math.max(0, Math.floor(d / PASSO))), x = s.px[i + 2] - s.px[i], y = s.py[i + 2] - s.py[i], l = Math.hypot(x, y) || 1
  return { x: x / l, y: y / l }
}
/** Il punto della strada più vicino: quanto è lontano e a che distanza dall'ingresso. */
export function vicino(s, x, y) {
  let m = Infinity, k = 0
  for (let i = 0; i < s.px.length; i++) { const q = (s.px[i] - x) ** 2 + (s.py[i] - y) ** 2; if (q < m) { m = q; k = i } }
  return { lontano: Math.sqrt(m), d: k * PASSO, x: s.px[k], y: s.py[k] }
}
const pronte = new WeakMap()
/** Tutte le strade di una mappa, più le rotte in volo: «a^» va dritta dall'ingresso al castello. */
export function stradeDi(mappa) {
  if (pronte.has(mappa)) return pronte.get(mappa)
  const out = {}
  for (const [k, p] of Object.entries(mappa.strade)) {
    out[k] = traccia(p)
    const a = p[0], b = p[p.length - 1], lato = a[0] < 4.5 ? 1 : -1
    out[`${k}^`] = traccia([a, [(a[0] + b[0]) / 2 + lato * 1.1, (a[1] + b[1]) / 2], b])
  }
  pronte.set(mappa, out)
  return out
}
export function sullaStrada(mappa, x, y) {
  let m = null
  for (const k of Object.keys(mappa.strade)) { const v = vicino(stradeDi(mappa)[k], x, y); if (!m || v.lontano < m.lontano) m = { ...v, strada: k } }
  return m
}
