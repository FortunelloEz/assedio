import { useEffect, useRef, useState } from 'react'
import Icona from './icone'
import { giaFatto, ritratto } from './scena/ritratti'

export const Btn = ({ tono = 'ottone', className = '', ...p }) => <button type="button" className={`as-btn as-btn-${tono} ${className}`} {...p} />

/** La miniatura vera, fotografata. Si scatta dopo il primo disegno, così la schermata non aspetta. */
export function Ritratto({ di, alt = '', className = '' }) {
  const [url, setUrl] = useState(() => giaFatto(di) ?? null)
  useEffect(() => {
    let vivo = true
    const id = setTimeout(() => { const u = ritratto(di); if (vivo) setUrl(u) }, giaFatto(di) ? 0 : 30)
    return () => { vivo = false; clearTimeout(id) }
  }, [di])
  return <span className={`as-ritratto ${className}`}>{url ? <img src={url} alt={alt} draggable="false" /> : <span aria-hidden="true" />}</span>
}

export const Stelle = ({ n, su = 3, className = '' }) => (
  <span className={`as-stelle ${className}`} role="img" aria-label={`${n} stelle su ${su}`}>
    {Array.from({ length: su }, (_, i) => <Icona key={i} n="stella" misura={16} className={i < n ? 'as-piena' : 'as-vuota'} />)}
  </span>
)

export function Pagina({ titolo, sotto, onIndietro, indietro = 'Indietro', piede, children, className = '' }) {
  return (
    <main className={`as as-pagina giochi-schermo ${className}`}>
      <div className="as-colonna">
        <button type="button" className="as-indietro" onClick={onIndietro}><Icona n="indietro" misura={16} />{indietro}</button>
        {titolo && <header className="as-testa"><h1 className="as-h1">{titolo}</h1>{sotto && <p className="as-nota">{sotto}</p>}</header>}
        {children}
      </div>
      {piede && <footer className="as-piede"><div className="as-colonna">{piede}</div></footer>}
    </main>
  )
}

export function Foglio({ titolo, onChiudi, children, stretto }) {
  const ref = useRef(null), chiudi = useRef(onChiudi)
  useEffect(() => { chiudi.current = onChiudi })
  useEffect(() => {
    const prima = document.activeElement
    ref.current?.focus({ preventScroll: true })
    const tasto = e => { if (e.key === 'Escape' && chiudi.current) { e.stopPropagation(); chiudi.current() } }
    window.addEventListener('keydown', tasto, true)
    return () => { window.removeEventListener('keydown', tasto, true); prima?.focus?.({ preventScroll: true }) }
  }, [])
  return (
    <div className="as-velo" onClick={e => e.target === e.currentTarget && onChiudi?.()}>
      <section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titolo} className={`as-foglio ${stretto ? 'as-foglio-stretto' : ''}`}>
        <header className="as-foglio-testa"><h2 className="as-h2">{titolo}</h2>{onChiudi && <button type="button" className="as-tondo" onClick={onChiudi} aria-label="Chiudi"><Icona n="chiudi" misura={14} /></button>}</header>
        {children}
      </section>
    </div>
  )
}

export function Interruttore({ nome, nota, valore, onCambia }) {
  return (
    <button type="button" role="switch" aria-checked={valore} className="as-interruttore" onClick={() => onCambia(!valore)}>
      <span><b>{nome}</b>{nota && <small>{nota}</small>}</span><i aria-hidden="true" />
    </button>
  )
}
