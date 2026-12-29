// Le frasi che compaiono sulla mappa. Poche, brevi, una alla volta: vince la più importante.
import { IMPREVISTI } from '../../dati/imprevisti'
import { LEVE } from '../../motore/leve'
import { NEMICI, maiuscola, rimedi } from '../../dati/nemici'
import { vietate } from '../../motore/stato'

const OSPITI = {
  reclute: { titolo: 'Alle armi!', dice: 'Sei reclute, per due ondate' },
  masnada: { titolo: 'I briganti sono con noi', dice: 'Hai pagato, e stavolta sono venuti' },
  scorta: { titolo: 'La scorta del Re', dice: 'Due guardie reali, per tre ondate' },
  convertiti: { titolo: 'Hanno cambiato parte', dice: 'Metà dei Velati combatte per noi' },
}
const FERMANO = ['ponte', 'diga', 'frana', 'tronchi', 'botti']
export function avviso(e, S) {
  if (e.t === 'imprevisto') return { titolo: IMPREVISTI[e.tipo].nome, dice: IMPREVISTI[e.tipo].dice, tono: IMPREVISTI[e.tipo].aiuta ? 'oro' : 'rosso', peso: 3, ms: 3400 }
  if (e.t === 'breccia') return { titolo: 'Una breccia!', dice: 'I nemici passano anche dal fianco', tono: 'rosso', peso: 4, ms: 3800 }
  if (e.t === 'legge') return e.esito === 'salva' ? { titolo: 'Il Re è contento', dice: '+130 monete e due pietre di mura', tono: 'oro', peso: 5, ms: 4200 } : { titolo: 'Il Re si è stancato', dice: 'Da ora entrano meno monete', tono: 'rosso', peso: 5, ms: 4200 }
  if (e.t === 'agguato') return e.tipo === 'ribelle' ? { titolo: 'Ribelli dal bosco!', dice: 'Escono a metà strada, da un feudo ostile', tono: 'rosso', peso: 3, ms: 3000 } : { titolo: 'Briganti!', dice: 'Non li hai pagati, e sono venuti a dirlo', tono: 'rosso', peso: 3, ms: 3000 }
  if (e.t === 'ospiti') return { ...OSPITI[e.tipo], tono: 'verde', peso: 3, ms: 3000 }
  if (e.t === 'peste' && e.prima) return { titolo: 'La peste!', dice: vietate(S).includes('spedalieri') ? 'I viola sono malati: uccidi chi la porta' : 'I viola sono malati: servono spedalieri vicino', tono: 'rosso', peso: 3, ms: 3000 }
  if (e.t === 'cambia') return { titolo: S.mappa.cambia.nome, dice: S.mappa.cambia.dice, tono: 'rosso', peso: 5, ms: 4200 }
  if (e.t === 'fiuta') return { titolo: 'Il Cinghiale raspa', dice: S.leve.some(l => FERMANO.includes(l.tipo)) ? 'Sta per caricare: prendilo con una leva' : 'Sta per caricare: travolge le squadre', tono: 'rosso', peso: 4, ms: 2600 }
  if (e.t === 'disarcionato') return { titolo: 'Giù di sella!', dice: 'Ora è a piedi, e quasi senza corazza', tono: 'oro', peso: 5, ms: 3200 }
  if (e.t === 'mirata') return S.leve.some(l => l.tipo === 'balista') ? { titolo: 'Prende fiato', dice: 'La balista, adesso!', tono: 'rosso', peso: 4, ms: 2400 } : { titolo: 'Prende fiato', dice: 'Una torre sta per bruciare: spegnila', tono: 'rosso', peso: 3, ms: 2400 }
  if (e.t === 'abbattuta') return { titolo: 'È a terra!', dice: 'Otto secondi per colpirla con tutto', tono: 'oro', peso: 5, ms: 3200 }
  if (e.t === 'muta') return { titolo: 'Leva bloccata', dice: `${LEVE[e.tipo].nome.split(' ')[0]}: toccala e il Comandante va a liberarla`, tono: 'rosso', peso: 4, ms: 3800 }
  if (e.t === 'leva' && e.fermi > 2) return { titolo: 'Travolti!', dice: `${e.fermi} presi davanti al ponte`, tono: 'oro', peso: 5, ms: 2200 }
  if (e.t === 'ondata') {
    const boss = S.coda.find(a => NEMICI[a.tipo].boss)
    if (boss) return { titolo: NEMICI[boss.tipo].nome, dice: `${maiuscola(rimedi(boss.tipo, { no: vietate(S), leve: S.leve.map(l => l.tipo) }))}.`, tono: 'rosso', peso: 4, ms: 4200 }
    return { titolo: `Ondata ${e.n}`, dice: '', tono: 'ottone', peso: 1, ms: 1700 }
  }
  if (e.t === 'respinta') return { titolo: 'Respinti', dice: '', tono: 'verde', peso: 2, ms: 1500 }
  if (e.t === 'muro' && S.mura > 0) return { titolo: `−${e.quante} ${e.quante === 1 ? 'pietra' : 'pietre'} di mura`, dice: '', tono: 'rosso', peso: 2, ms: 1500 }
  if (e.t === 'perde' && e.capo) return { titolo: 'Il Comandante è a terra', dice: 'Torna fra poco. Se la barra scende, spostalo', tono: 'rosso', peso: 2, ms: 2200 }
  if (e.t === 'cade' && e.tipo === 'carro') return { titolo: '+45 monete', dice: 'Il carro è vostro', tono: 'oro', peso: 3, ms: 2200 }
  if (e.t === 'cade' && e.tipo === 'campione') return { titolo: 'Il campione è caduto', dice: 'Gli altri rallentano', tono: 'verde', peso: 3, ms: 2200 }
  return null
}
