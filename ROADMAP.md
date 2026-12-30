# Roadmap: la nuova Campagna

Piano approvato il 30/12/2026. I lavori non sono ancora cominciati.

Il primo capitolo della Campagna, quattro mappe, diventa un gioco in cui si costruisce un paese e intanto lo si difende. Sono 14 lavori, uno per sessione. Dopo l'ottavo c'è una tappa: si gioca la prima mappa sul telefono e si decide se continuare.

## Regole

- Si lavora sul ramo `della`. Ogni invio su `main` che tocca il gioco lo pubblica.
- Villaggio vivo e Conquista non cambiano.
- Prima di toccare dipendenze, avvio, pubblicazione, `.github/` o `scripts/` si sente il proprietario del repository. Va avvisato anche prima del lavoro 2.
- Ogni lavoro parte da un piano da approvare, e chiede un altro ok prima dell'invio su GitHub.
- La skill indicata si usa davvero. Se manca, ci si ferma e si dice.

## Decisioni prese

- Si costruisce in ogni punto del prato, torri ed edifici insieme, senza riquadri.
- Paese e battaglia stanno sulla stessa mappa. Le battaglie hanno 12 ondate.
- I briganti hanno un covo, e le scelte della storia hanno conseguenze.
- Più difficoltà, oro, truppe e cose da sbloccare.
- Nella mappa dopo resta qualcosa: le scelte della storia e un vantaggio piccolo scelto fra tre. Gli edifici no.
- Prima la Campagna. Senza alba viene dopo.
- La grafica resta vicina a quella di oggi.

## I lavori

| N. | Lavoro | Che cosa cambia per chi gioca | Skill | Difficoltà | Dopo |
| --- | --- | --- | --- | --- | --- |
| 1 | Misura sul telefono | Niente, ma sappiamo con un numero se il gioco è fluido | disciplines:performance-optimization | Bassa | nessuno |
| 2 | Regole del prato libero | Si può costruire in ogni punto | genres:tower-defense e disciplines:save-systems | Alta | 1 |
| 3 | Prato: grafica e tocco | Anteprima dell'edificio, alberi che spariscono, niente riquadri | disciplines:game-ui-ux e web-engines:web-game-playtest | Alta | 2 |
| 4 | Partite simulate | Niente: serve a regolare la difficoltà | genres:tower-defense | Media | 2 |
| 5 | Età, sblocchi, oro, truppe e difficoltà insieme | Più scelte e nemici più duri | genres:tower-defense | Media | 3 e 4 |
| 6 | Covo e razzie | I briganti rubano; si decide se pagarli o attaccarli | genres:tower-defense | Media | 5 |
| 7 | Storia con conseguenze | Le scelte restano anche nella mappa dopo | disciplines:dialogue-systems e disciplines:save-systems | Media | 6 |
| 8 | Guida e schermate | Si capisce subito che cosa fare | disciplines:game-ui-ux | Bassa | 7 |
| | **Tappa: si gioca Valdirovo sul telefono e si decide se continuare** | | | | 8 |
| 9 | Seconda mappa: Guado | Una valle nuova con il paese | disciplines:level-design | Media | tappa |
| 10 | Terza mappa: Bivio | Una valle nuova con il paese | disciplines:level-design | Media | 9 |
| 11 | Quarta mappa: Cinghiale | Una valle nuova con il paese | disciplines:level-design | Media | 10 |
| 12 | Luci, materiali e colpi | Battaglie più belle e leggibili | disciplines:game-visuals e disciplines:game-feel | Media | 11 |
| 13 | Musica in crescendo e suoni | Il suono segue la battaglia | disciplines:audio-design | Media | 11 |
| 14 | Chiusura | Il gioco esce | web-engines:web-game-playtest | Bassa | 12 e 13 |

Si comincia dal lavoro 1, perché decide quanto dettaglio ci si può permettere in tutti gli altri.

## Che cosa si ottiene, e che cosa no

Alla fine ci sono quattro mappe con paese in tre età, nove tipi di edificio, briganti, storia che si ricorda delle scelte e difficoltà misurata.

Restano fuori le altre 12 mappe della Campagna e Senza alba. Le 30 immagini al secondo sono un obiettivo, non una promessa.

## Premortem: perché potrebbe andare male

| Rischio | Segnale | Rimedio |
| --- | --- | --- |
| Va a scatti sul telefono | Meno di 30 immagini al secondo | Si misura per primo; meno alberi e ombre prima di aggiungere altro |
| «Costruire ovunque» non finisce mai | Il lavoro 2 supera due sessioni | È diviso nei lavori 2, 3 e 4 |
| Si rompe un'altra modalità | Un risultato diverso sulle mappe vecchie | Le mappe vecchie seguono le regole vecchie, con un test che lo controlla |
| Troppo facile o troppo confuso | Vittorie fuori dal 55-70% | Oro, truppe e nemici si regolano insieme |
| Le altre mappe si mangiano mesi | Una mappa richiede più di una sessione | Solo il primo capitolo, e solo dopo la tappa |
| La storia non conta | Scelte opposte, stessa partita | Si controllano almeno 3 differenze |

Punti deboli del piano: le percentuali vengono da giocatori simulati, non da persone, e il numero di sessioni è una stima.

## Testi da incollare

Ogni testo va in una sessione nuova. I lavori dal 2 al 7 hanno già una prima versione nella quarta prova: i sorgenti sono nell'archivio `sorgenti-prova-4.tgz`, nella cartella `prova-gioco-4` della Libreria del progetto su claude.ai. Se si lavora da un PC, l'archivio va allegato.

### 1. Misura sul telefono

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 1: Misura sul telefono.
Usa la skill disciplines:performance-optimization. Se non è installata, fermati e dimmelo.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: misurare la fluidità della mappa di Valdirovo sul telefono e fissare un tetto di dettaglio (triangoli, ombre, risoluzione). Una prima prova a occhio è andata bene: qui serve il numero. Il contatore si vede solo nella copia di prova.
È fatto quando: Almeno 30 immagini al secondo su un telefono medio; tetto di dettaglio scritto in questo file.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 2. Regole del prato libero

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 2: Regole del prato libero.
Usa le skill genres:tower-defense e disciplines:save-systems. Se ne manca una, fermati e dimmelo.
Controlla che il lavoro 1 sia finito: altrimenti fermati.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: portare nel motore le posizioni libere, attive solo sulle mappe con `prato: true`. Per prima cosa scrivi un test che fissa i risultati di oggi di tutte le mappe e di Conquista: deve restare verde.
È fatto quando: Le altre mappe e Conquista danno risultati identici a prima; i salvataggi vecchi si aprono.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 3. Prato: grafica e tocco

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 3: Prato: grafica e tocco.
Usa le skill disciplines:game-ui-ux e web-engines:web-game-playtest. Se ne manca una, fermati e dimmelo.
Controlla che il lavoro 2 sia finito: altrimenti fermati.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: portare nella scena il prato senza riquadri: anteprima in trasparenza, alberi tagliati dove si costruisce, tocco preciso su telefono e computer, pannello con le parti Difesa e Paese.
È fatto quando: Su uno schermo da telefono 9 tocchi su 10 costruiscono dove si vuole.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 4. Partite simulate

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 4: Partite simulate.
Usa la skill genres:tower-defense. Se non è installata, fermati e dimmelo.
Controlla che il lavoro 2 sia finito: altrimenti fermati.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: insegnare ai giocatori simulati in `prove/` a costruire sul prato libero, a far crescere il paese e ad attaccare il covo.
È fatto quando: 200 partite automatiche arrivano in fondo senza errori.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 5. Età, sblocchi, oro, truppe e difficoltà insieme

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 5: Età, sblocchi, oro, truppe e difficoltà insieme.
Usa la skill genres:tower-defense. Se non è installata, fermati e dimmelo.
Controlla che i lavori 3 e 4 siano finiti: altrimenti fermati.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: portare le tre età, i nove edifici, gli sblocchi e le 12 ondate, e regolare tutto insieme. La forza dei nemici si cambia in `dati/mappe/forza.js`, che copre il valore scritto nella mappa. Riferisci le percentuali misurate, anche se sono fuori obiettivo.
È fatto quando: In Guerra si vince tra il 55 e il 70% con il paese e meno del 40% senza; in Ferro tra il 20 e il 40%.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 6. Covo e razzie

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 6: Covo e razzie.
Usa la skill genres:tower-defense. Se non è installata, fermati e dimmelo.
Controlla che il lavoro 5 sia finito: altrimenti fermati.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: portare il covo dei briganti, le razzie, la riparazione degli edifici e l'assalto del Comandante.
È fatto quando: Ignorare il covo costa, ma non fa perdere sempre.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 7. Storia con conseguenze

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 7: Storia con conseguenze.
Usa le skill disciplines:dialogue-systems e disciplines:save-systems. Se ne manca una, fermati e dimmelo.
Controlla che il lavoro 6 sia finito: altrimenti fermati.
Parti dai sorgenti della quarta prova (sorgenti-prova-4.tgz). Se non li trovi, chiedimeli.
Obiettivo: portare la storia a scelte e salvare nella Campagna che cosa passa alla mappa dopo: le scelte fatte e un vantaggio piccolo scelto fra tre. Gli edifici non passano. Valuta di usare il canale dei giuramenti, che c'è già.
È fatto quando: Due partite con scelte opposte sono diverse in almeno 3 fatti; il vantaggio vale al massimo il 10% della forza iniziale.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 8. Guida e schermate

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 8: Guida e schermate.
Usa la skill disciplines:game-ui-ux. Se non è installata, fermati e dimmelo.
Controlla che il lavoro 7 sia finito: altrimenti fermati.
Obiettivo: aggiornare la guida delle prime ondate, i pannelli e la schermata della mappa alle regole nuove.
È fatto quando: Una persona che non conosce il gioco finisce 3 ondate senza aiuto.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 9. Seconda mappa: Guado

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 9: Seconda mappa: Guado.
Usa la skill disciplines:level-design. Se non è installata, fermati e dimmelo.
Comincia solo se la tappa dopo il lavoro 8 è stata approvata: chiedimelo.
Obiettivo: rifare Guado con il prato libero, il paese e una difficoltà propria, usando le regole già pronte.
È fatto quando: Le stesse percentuali del lavoro 5.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 10. Terza mappa: Bivio

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 10: Terza mappa: Bivio.
Usa la skill disciplines:level-design. Se non è installata, fermati e dimmelo.
Controlla che il lavoro 9 sia finito: altrimenti fermati.
Obiettivo: fare per la Campagna una versione a parte di Bivio con il paese. La mappa `bivio` di oggi serve a Conquista: non modificarla.
È fatto quando: Le stesse percentuali del lavoro 5; Conquista non cambia.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 11. Quarta mappa: Cinghiale

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 11: Quarta mappa: Cinghiale.
Usa la skill disciplines:level-design. Se non è installata, fermati e dimmelo.
Controlla che il lavoro 10 sia finito: altrimenti fermati.
Obiettivo: fare per la Campagna una versione a parte di Cinghiale con il paese. La mappa `cinghiale` di oggi serve a Conquista: non modificarla.
È fatto quando: Le stesse percentuali del lavoro 5; Conquista non cambia.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 12. Luci, materiali e colpi

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 12: Luci, materiali e colpi.
Usa le skill disciplines:game-visuals e disciplines:game-feel. Se ne manca una, fermati e dimmelo.
Controlla che il lavoro 11 sia finito: altrimenti fermati.
Obiettivo: migliorare luci, materiali e reazione ai colpi, restando vicini alla grafica di oggi.
È fatto quando: Confronto prima e dopo, dentro il tetto di dettaglio del lavoro 1.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 13. Musica in crescendo e suoni

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 13: Musica in crescendo e suoni.
Usa la skill disciplines:audio-design. Se non è installata, fermati e dimmelo.
Controlla che il lavoro 11 sia finito: altrimenti fermati.
Obiettivo: far crescere la musica con il pericolo e dare un suono a costruzioni, razzie e scelte.
È fatto quando: Si sente la differenza tra calma, attacco e ultima ondata.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```

### 14. Chiusura

```text
Lavora nel repository FortunelloEz/assedio, sul ramo della. Non toccare main.
Leggi AGENTS.md e ROADMAP.md, poi fai il lavoro 14: Chiusura.
Usa la skill web-engines:web-game-playtest. Se non è installata, fermati e dimmelo.
Controlla che i lavori 12 e 13 siano finiti: altrimenti fermati.
Obiettivo: provare tutto il primo capitolo, controllare che le mappe si sblocchino in ordine e che i salvataggi vecchi si aprano, e preparare l'unione in `main`. Non unire: chiedi l'ok, perché l'unione pubblica il gioco.
È fatto quando: `npm test` e `npm run build` passano; ok di chi ha approvato il piano e del proprietario.
Non cambiare Villaggio vivo, Conquista, dipendenze, avvio, pubblicazione, .github/ e scripts/.
Prima mostrami il piano e aspetta il mio ok. Alla fine esegui npm test e npm run build,
segna il lavoro come fatto in ROADMAP.md e chiedimi l'ok prima di inviare su GitHub.
```
