// Gli imprevisti: capitano a metà ondata, con qualche secondo di preavviso per rispondere.
// `aiuta`: è una mano dal cielo. Nell'ultima ondata capitano solo questi, così un colpo di sfortuna non butta via la battaglia.
export const IMPREVISTI = {
  imboscata: { nome: 'Imboscata', dice: 'Mastini dal bosco!', preavviso: 4 },
  nebbia: { nome: 'Nebbia', dice: 'Le torri vedono meno lontano', preavviso: 2, dura: 12, k: { raggio: 0.8 } },
  incendio: { nome: 'Incendio', dice: 'Tocca la torre in fiamme!', preavviso: 0 },
  gelata: { nome: 'Gelata', dice: 'Le torri tirano più piano', preavviso: 2, dura: 10, k: { cadenza: 1.25 } },
  campione: { nome: 'Una sfida', dice: 'Se il loro campione cade, gli altri esitano', preavviso: 2 },
  offesa: { nome: 'Parola di troppo', dice: 'Una squadra incrocia le braccia: toccala!', preavviso: 0, dura: 9 },
  carro: { nome: 'Il carro del tesoro', dice: 'Fermalo: l’oro è tuo', preavviso: 2, aiuta: true },
  disertori: { nome: 'Disertori', dice: 'Tre nemici buttano le armi', preavviso: 0, aiuta: true },
  carica: { nome: 'Corni a sud', dice: 'I cavalieri del cugino. Stavolta è venuto davvero', preavviso: 1.5, aiuta: true },
  ombra: { nome: 'Un’ombra', dice: 'Qualcosa di enorme passa sulla valle. Nessuno respira', preavviso: 1, aiuta: true },
}
