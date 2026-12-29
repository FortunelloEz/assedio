import { areaDi } from '../dati/mappe/area'

// Il disegno della battaglia prima di giocarla: strade, acqua, piazzole, leve.
const via = p => p.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = p[i - 1], [c, d] = p[i - 2] ?? p[i - 1], [e, f] = p[i + 1] ?? p[i]; return `C${a + (x - c) * 0.17} ${b + (y - d) * 0.17} ${x - (e - a) * 0.17} ${y - (f - b) * 0.17} ${x} ${y}` }).join('')
const TERRA = { 1: ['#7d8c45', '#cda66f'], 2: ['#b9ac66', '#eadcb9'], 3: ['#dbe6ec', '#8d8f90'], 4: ['#8f9049', '#dcbd94'] }
export default function Minimappa({ M }) {
  const [prato, strada] = M.notturna ? ['#5d7290', '#39404d'] : TERRA[M.capitolo]
  const A = areaDi(M), w = A.x1 - A.x0, h = A.y1 - A.y0
  return (
    <svg viewBox={`${A.x0} ${A.y0} ${w} ${h}`} className="as-mini" role="img" aria-label={`Pianta: ${Object.keys(M.strade).length} ${Object.keys(M.strade).length === 1 ? 'strada' : 'strade'}, ${M.piazzole.length} piazzole`}>
      <rect x={A.x0} y={A.y0} width={w} height={h} fill={prato} />
      {M.mare && <path d="M8 0Q7.500 3 8.200 6T7.900 13H9V0z" fill="#3f9db3" />}
      {M.fiume && <path d={via(M.fiume)} fill="none" stroke="#4f97aa" strokeWidth="1.050" />}
      {M.lago && <circle cx={M.lago[0]} cy={M.lago[1]} r={M.lago[2]} fill="#b5dcec" />}
      {Object.entries(M.strade).map(([k, s]) => <path key={k} d={via(s)} fill="none" stroke={strada} strokeWidth={k === M.cambia?.apre ? '.4' : '.7'} strokeDasharray={k === M.cambia?.apre ? '.35 .55' : undefined} strokeLinecap="round" />)}
      {M.piazzole.map(([x, y, alta], i) => <circle key={i} cx={x} cy={y} r={alta ? 0.4 : 0.32} fill="#3a2a1f" stroke="#e0b050" strokeWidth={alta ? 0.16 : 0.09} />)}
      {(M.leve ?? []).map((l, i) => <rect key={i} x={l.pos[0] - 0.28} y={l.pos[1] - 0.28} width=".56" height=".56" transform={`rotate(45 ${l.pos[0]} ${l.pos[1]})`} fill="#b3202f" stroke="#f0e4c8" strokeWidth=".1" />)}
      {(M.feudi ?? []).map(f => <path key={f.nome} d={`M${f.pos[0] - 0.4} ${f.pos[1] + 0.35}v-.45l.4-.4.4.4v.45z`} fill="#f0e4c8" stroke="#6b4429" strokeWidth=".1" />)}
      <path d="M3.500 12.800v-1.200h.4v.3h.4v-.3h.4v.3h.4v-.3h.4v1.200z" fill="#1c5437" stroke="#f0e4c8" strokeWidth=".08" />
    </svg>
  )
}
