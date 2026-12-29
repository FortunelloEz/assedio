// Storie in due tempi: la prima carta promette, la seconda arriva al Consiglio dopo. `senno` è il finale se nel frattempo le mura calano.
export const STORIE = [
  { id: 'cavaliere', storia: true, chi: 'Un cavaliere di Malerba', dice: 'È ferito nel fosso, col nemico che lo ha lasciato lì. Chiede acqua.', scelte: [
    { t: 'Curalo', nota: '−30 monete. Se ne ricorderà al prossimo Consiglio.', oro: -30, poi: 'cavaliere2' },
    { t: 'Chiedi il riscatto', nota: '+45 monete. Lui se le ricorda uguale, ma non torna.', oro: 45 }] },
  { id: 'cavaliere2', seguito: true, chi: 'Il cavaliere del fosso', dice: 'Cammina di nuovo. Fuori ha dieci amici, stufi di Malerba quanto lui.', scelte: [
    { t: 'Combattete con noi', nota: 'Squadre: metà vita e metà danno in più, fino alla fine.', k: { 'vita.soldati': 1.5, 'danno.soldati': 1.5 } },
    { t: 'Tornate a seminare zizzania', nota: 'I nemici hanno il 12% di vita in meno, fino alla fine.', k: { vitaNemici: 0.88 } }] },
  { id: 'mercante', storia: true, chi: 'Un mercante col carro coperto', dice: 'Vuole un posto sicuro fino al prossimo Consiglio. Non dice che cosa trasporta.', scelte: [
    { t: 'Dentro le mura', nota: 'Quattro razziatori in più alla prossima ondata. Se da qui al prossimo Consiglio non perdi mura, paga bene.', nemici: '4f', poi: 'mercante2', senno: 'mercante3' },
    { t: 'Niente posto', nota: '+15 monete per il disturbo.', oro: 15 }] },
  { id: 'mercante2', seguito: true, chi: 'Il mercante, contentissimo', dice: 'Nemmeno un graffio al carro. Sotto il telo c’erano ingranaggi da guerra.', scelte: [
    { t: 'Montali sulle torri', nota: '15% di danno in più a tutte le torri, fino alla fine.', k: { danno: 1.15 } },
    { t: 'Meglio le monete', nota: '+110 monete.', oro: 110 }] },
  { id: 'mercante3', seguito: true, chi: 'Il mercante, senza carro', dice: 'Una pietra delle tue mura gli è caduta sul carro. Ha tenuto la pietra.', scelte: [
    { t: 'Risarciscilo', nota: '−25 monete. In cambio insegna a sprecare meno: tutto costa il 10% in meno, fino alla fine.', oro: -25, k: { costo: 0.9 } },
    { t: 'Capita', nota: 'Se ne va con la pietra. Non succede altro.' }] },
  { id: 'ladro', storia: true, chi: 'Un ragazzino con tre pagnotte', dice: 'Le ha prese in cucina. È entrato da un buco che nessuno conosceva.', scelte: [
    { t: 'Lascialo andare', nota: 'Tiene il pane. Dice che torna.', poi: 'ladro2' },
    { t: 'Fagli tappare il buco', nota: '+1 mura.', mura: 1 }] },
  { id: 'ladro2', seguito: true, chi: 'Il ragazzino delle pagnotte', dice: 'È tornato davvero. Con la famiglia, che è numerosa e sa murare.', scelte: [
    { t: 'Alle mura', nota: '+3 mura.', mura: 3 },
    { t: 'Nel campo nemico, di notte', nota: 'I nemici sono il 12% più lenti, fino alla fine.', k: { velNemici: 0.88 } }] },
]
