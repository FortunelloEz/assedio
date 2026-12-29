import { useMemo, useState } from 'react'
import Minimappa from '../arte/Minimappa'
import { ammesso, giuramento } from '../dati/giuramenti'
import { NEMICI } from '../dati/nemici'
import { TORRI } from '../dati/torri'
import { LEVE, spiegaLeva } from '../motore/leve'
import { leggi } from '../motore/ondate'
import { MODI } from '../motore/stato'
import { ferroDi, giuramentiAperti, stelleDi } from '../progressi'
import { Pagina, Ritratto, Stelle } from '../ui'
import SceltaGiuramenti from './SceltaGiuramenti'
import Comincia from './Comincia'

export default function Mappa({ M, record, partita, onIndietro, onInizia, onRiprendi }) {
  const [modo, setModo] = useState('guerra'), [giuramenti, setGiuramenti] = useState([])
  const n = stelleDi(record, M.id), ferro = ferroDi(record, M.id), aperti = giuramentiAperti(record)
  const chi = useMemo(() => [...new Set(M.ondate.flatMap(o => leggi(o).map(g => g.tipo)))], [M])
  const via = () => onInizia({ mappa: M.id, modo, giuramenti })
  const scegli = k => { setModo(k); setGiuramenti(g => g.filter(id => ammesso(giuramento(id), k))) }
  return (
    <Pagina titolo={M.nome} sotto={M.dice} onIndietro={onIndietro} indietro="La campagna"
      piede={<Comincia M={M} partita={partita} testo="Alla battaglia" onInizia={via} onRiprendi={onRiprendi} />}>
      <div className="as-scheda">
        <Minimappa M={M} />
        <div className="as-scheda-dati">
          <Stelle n={n} />{ferro && <span className="as-ferro-ok">Vittoria in modalità Ferro</span>}
          <p><b>{M.ondate.length}</b> ondate</p><p><b>{M.piazzole.length}</b> piazzole{M.piazzole.some(p => p[2]) && ', due in alto'}</p>
          <p><b>Novità</b> {M.novita}</p>
        </div>
      </div>
      {M.leve?.map((l, i) => <p key={i} className="as-nota as-leva-nota"><b>{LEVE[l.tipo].nome}.</b> {spiegaLeva(l.tipo, M.leve)}</p>)}
      {M.cambia && <p className="as-nota as-leva-nota"><b>{M.cambia.nome}.</b> {M.cambia.prima}</p>}
      {M.scadenza && <p className="as-nota as-leva-nota"><b>Feudi.</b> {M.feudi.length} villaggi da governare. Entro la fine dell’ondata {M.scadenza.ondata} il Re ne vuole {M.scadenza.servono} fedeli.</p>}
      {M.senza && <p className="as-nota as-leva-nota"><b>Qui non puoi costruire:</b> {M.senza.map(t => TORRI[t].nome).join(', ')}.</p>}
      <h2 className="as-h3">Chi arriva</h2>
      <ul className="as-fila">{chi.map(t => <li key={t}><Ritratto di={`mini:${t}`} /><span>{NEMICI[t].nome.replace(/ di Malerba$/, '')}</span></li>)}</ul>
      <h2 className="as-h3">Come la giochi</h2>
      <div className="as-modi" role="radiogroup" aria-label="Difficoltà">
        {Object.entries(MODI).map(([k, d]) => { const no = k === 'ferro' && !n; return <button key={k} type="button" role="radio" aria-checked={modo === k} disabled={no} onClick={() => scegli(k)}><b>{d.nome}</b><small>{no ? 'Prima vincila una volta.' : d.dice}</small></button> })}
      </div>
      <SceltaGiuramenti aperti={aperti} scelti={giuramenti} onCambia={setGiuramenti} modo={modo} />
    </Pagina>
  )
}
