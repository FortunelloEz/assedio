import { nomeDi } from '../dati/torri'
import { chiaveTorre } from '../stile'
import { Ritratto } from '../ui'
import { merito } from './conto'
import { LEVE } from '../motore/leve'

export default function Merito({ S }) {
  const m = merito(S)
  if (!m) return null
  const mai = S.leve.length > 0 && !S.conti.leve
  return (
    <section className="as-merito" aria-label="Chi ha fatto il lavoro">
      {m.torre && <div className="as-passato"><Ritratto di={chiaveTorre(m.torre.t.tipo, m.torre.t.liv, m.torre.t.ramo)} /><p>La migliore: <b>{nomeDi(m.torre.t)}</b>, {m.torre.quota}% dei danni.</p></div>}
      <p className="as-nota as-centro">Comandante {m.capo}%{S.leve.length > 0 && `, leve ${m.leve}%`}{S.conti.combo > 0 && `. Travolti al ponte: ${S.conti.combo} ${S.conti.combo === 1 ? 'volta' : 'volte'}`}{m.trappole > 0 && `, trappole ${m.trappole}%`}.</p>
      {mai && <p className="as-nota as-centro">{S.leve.length > 1 ? 'Leve mai tirate' : 'Leva mai tirata'}: {S.leve.map(l => LEVE[l.tipo].nome.toLowerCase()).join(' e ')}.</p>}
    </section>
  )
}
