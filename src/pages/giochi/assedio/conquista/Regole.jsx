import Dettagli from '../../dettagli/Dettagli'
import { Btn } from '../ui'
import { MISURE } from './misure'

const DETTAGLI = [
  ['Borgo', `hai ${MISURE.posti[0]} posti, che diventano ${MISURE.posti[1]} col Castello e ${MISURE.posti[2]} col Regno. Non puoi costruire tutto.`],
  ['Lavoratori', 'tocca le risorse in alto per spostarli. È gratis.'],
  ['Marce', 'almeno un uomo resta sempre. Chi si è mosso o ha ricevuto rinforzi riparte la stagione dopo.'],
  ['Capitani', 'puoi affidare a loro ogni scontro. Quelli già decisi li risolvono da soli.'],
  ['Sedi', `nessuno può assaltarle prima della stagione ${MISURE.tregua}.`],
  ['Stagione 30', 'se nessuno ha vinto contano i punti, poi le terre collegate a casa.'],
  ['Salvataggio', 'è automatico. Una battaglia a metà si riprende sullo stesso dispositivo, altrove riparte dall’inizio.'],
]
export default function Regole({ p, vai, fai }) {
  const spenta = p.guida === false
  return (
    <section className="cq-scheda cq-regole">
      <div className="cq-riga">
        <h2>Come si gioca</h2>
        <Dettagli titolo="Tutte le regole" righe={DETTAGLI} />
      </div>
      <p>
        <b>Vinci</b> se prendi la Città Vecchia ♛ e la tieni unita a casa con terre tue. Dal turno {MISURE.daStagione} dà un punto a
        stagione: ne servono {MISURE.corona}.
      </p>
      <p>
        <b>Ogni stagione</b> hai tre ordini: costruire, arruolare, esplorare o marciare. Poi muovono i rivali.
      </p>
      <p>
        <b>Sulla carta</b> i numeri sono soldati, il colore dice di chi sono. I cerchi con ? sono da scoprire.
      </p>
      <p>
        <b>Perdi</b> se cade la tua sede.
      </p>
      <Btn onClick={() => vai('mappa')}>Alla carta</Btn>
      <button onClick={() => fai({ tipo: 'guida', attiva: spenta })}>{spenta ? 'Mostra i suggerimenti' : 'Nascondi i suggerimenti'}</button>
    </section>
  )
}
