// I patti: le carte dei feudi. Oltre agli effetti del Consiglio: `patto` coi briganti, `tregua` = [quanti nemici in meno, per quante ondate],
// `consenso` a tutti i feudi, `calma` al più ostile, `ospite` = [squadra, ondate], `velo`: metà dei Velati si converte.
export const PATTI = [
  { id: 'briganti', regno: true, chi: 'Il capo dei briganti', dice: 'Il bosco è suo. Dice che la guerra gli piace, ma pagata.', scelte: [
    { t: 'Paga il pizzo', nota: '−60 monete. D’ora in poi, più o meno un’ondata su due, vengono a combattere con noi.', oro: -60, patto: 1 },
    { t: 'Niente accordi', nota: 'D’ora in poi, un’ondata su tre, attaccano anche loro.', patto: -1 }] },
  { id: 'figlio', regno: true, chi: 'L’araldo di Malerba', dice: 'In cella abbiamo il figlio di un loro barone. Mangia per tre.', scelte: [
    { t: 'Liberalo', nota: 'Tregua: un terzo di nemici in meno per due ondate.', tregua: [0.34, 2] },
    { t: 'Chiedi il riscatto', nota: '+100 monete. Vengono a riprenderselo: quattro cavalieri in più.', oro: 100, nemici: '4v' }] },
  { id: 'corona', regno: true, chi: 'Il messo del Re', dice: 'Il Re manda un aiuto. Uno, ha detto, e l’ha ripetuto.', scelte: [
    { t: 'Oro', nota: '+120 monete.', oro: 120 },
    { t: 'Uomini', nota: 'Due guardie reali per tre ondate.', ospite: ['scorta', 3] }] },
  { id: 'predicatore', regno: true, chi: 'Il predicatore del Velo Grigio', dice: 'I suoi lo seguono ovunque. Anche giù dai tetti, dice.', scelte: [
    { t: 'Fallo parlare', nota: '−50 monete. Da adesso metà dei Velati passa dalla nostra parte.', oro: -50, velo: true },
    { t: 'Caccialo', nota: '+6 consenso dappertutto: qui non lo sopportava nessuno.', consenso: 6 }] },
  { id: 'capopopolo', regno: true, chi: 'Il capo dei ribelli', dice: 'Vuole la terra che lavora. Ha portato la zappa per spiegarsi.', scelte: [
    { t: 'Dagli la terra', nota: '−45 monete, +30 consenso nel feudo più ostile.', oro: -45, calma: 30 },
    { t: 'Arruola i suoi', nota: 'Sei uomini per due ondate, −5 consenso dappertutto.', ospite: ['reclute', 2], consenso: -5 }] },
  { id: 'ambasciata', regno: true, chi: 'Un ambasciatore', dice: 'Propone una tregua. Ha già il conto pronto e la penna in mano.', scelte: [
    { t: 'Firma', nota: '−70 monete. Un quarto di nemici in meno per tre ondate.', oro: -70, tregua: [0.25, 3] },
    { t: 'Strappa il foglio', nota: 'Squadre più forti del 25% per due ondate.', k: { 'vita.soldati': 1.25, 'danno.soldati': 1.25 }, per: 2 }] },
]
