import { useState } from 'react'
import Minimappa from '../arte/Minimappa'
import { NOTTI } from '../dati/mappe'
import { LEVE, spiegaLeva } from '../motore/leve'
import { giuramentiAperti } from '../progressi'
import { Pagina } from '../ui'
import Comincia from './Comincia'
import SceltaGiuramenti from './SceltaGiuramenti'

export default function Notte({ record, partita, onIndietro, onInizia, onRiprendi }) {
  const [giuramenti, setGiuramenti] = useState([]), [mappa, setMappa] = useState(partita?.mappa.notte ? partita.mappa.id : NOTTI[0].id), M = NOTTI.find(m => m.id === mappa), primato = record[`as_${mappa}`] ?? 0
  const via = () => onInizia({ mappa, modo: 'guerra', giuramenti })
  return (
    <Pagina titolo="Senza alba" sotto={M.dice} onIndietro={onIndietro} indietro="Assedio"
      piede={<Comincia M={M} partita={partita} testo="Accendi i bracieri" onInizia={via} onRiprendi={onRiprendi} />}>
      <div className="as-modi as-parti" role="radiogroup" aria-label="Dove si combatte">{NOTTI.map(m => <button key={m.id} type="button" role="radio" aria-checked={m.id === mappa} onClick={() => setMappa(m.id)}><b>{m.luogo}</b></button>)}</div>
      <div className="as-scheda">
        <Minimappa M={M} />
        <div className="as-scheda-dati">
          <p className="as-record"><b>{primato}</b> {primato === 1 ? 'ondata respinta' : 'ondate respinte'}, il tuo record qui</p>
          <p>Ogni cinque ondate scegli un dono su tre.</p><p>Ogni dieci arriva un grande nemico.</p>
        </div>
      </div>
      {M.leve.map((l, i) => <p key={i} className="as-nota as-leva-nota"><b>{LEVE[l.tipo].nome}.</b> {spiegaLeva(l.tipo, M.leve)}</p>)}
      <SceltaGiuramenti aperti={giuramentiAperti(record)} scelti={giuramenti} onCambia={setGiuramenti} />
    </Pagina>
  )
}
