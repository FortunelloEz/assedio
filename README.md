# Assedio

Difesa del castello di Casa Rovere, da soli. Assedio include la campagna, Villaggio vivo in tempo reale e Conquista a turni.

Le stelle, le opzioni e le partite della campagna, di Villaggio vivo e di Conquista restano in questo browser.

## Giocare

```
npm install
npm run dev
```

Si apre su http://localhost:5173.

## Verifica

```
npm test
npm run build
```

## Pubblicazione

Le modifiche ad Assedio si fanno in questo repository. Quando il gioco entra in `main`, il workflow **Pubblica su Conti** sincronizza `src/pages/giochi/assedio` e la copertina in MyLife, poi Vercel pubblica il sito integrato. La sincronizzazione si ferma se cancellerebbe una modalità già pubblicata. Le regole di lavoro sono in [AGENTS.md](AGENTS.md).
