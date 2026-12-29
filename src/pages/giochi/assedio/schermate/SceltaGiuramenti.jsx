import { GIURAMENTI, ammesso, MAX_GIURAMENTI } from '../dati/giuramenti'
import Icona from '../icone'

export default function SceltaGiuramenti({ aperti, scelti, onCambia, modo }) {
  if (!aperti.length) return <p className="as-nota as-spazio"><Icona n="lucchetto" misura={13} /> Con {GIURAMENTI[0].stelle} stelle si apre il primo giuramento: dà una cosa e ne toglie un’altra.</p>
  const tocca = id => onCambia(scelti.includes(id) ? scelti.filter(q => q !== id) : [...scelti, id].slice(-MAX_GIURAMENTI))
  return (
    <>
      <h2 className="as-h3">Giuramenti <small>{scelti.length} su {MAX_GIURAMENTI}</small></h2>
      <div className="as-giuramenti">
        {aperti.map(g => <button key={g.id} type="button" disabled={!ammesso(g, modo)} aria-pressed={scelti.includes(g.id)} onClick={() => tocca(g.id)}><b>{g.nome}</b><span className="as-da">{g.da}</span><span className="as-toglie">{g.toglie}</span>{!ammesso(g, modo) && <small>Non disponibile in modalità Ferro. Le mura hanno un solo punto di resistenza.</small>}</button>)}
      </div>
    </>
  )
}
