# Guida Rapida di Validazione: Raccolta di Esempi Didattici e Cosmicomiche (Tappa 5)

**Funzionalità**: `005-raccolta-esempi`
**Riferimenti**: [data-model.md](data-model.md) · [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md)

## Prerequisiti

- Node.js `>= 22.0.0`
- Dipendenze del monorepo installate (`npm install`)

## 1. Rigenerazione Catalogo, Compilazione e Controllo Tipi

```bash
node scripts/genera-catalogo-esempi.mjs
npm run build
npm run typecheck
```

**Esito atteso**: generazione completata per tutti i 18 esempi, compilazione senza errori su `@calvino/nucleo`, `@calvino/cli` e `@calvino/web`, zero errori TypeScript.

## 2. Suite di Test Automatici Completa (Inclusi Tutti i 18 Esempi)

```bash
npm test
```

**Esito atteso**:
- Tutti i 18 file `.calvino` in `esempi/` superano analisi lessicale, parsing, controllo dei tipi ed esecuzione con output identico ai rispettivi `.atteso.txt`.
- Parità verificata al 100% tra `esempi/**/*.calvino` su disco e `CATALOGO_ESEMPI` esportato da `@calvino/nucleo`.
- Tutti gli esempi `grafica` creano effettivamente una tela e tutti gli esempi `agenti` creano effettivamente un mondo.
- Test di audit italiano e diritto d'autore (Principi I e VI) verdi con 0 violazioni.
- Test CLI (`/esempi`, `/esempi cosmicomiche`, `/esempio fibonacci`, `/esempio` errato, `/esegui` dopo `/esempio`) e test DOM console web (`Esempi (/esempi)`, clic su esempio, `/salva`, transizione grafica → agenti) verdi.
- Nessuna regressione sui 174 test preesistenti delle Tappe 1–4.

## 3. Verifica Manuale da Riga di Comando (CLI)

1. Esecuzione diretta di file di esempio dal repository:
   ```bash
   node packages/cli/dist/bin.js esempi/matematica/fibonacci.calvino
   node packages/cli/dist/bin.js esempi/cosmicomiche/tutto_in_un_punto.calvino
   ```
   **Esito atteso**: output deterministico identico su esecuzioni ripetute, codice di uscita `0` (e avviso italiano per gli esempi visivi).
2. Sessione interattiva CLI:
   ```bash
   node packages/cli/dist/bin.js
   ```
   Digitare:
   - `/esempi` → mostra le 5 categorie e tutti i 18 esempi.
   - `/esempi cosmicomiche` → mostra solo i 5 esempi *Cosmicomiche*.
   - `/esempio spirale_logaritmica` → mostra scheda + riferimento scientifico + output + nota console web.
   - `/esempio spirlae` → errore didattico in italiano con suggerimento.

## 4. Verifica Manuale nella Console Web

```bash
npm run dev --workspace=@calvino/web
```

1. Cliccare `Esempi (/esempi)` nella barra inferiore.
2. Avviare con un clic un esempio di testo (es. `fibonacci`), un esempio grafico (es. `spirale_logaritmica` o `distanza_luna`) e uno ad agenti (es. `ecosistema_lupi_pecore` o `accrescimento_cristalli`).
3. Verificare che la transizione tra pannello grafico e pannello simulazione sia pulita e che `/salva` scarichi il sorgente `.calvino` commentato in italiano.

## 5. Verifica Integrità Sito Legacy e Zero Dipendenze nel Nucleo

```bash
git status --short -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip
node -e "const p=require('./packages/nucleo/package.json'); console.log(JSON.stringify(p.dependencies || {}));"
```

**Esito atteso**: nessuna modifica sui file del sito legacy; `{}` per `packages/nucleo/package.json`.
