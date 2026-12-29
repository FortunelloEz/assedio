import ChiudiPartita from '../../../ChiudiPartita'
import { MODI } from '../../motore/stato'
import { giuramento } from '../../dati/giuramenti'
import { LEVE, spiegaLeva } from '../../motore/leve'
import { STILE_ANNULLA } from '../../stile'
import { Btn, Foglio, Interruttore } from '../../ui'

export default function Sosta({ S, opzioni, onOpzioni, onRiprendi, onEsci, onDaCapo }) {
  return (
    <Foglio titolo={S.mappa.nome} onChiudi={onRiprendi} stretto>
      <p className="as-nota">{[MODI[S.modo].nome, ...S.giuramenti.map(id => giuramento(id).nome)].join(' · ')}</p>
      {S.leve.map((l, i) => <p key={i} className="as-nota"><b>{LEVE[l.tipo].nome}.</b> {spiegaLeva(l.tipo, S.leve)}</p>)}
      <div className="as-interruttori">
        <Interruttore nome="Suoni" valore={opzioni.suoni} onCambia={x => onOpzioni({ ...opzioni, suoni: x })} />
        <Interruttore nome="Musica" valore={opzioni.musica} onCambia={x => onOpzioni({ ...opzioni, musica: x })} />
      </div>
      <Btn className="as-largo" onClick={onRiprendi}>Continua</Btn>
      <Btn tono="legno" className="as-largo" onClick={onEsci}>Esci, la partita resta</Btn>
      <ChiudiPartita testo="Ricomincia da capo" domanda="Torri e ondate fatte fin qui si perdono." si="Sì, da capo" onChiudi={onDaCapo} stile={STILE_ANNULLA} />
    </Foglio>
  )
}
