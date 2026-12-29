import { GIURAMENTI } from '../dati/giuramenti'
import Icona from '../icone'
import { giuramentiAperti, stelleTutte } from '../progressi'
import { Interruttore, Pagina } from '../ui'

export function Giuramenti({ record, onNav }) {
  const aperti = giuramentiAperti(record), n = stelleTutte(record)
  return (
    <Pagina titolo="Giuramenti" sotto="Se ne portano due in battaglia. Ognuno dà una cosa e ne toglie un’altra." onIndietro={() => onNav('')} indietro="Assedio">
      <ul className="as-giuramenti as-elenco">
        {GIURAMENTI.map(g => { const ok = aperti.includes(g); return <li key={g.id} className={ok ? '' : 'as-ignoto'}><b>{g.nome}</b><span className="as-da">{g.da}</span><span className="as-toglie">{g.toglie}</span>{!ok && <em><Icona n="stella" misura={13} />{n} su {g.stelle}</em>}</li> })}
      </ul>
    </Pagina>
  )
}
const REGOLE = [
  ['mura', 'Difendi il castello', 'Ogni nemico che passa abbatte una o più pietre delle mura. Se le perdi tutte, hai perso la battaglia.'],
  ['oro', 'Torri ai fianchi', 'Tocca un cerchio, scegli una torre e toccala di nuovo. Ogni tipo diverso vicino aggiunge il 12% di danno, fino a tre tipi. Le prime due torri uguali costano il giusto. Dalla terza il prezzo sale, migliorie comprese: alterna i tipi. Guadagni monete a ogni ondata.'],
  ['sposta', 'Squadre sulla strada', 'Fanti, portascudi e tiratori: tocca la strada, oppure «Fanti» quando tocchi un cerchio. Metti fanti o portascudi davanti e tiratori dietro. Elimina in fretta i nemici bloccati, perché col tempo colpiscono più forte. Le squadre in marcia non combattono. I caduti tornano dopo 12 secondi.'],
  ['ondata', 'Leggi chi arriva', 'Tocca un nemico in campo o nella prossima ondata, in basso, per vedere percorso e punti deboli.'],
  ['spada', 'Muovi il Comandante', 'Toccalo, poi tocca la strada. Blocca due nemici alla volta. Può cadere, e torna dopo 18 secondi: se la barra scende, portalo via dalla mischia e si riprende piano.'],
  ['ruota', 'Tira la leva', 'Ponti, chiuse, frane: conta il momento. Dove ce ne sono due funzionano insieme: col ponte alzato si ammassano, e la chiusa o la frana li prende tutti.'],
  ['chiede', 'Il campo cambia', 'Su certe mappe a metà battaglia si apre o si chiude una strada, sempre nello stesso punto. Te lo diciamo un’ondata prima.'],
  ['stella', 'Quattro livelli', 'Al terzo livello scegli un ramo. Poi, a prezzo alto, i maestri lo portano al massimo.'],
  ['feudi', 'Nei feudi si governa', 'Pozzi, granai e meno tasse alzano il consenso. Un villaggio fedele paga, uno ostile manda ribelli. Il Re ne vuole un certo numero entro un’ondata precisa: lo leggi toccando Feudi.'],
  ['oro', 'Chi spende, ruba', 'Ogni opera fa salire la corruzione: meno monete e popolo più arrabbiato. I giudici la abbassano.'],
  ['trappola', 'Trappole', 'Nei feudi: tocca la strada, poi Trappole. La fossa blocca chi ci cade, la pece brucia i gruppi.'],
  ['fuoco', 'La peste', 'Untori e ratti la attaccano alle squadre, che diventano viola e perdono vita. Gli spedalieri la tolgono a chi hanno vicino.'],
  ['spada', 'Alle armi', 'Nei feudi, due volte a battaglia: tocca il Comandante, poi Alle armi. Arrivano sei reclute per due ondate.'],
  ['corno', 'Chiama subito', 'Far partire l’ondata prima paga fino a 14 monete. Con i nemici ancora in campo ne paga 25.'],
  ['fuoco', 'Occhio agli imprevisti', 'Una torre che brucia si spegne toccandola, una squadra offesa pure. Altri aiutano te: carri d’oro, cavalieri, ombre nel cielo.'],
]
export function Regole({ onNav }) {
  return (
    <Pagina titolo="Come si gioca" onIndietro={() => onNav('')} indietro="Assedio">
      <ol className="as-regole">{REGOLE.map(([i, t, d]) => <li key={t}><Icona n={i} misura={24} /><div><h2>{t}</h2><p>{d}</p></div></li>)}</ol>
      <p className="as-nota as-solo-tasti">Da tastiera: 1–6 scelgono la torre, Spazio ferma, Invio chiama l’ondata, C il Comandante, F i feudi, Esc chiude.</p>
    </Pagina>
  )
}
export function Opzioni({ opzioni, onOpzioni, onNav }) {
  const metti = k => x => onOpzioni({ ...opzioni, [k]: x })
  return (
    <Pagina titolo="Opzioni" sotto="Valgono su questo dispositivo." onIndietro={() => onNav('')} indietro="Assedio">
      <div className="as-interruttori">
        <Interruttore nome="Suoni" valore={opzioni.suoni} onCambia={metti('suoni')} />
        <Interruttore nome="Musica" valore={opzioni.musica} onCambia={metti('musica')} />
        <Interruttore nome="Vibrazione" nota="Solo sui telefoni che la fanno" valore={opzioni.vibra} onCambia={metti('vibra')} />
        <Interruttore nome="Meno movimento" nota="Niente scosse, niente volo d’apertura" valore={opzioni.fermo} onCambia={metti('fermo')} />
      </div>
    </Pagina>
  )
}
