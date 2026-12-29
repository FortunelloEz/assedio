import { useEffect, useRef, useState } from 'react'

const ATTESA_MS = 350

// Annullare cancella la partita: sempre due tocchi, e la domanda dice cosa si perde.
// Nella home di ogni gioco sta subito sotto «Riprendi», con lo stesso nome dappertutto.
export default function ChiudiPartita({ testo = 'Annulla partita', domanda = 'Si cancella e non si recupera.', si = 'Sì, annulla', onChiudi, stile = {}, nelPiede = false }) {
  const [chiedo, setChiedo] = useState(false)
  const riquadro = useRef(null), da = useRef(0)
  // In fondo alla pagina i due pulsanti finirebbero sotto la barra fissa. Dentro la barra si vedono già.
  useEffect(() => { if (chiedo && !nelPiede) riquadro.current?.scrollIntoView({ block: 'center' }) }, [chiedo, nelPiede])
  if (!chiedo) return <button type="button" className={`${stile.link ?? ''} ${nelPiede ? 'justify-self-center' : ''}`} onClick={() => { da.current = performance.now(); setChiedo(true) }}>{testo}</button>
  // Il secondo colpo di un doppio tocco cadrebbe sul «Sì» appena comparso.
  const conferma = () => { if (performance.now() - da.current < ATTESA_MS) return; setChiedo(false); onChiudi() }
  return (
    <div ref={riquadro} role="group" aria-label={testo} className={stile.riquadro}>
      <p className={stile.domanda}>{domanda}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" className={stile.no} onClick={() => setChiedo(false)}>No, resta</button>
        <button type="button" className={stile.si} onClick={conferma}>{si}</button>
      </div>
    </div>
  )
}
