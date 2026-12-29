// Quello che si può avere solo nei feudi. `regno`: compare dove la mappa lo concede. `ospite`: arriva da sé, resta qualche ondata e se ne va.
export const CAMPO = {
  nome: 'Accampamento', corto: 'Campo', regno: true, quieto: true, costo: 90, massimo: 2, fa: 'Palizzate, sentinelle e brande', contro: 'Chi gli passa accanto va più piano, e chi si nasconde o scava viene scoperto. Le squadre lì vicino guariscono prima. Non tira.',
  liv: [{ raggio: 2.3, palizzata: 0.85, brande: 2 }, { costo: 80, raggio: 2.8, palizzata: 0.75, brande: 3 }], rami: {},
}
export const COMPAGNIE = {
  spedalieri: {
    nome: 'Spedalieri', corto: 'Suore', via: true, regno: true, costo: 75, fa: 'Due suore, curano le squadre e la peste', contro: 'Mettile dietro chi combatte: curano chi hanno vicino, ma non sanno difendersi.',
    liv: [{ vita: 70, danno: 2, soldati: 2, cura: 7, corsia: 1.8 }, { costo: 60, vita: 95, danno: 3, soldati: 2, cura: 12, corsia: 2 }],
    rami: {
      a: { nome: 'Ospedale da campo', dice: 'Cura il doppio e molto più lontano.', costo: 110, vita: 120, danno: 3, soldati: 2, cura: 24, corsia: 2.6 },
      b: { nome: 'Sacerdoti', dice: 'Benedicono: chi hanno vicino colpisce più forte del 30%.', costo: 120, vita: 120, danno: 6, soldati: 2, cura: 13, corsia: 2.2, benedice: 1.3 },
    },
  },
  reali: {
    nome: 'Guardie reali', corto: 'Guardie', via: true, regno: true, costo: 170, massimo: 1, fa: 'Due uomini del Re, valgono una squadra a testa', contro: 'Trattengono due nemici ciascuno. Il Re ne presta una coppia sola.',
    liv: [{ vita: 420, danno: 28, soldati: 2, arm: 7, tiene: 2 }, { costo: 110, vita: 560, danno: 40, soldati: 2, arm: 8, tiene: 2 }],
    rami: {
      a: { nome: 'Guardia del corpo', dice: 'Non arretrano: corazza enorme, tre nemici a testa.', costo: 160, vita: 860, danno: 44, soldati: 2, arm: 11, tiene: 3 },
      b: { nome: 'Alabarde', dice: 'Ogni colpo prende tutti quelli intorno.', costo: 160, vita: 640, danno: 50, soldati: 2, arm: 8, tiene: 2, spazza: 0.75 },
    },
  },
  reclute: { nome: 'Reclute', corto: 'Reclute', via: true, ospite: true, costo: 0, fa: 'Contadini con la forca', contro: 'Restano due ondate, poi tornano ai campi.', liv: [{ vita: 60, danno: 7, soldati: 6 }], rami: {} },
  masnada: { nome: 'Briganti amici', corto: 'Briganti', via: true, ospite: true, costo: 0, fa: 'Hai pagato, e stavolta sono venuti', contro: 'Restano questa ondata, poi si vedrà.', liv: [{ vita: 95, danno: 12, soldati: 4 }], rami: {} },
  scorta: { nome: 'Scorta del Re', corto: 'Scorta', via: true, ospite: true, costo: 0, fa: 'Due guardie reali in prestito', contro: 'Restano tre ondate, poi tornano a corte.', liv: [{ vita: 420, danno: 28, soldati: 2, arm: 7, tiene: 2 }], rami: {} },
  convertiti: { nome: 'Velati convertiti', corto: 'Convertiti', via: true, ospite: true, costo: 0, fa: 'Il predicatore li ha portati da voi', contro: 'Restano questa ondata.', liv: [{ vita: 90, danno: 12, soldati: 4 }], rami: {} },
}
// Il quarto livello: il ramo scelto portato al massimo. Vale su ogni mappa.
const CRESCE = { danno: 1.4, vita: 1.45, cura: 1.5, fuoco: 1.4, punte: 1.4, raggio: 1.06, corsia: 1.1 }
export const COSTO_MAESTRI = 210
export const maestri = r => Object.fromEntries(Object.entries({ ...r, nome: `${r.nome}, maestri`, costo: COSTO_MAESTRI }).map(([k, v]) => [k, CRESCE[k] ? Math.round(v * CRESCE[k] * 10) / 10 : v]))
