import { useEffect, useRef, useState } from 'react'
import './dettagli.css'

/**
 * La (i) accanto a una cosa: sullo schermo resta solo quello che serve adesso, il perché e gli esempi stanno qui dentro.
 * Ogni riga è un testo, oppure [chi o che cosa, spiegazione]. Le righe vuote si saltano, e senza righe la (i) non compare.
 */
export default function Dettagli({ titolo, righe }) {
  const [aperto, setAperto] = useState(false)
  const piene = (righe || []).filter(Boolean)
  if (!piene.length) return null
  return (
    <>
      <button type="button" className="gd-i" aria-label={`Spiegami: ${titolo}`} aria-haspopup="dialog" onClick={() => setAperto(true)}>
        <svg fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500" /><path d="M12 11v5.500M12 7.300v.1" /></svg>
      </button>
      {aperto && <Foglio titolo={titolo} righe={piene} onChiuso={() => setAperto(false)} />}
    </>
  )
}

// Esiste solo da aperto: chiuso, i lettori di schermo e le ricerche nella pagina non trovano testo nascosto.
function Foglio({ titolo, righe, onChiuso }) {
  const foglio = useRef(null), testa = useRef(null)
  useEffect(() => {
    const f = foglio.current, prima = document.activeElement
    if (!f.open) f.showModal()
    // Il fuoco andrebbe sul pulsante in fondo, e un foglio lungo si aprirebbe già scorso.
    testa.current.focus()
    f.scrollTop = 0
    return () => prima?.focus?.({ preventScroll: true })
  }, [])
  const chiudi = () => foglio.current.close()
  return (
    <dialog ref={foglio} className="gd-foglio" aria-label={titolo} onClose={onChiuso} onClick={e => { if (e.target === e.currentTarget) chiudi() }}>
      <div className="gd-corpo">
        <h2 ref={testa} tabIndex={-1}>{titolo}</h2>
        {righe.map((r, i) => (Array.isArray(r) ? <p key={i}><b>{r[0]}</b>{r[1].charAt(0).toUpperCase() + r[1].slice(1)}</p> : <p key={i}>{r}</p>))}
        <button type="button" className="gd-chiudi" onClick={chiudi}>Ho capito</button>
      </div>
    </dialog>
  )
}

/** Una cosa e, alla sua destra, la (i) che la spiega. */
export function ConDettagli({ titolo, righe, className = '', children }) {
  return <div className={`gd-riga ${className}`}><div className="gd-cosa">{children}</div><Dettagli titolo={titolo} righe={righe} /></div>
}
