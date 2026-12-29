// La carta del regno: quattro terre disegnate a penna e una strada che le attraversa.
import { useMemo } from 'react'
import { CAMPAGNA, CAPITOLI } from '../dati/mappe'
import { dado } from '../motore/dado'
import { aperta, ferroDi, stelleDi } from '../progressi'

const W = 400, H = 356
const LUOGHI = [[78, 92], [196, 132], [314, 118], [212, 268]]
const TERRE = { 1: { carta: '#d8c389', segno: '#4d5a2a', tinta: '#7f8f3f' }, 2: { carta: '#e0cf9f', segno: '#2f5f6d', tinta: '#4f97a6' }, 3: { carta: '#d3d9da', segno: '#41505f', tinta: '#8aa3b8' }, 4: { carta: '#dcb98a', segno: '#6b3f22', tinta: '#b0702f' } }
const pino = (x, y, s) => `M${x} ${y}l${-6 * s} ${11 * s}h${12 * s}zM${x} ${y + 6 * s}l${-7 * s} ${12 * s}h${14 * s}zM${x} ${y + 18 * s}v${5 * s}`
const monte = (x, y, s) => `M${x - 19 * s} ${y + 22 * s}L${x} ${y}l${18 * s} ${22 * s}M${x} ${y}l${-3 * s} ${12 * s}l${7 * s} ${10 * s}M${x + 5 * s} ${y + 6 * s}l${4 * s} ${10 * s}`
const onda = (x, y, s) => `M${x} ${y}q${5 * s} ${-6 * s} ${10 * s} 0t${10 * s} 0t${10 * s} 0`
const casa = (x, y, s) => `M${x - 7 * s} ${y}v${-8 * s}l${7 * s} ${-7 * s}l${7 * s} ${7 * s}v${8 * s}z`

function segni(n) {
  const r = dado(n * 71), lontano = (x, y, q) => LUOGHI.every(([a, b]) => Math.hypot(a - x, b + 12 - y) > q), out = []
  for (let i = 0; i < 260 && out.length < 34; i++) {
    const x = 18 + r() * 364, y = 40 + r() * 296, s = 0.75 + r() * 0.45
    if (!lontano(x, y, 50) || out.some(q => Math.hypot(q.x - x, q.y - y) < 24)) continue
    const d = n === 1 ? (r() < 0.8 ? pino : casa) : n === 2 ? (x > 330 || y > 305 ? onda : r() < 0.6 ? casa : pino) : n === 4 ? (r() < 0.6 ? casa : pino) : r() < 0.68 ? monte : pino
    out.push({ x, y, d: d(x, y, s) })
  }
  return out.map(q => q.d).join('')
}

export default function Regno({ record, attuale, onApri }) {
  const terre = useMemo(() => CAPITOLI.map(c => ({ ...c, ...TERRE[c.n], segni: segni(c.n) })), [])
  return (
    <div className="as-regno">
      {terre.map(c => {
        const mappe = CAMPAGNA.filter(m => m.capitolo === c.n), chiusa = !aperta(record, mappe[0].id)
        return (
          <section key={c.n} className={`as-terra ${chiusa ? 'as-chiusa' : ''}`} style={{ '--carta': c.carta, '--segno': c.segno }} aria-label={c.nome}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <rect width={W} height={H} fill={c.carta} />
              <path d={`M0 0H${W}V${20 + c.n * 4}Q300 60 200 34T0 48z`} fill={c.tinta} opacity=".16" /><path d={`M0 ${H}V290Q120 260 240 310T${W} 282V${H}z`} fill={c.tinta} opacity=".2" />
              <path d={c.segni} fill="none" stroke={c.segno} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity=".62" />
              <path d={`M${c.n === 1 ? 20 : 200} 0C${c.n === 1 ? '30 40 40 70' : '190 40 90 40'} 78 92S150 146 196 132S290 90 314 118S250 256 212 268S205 326 200 ${H}`} fill="none" stroke="#7a2a22" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
            </svg>
            <h2 className="as-terra-nome">{c.nome}</h2>
            {mappe.map((m, i) => {
              const ok = aperta(record, m.id), n = stelleDi(record, m.id), boss = i === 3
              return (
                <button key={m.id} type="button" disabled={!ok} className={`as-luogo ${boss ? 'as-luogo-boss' : ''} ${attuale === m.id ? 'as-qui' : ''} ${n ? 'as-preso' : ''}`} style={{ left: `${LUOGHI[i][0] / W * 100}%`, top: `${LUOGHI[i][1] / H * 100}%` }} onClick={() => onApri(m.id)} aria-label={`${m.nome}, ${ok ? `${n} stelle su 3` : 'chiusa'}`}>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path className="as-luogo-scudo" d="M24 3l17 5v14c0 12-8 19-17 23C15 41 7 34 7 22V8z" />{ok ? <path className="as-luogo-segno" d={boss ? 'M13 17l5.500 5L24 12l5.500 10 5.500-5-2.500 15h-17z' : 'M15 33V17h4v3h3v-3h4v3h3v-3h4v16h-6v-6h-6v6z'} /> : <path className="as-luogo-segno" d="M17 22v-4a7 7 0 0 1 14 0v4h2v12H15V22zm3.500 0h7v-4a3.500 3.500 0 0 0-7 0z" />}</svg>
                  <span className="as-luogo-nome">{m.nome}</span>
                  <span className="as-luogo-stelle" aria-hidden="true">{[0, 1, 2].map(k => <i key={k} className={k < n ? 'as-piena' : ''} />)}{ferroDi(record, m.id) && <b title="Di ferro" />}</span>
                </button>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
