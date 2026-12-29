// Le squadre: si schierano sulla strada, non sulle piazzole. Chi sta davanti ferma, chi sta dietro tira.
export const SQUADRE = {
  fanti: {
    nome: 'Fanti', corto: 'Fanti', via: true, costo: 60, fa: 'Quattro uomini, fermano un nemico a testa', contro: 'Vanno in prima linea, dove tirano le torri. L’ariete li travolge, gli stormi li saltano.',
    liv: [{ vita: 75, danno: 8, soldati: 4 }, { costo: 60, vita: 125, danno: 13, soldati: 4 }],
    rami: {
      a: { nome: 'Picchieri', dice: 'Fanno il doppio a mastini e cavalieri, e bucano le corazze.', costo: 120, vita: 150, danno: 22, soldati: 4, picche: true },
      b: { nome: 'Spadoni', dice: 'Ogni colpo prende anche chi sta intorno.', costo: 130, vita: 165, danno: 20, soldati: 4, spazza: 0.6 },
    },
  },
  scudati: {
    nome: 'Portascudi', corto: 'Scudi', via: true, costo: 80, fa: 'Tre uomini, reggono tantissimo e feriscono poco', contro: 'Tengono fermi i nemici mentre altri li colpiscono. Da soli non li finiscono.',
    liv: [{ vita: 170, danno: 5, soldati: 3, arm: 3 }, { costo: 70, vita: 270, danno: 8, soldati: 3, arm: 4 }],
    rami: {
      a: { nome: 'Muro di scudi', dice: 'Ognuno trattiene due nemici e non cede quasi mai.', costo: 120, vita: 480, danno: 10, soldati: 3, arm: 6, tiene: 2 },
      b: { nome: 'Provocatori', dice: 'Battono sugli scudi: attirano chi sta per passare, tre a testa.', costo: 120, vita: 330, danno: 9, soldati: 3, arm: 5, tiene: 3, presa: 1.5 },
    },
  },
  tiratori: {
    nome: 'Tiratori', corto: 'Tiratori', via: true, costo: 70, fa: 'Tre archi, anche contro il cielo', contro: 'Mettili dietro una squadra che ferma: se li raggiungono smettono di tirare.',
    liv: [{ vita: 45, danno: 9, soldati: 3, cadenza: 1.15, raggio: 2.3 }, { costo: 60, vita: 65, danno: 15, soldati: 3, cadenza: 1.1, raggio: 2.4 }],
    rami: {
      a: { nome: 'Balestrieri', dice: 'Il dardo passa corazze e scudi.', costo: 130, vita: 85, danno: 30, soldati: 3, cadenza: 1.6, raggio: 2.4, perfora: true },
      b: { nome: 'Archi lunghi', dice: 'Tirano da molto più lontano.', costo: 120, vita: 80, danno: 23, soldati: 3, cadenza: 1.1, raggio: 3.3 },
    },
  },
}
