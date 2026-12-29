// Tiene la battaglia fluida: se i fotogrammi arrivano piano si toglie un po' di finezza, un gradino alla volta.
// Se togliere non serve (il telefono in risparmio energetico va a trenta comunque) si torna indietro e si lascia stare.
export const GRADINI = [{ punti: 1, ombra: 1536, ogni: 1 }, { punti: 0.82, ombra: 1536, ogni: 1 }, { punti: 0.68, ombra: 1024, ogni: 2 }, { punti: 0.55, ombra: 1024, ogni: 3 }]
const LENTO = 0.0205, FINESTRA = 2, GUADAGNO = 0.93

export function creaRitmo(applica, parte = 0) {
  let gradino = parte, tempo = 0, quanti = 0, prima = null, fermo = false, scalda = 1
  return {
    get gradino() { return gradino },
    passo(dt) {
      if (fermo || !(dt > 0) || dt > 0.2) return
      if (scalda > 0) { scalda -= dt; return }
      tempo += dt; quanti++
      if (tempo < FINESTRA) return
      const media = tempo / quanti
      tempo = 0; quanti = 0
      if (prima !== null && media > prima * GUADAGNO) { fermo = true; applica(--gradino); return }
      if (media <= LENTO || gradino === GRADINI.length - 1) { prima = null; return }
      prima = media; scalda = 0.4
      applica(++gradino)
    },
  }
}
