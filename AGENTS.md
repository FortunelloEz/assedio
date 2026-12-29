# Assedio

Questo è il repository sorgente di Assedio, `FortunelloEz/assedio`. Le modifiche al gioco, alle sue risorse e ai suoi test si implementano e si verificano qui.

- Prima di modificare il gioco, verifica che `git remote get-url origin` punti a `FortunelloEz/assedio`.
- Verifica `npm test` e `npm run build` prima del push. Per un aggiornamento verso MyLife usa `node scripts/pubblica.mjs . <checkout-di-Conti> --controlla` per ispezionare il piano.
- Il workflow **Pubblica su Conti** sincronizza `src/pages/giochi/assedio` e la copertina dal commit del repo dedicato. Conti gestisce le proprie integrazioni, permessi, credenziali e guida. Gli adattamenti di Conti restano nel suo repository.
- Se la pubblicazione toglierebbe Villaggio vivo o Conquista, allinea prima il sorgente. La rimozione intenzionale di una modalità richiede una decisione esplicita e un aggiornamento coordinato di routing, test, salvataggi e guida.
