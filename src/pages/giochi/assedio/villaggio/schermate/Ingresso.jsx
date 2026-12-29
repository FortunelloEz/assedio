import { useState } from 'react'
import ChiudiPartita from '../../../ChiudiPartita'
import { CASATE } from '../motore/costanti'

export default function Ingresso({ salvata, onNuova, onRiprendi, onAnnulla, onIndietro }) {
  const [scelta, setScelta] = useState('rovere')
  const [modo, setModo] = useState('normale')
  const casata = CASATE.find((c) => c.id === scelta) ?? CASATE[0]

  return (
    <main className="vl">
      <div className="vl-ingresso">
        <div className="vl-header-min">
          <button type="button" onClick={onIndietro}>‹ Assedio</button>
          <span className="vl-badge">Solo dispositivo</span>
        </div>

        <header className="vl-titolo">
          <h1>Villaggio vivo</h1>
          <p>Dal grano alla spada, dal campo al castello.</p>
        </header>

        {salvata && !salvata.fine && (
          <section className="vl-card">
            <div className="vl-riga">
              <strong>Partita aperta · {CASATE.find((c) => c.id === salvata.casata)?.nome}</strong>
              <small>{Math.floor(salvata.t)}s · {salvata.abitanti.length} ab.</small>
            </div>
            <button type="button" className="vl-primario" onClick={onRiprendi}>Riprendi borgo</button>
            <ChiudiPartita onChiudi={onAnnulla} />
          </section>
        )}

        <section className="vl-card">
          <strong>Scegli la casata</strong>
          <div className="vl-casate">
            {CASATE.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`vl-casata ${scelta === c.id ? 'vl-attivo' : ''}`}
                style={{ borderColor: scelta === c.id ? '#f1c671' : c.colore, background: `linear-gradient(155deg, ${c.scuro}, #21140d)` }}
                onClick={() => setScelta(c.id)}
              >
                <strong>{c.nome}</strong>
                <small>{c.truppa}</small>
                <small>{c.stile}</small>
              </button>
            ))}
          </div>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: '#ead3a7' }}>{casata.sintesi}</p>
        </section>

        <section className="vl-card">
          <strong>Durata</strong>
          <div className="vl-due">
            <button type="button" className={modo === 'normale' ? 'vl-attivo' : ''} onClick={() => setModo('normale')}>
              Normale · 100 egemonia
            </button>
            <button type="button" className={modo === 'breve' ? 'vl-attivo' : ''} onClick={() => setModo('breve')}>
              Breve · 50 egemonia
            </button>
          </div>
        </section>

        <button type="button" className="vl-primario" style={{ minHeight: 50, fontSize: 18 }} disabled={!!salvata && !salvata.fine} onClick={() => onNuova(scelta, modo)}>
          Fonda il borgo ({casata.nome})
        </button>

        <section className="vl-card" style={{ fontSize: 13, color: '#ddc292' }}>
          <span>• Tempo reale con pausa tattica. Nessuna razzia ad app chiusa.</span>
          <span>• Mentre attacchi un rivale, il tuo villaggio resta congelato.</span>
          <span>• Ogni soldato occupa uno slot abitante in meno al lavoro.</span>
        </section>
      </div>
    </main>
  )
}
