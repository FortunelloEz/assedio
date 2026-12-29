import ChiudiPartita from '../../ChiudiPartita'
import { STILE_ANNULLA } from '../stile'
import { Btn } from '../ui'

const ROSSO = { ...STILE_ANNULLA, link: 'as-btn as-btn-rosso as-largo' }
/** Il pulsante in fondo alla scheda di una mappa. Se la battaglia aperta è proprio questa, prima di tutto si riprende. */
export default function Comincia({ M, partita, testo, onInizia, onRiprendi }) {
  if (!partita) return <Btn tono="rosso" className="as-largo as-grande" onClick={onInizia}>{testo}</Btn>
  const domanda = `La battaglia aperta (${partita.mappa.nome}) si perde.`
  if (partita.mappa.id !== M.id) return <ChiudiPartita nelPiede testo={`Comincia qui e lascia ${partita.mappa.nome}`} domanda={domanda} si="Sì, comincia" onChiudi={onInizia} stile={ROSSO} />
  return <>
    <Btn tono="rosso" className="as-largo as-grande" onClick={onRiprendi}><span>Riprendi<small>{partita.ondata ? `Ondata ${partita.ondata}` : 'Prima della prima ondata'}</small></span></Btn>
    <ChiudiPartita nelPiede testo="Ricomincia da capo" domanda={domanda} si="Sì, da capo" onChiudi={onInizia} stile={STILE_ANNULLA} />
  </>
}
