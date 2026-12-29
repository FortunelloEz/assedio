import { useEffect } from 'react'
import Regno from '../arte/Regno'
import Icona from '../icone'
import { STELLE_MAX, prossima, sigilli, stelleTutte } from '../progressi'
import { Pagina } from '../ui'

export default function Campagna({ record, onNav }) {
  const qui = prossima(record)?.id
  useEffect(() => { document.querySelector('.as-qui')?.scrollIntoView?.({ block: 'center' }) }, [])
  return (
    <Pagina titolo="La campagna" onIndietro={() => onNav('')} indietro="Assedio" className="as-campagna">
      <p className="as-bilancio"><span><Icona n="stella" misura={16} />{stelleTutte(record)} su {STELLE_MAX}</span><span><Icona n="sigillo" misura={16} />{sigilli(record)} di ferro</span></p>
      <Regno record={record} attuale={qui} onApri={id => onNav(`campagna/${id}`)} />
    </Pagina>
  )
}
