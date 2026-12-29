import { casataDi } from '../motore/costanti'

export default function Fine({ S, onNuova, onEsci }) {
  const c = casataDi(S.casata)
  const vinta = !!S.fine?.vinta

  return (
    <main className="vl">
      <div className="vl-ingresso">
        <header className="vl-titolo">
          <h1>{vinta ? 'Vittoria' : 'Caduta'}</h1>
          <p>{S.fine?.motivo ?? (vinta ? 'Il regno è tuo.' : 'Il borgo è caduto.')}</p>
        </header>

        <section className="vl-card">
          <div className="vl-riga"><strong>{c.nome}</strong><span>Durata: {Math.floor(S.t)}s</span></div>
          <div className="vl-due" style={{ fontSize: 14 }}>
            <span>Edifici costruiti: <b>{S.stats.edificiCostruiti}</b></span>
            <span>Nemici abbattuti: <b>{S.stats.nemiciAbbattuti}</b></span>
            <span>Razzie respinte: <b>{S.stats.razzieRespinte}</b></span>
            <span>Porte cadute: <b>{S.stats.porteCadute}</b></span>
            <span>Attacchi vinti: <b>{S.stats.attacchiVinti}</b></span>
            <span>Soldati persi: <b>{S.stats.soldatiPersi}</b></span>
            <span>Missioni riuscite: <b>{S.stats.missioniRiuscite}</b></span>
            <span>Eventi scelti: <b>{S.stats.eventiScelti}</b></span>
          </div>
        </section>

        <div className="vl-due">
          <button type="button" className="vl-primario" onClick={onNuova}>Nuova partita</button>
          <button type="button" onClick={onEsci}>Torna ad Assedio</button>
        </div>
      </div>
    </main>
  )
}
