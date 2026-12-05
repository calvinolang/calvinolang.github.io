# Guida Rapida di Validazione — Tappa 3: Libreria Grafica in Italiano (`p5.js`)

**Directory Specifica**: `specs/003-libreria-grafica`
**Data**: 2026-12-05
**Riferimenti**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/grafica-api.md](contracts/grafica-api.md)

---

## Prerequisiti

- Node.js `>= 22.0.0` e dipendenze installate dalla radice del repository:

```bash
npm install
```

---

## 1. Verifica Build, Controllo Tipi e Suite di Test Automatici

Dalla radice del repository:

```bash
npm run typecheck
npm run build
npm test
```

**Esito atteso**:
- Compilazione e controllo tipi superati su `@calvino/nucleo`, `@calvino/cli` e `@calvino/web`.
- Tutti i test delle Tappe 1, 2 e 3 superati senza regressioni:
  - `packages/nucleo/test/unit/grafica.test.ts`: copertura di tutte le funzioni `Grafica.*`,
    colori italiani/RGB/hex, trasformazioni, utilità, animazione ed eventi;
  - `packages/nucleo/test/esempi/grafica.test.ts`: programmi `.calvino` grafici validi e casi di
    errore `.errore.json` (`GRA001`–`GRA009`, errore e ciclo infinito in `Grafica.anima`);
  - `packages/nucleo/test/unit/portabilitaBrowser.test.ts`: conferma zero dipendenze Node/DOM/`p5`
    in `@calvino/nucleo`;
  - `packages/cli/test/cli.test.ts`: esecuzione programma grafico da CLI con avviso italiano e
    stesse diagnostiche della console web;
  - `packages/web/test/graficaWeb.test.ts`: pannello tela nascosto di default, apertura su
    `Grafica.creaTela`, controlli `Pausa`/`Riprendi`/`Salva immagine`/`Chiudi tela`, arresto su
    errore in fotogramma, pulizia su `/azzera`/`/esci`/`/esegui` e ciclo salva/carica/esegui.

---

## 2. Validazione Interattiva nel Browser (`p5.js`)

Avvia la console web locale:

```bash
npm run dev:web
```

### Scenario A — Disegno statico e conversazionale
1. All'apertura verifica che la console abbia lo stesso aspetto della Tappa 2 senza alcun pannello
   tela visibile.
2. Digita:
   ```calvino
   Grafica.creaTela(400, 300)
   Grafica.sfondo("azzurro")
   Grafica.riempimento("oro")
   Grafica.nessunContorno()
   Grafica.cerchio(200, 150, 100)
   Grafica.riempimento("nero")
   Grafica.dimensioneTesto(18)
   Grafica.allineamentoTesto("centro", "centro")
   Grafica.scriviTesto("Ciao Calvino!", 200, 260)
   ```
   Verifica che il pannello `Tela 400 × 300` appaia con il cerchio dorato e il testo centrato.

### Scenario B — Animazione e interazione mouse/tastiera
1. Esegui:
   ```calvino
   variabile x = 40
   Grafica.creaTela(400, 200)
   Grafica.anima(() => {
     Grafica.sfondo("nero")
     Grafica.riempimento("ciano")
     Grafica.cerchio(x, Grafica.mouseY(), 36)
     x = (x + 3) % Grafica.larghezza()
   })
   ```
   Verifica animazione fluida, reazione al movimento del mouse, funzionamento dei pulsanti `Pausa` /
   `Riprendi` e `Salva immagine` (`disegno.png`).
2. Digita `/azzera` → verifica che l'animazione si fermi e il pannello tela scompaia.

### Scenario C — Errori didattici in italiano e protezione animazione
1. Dopo `/azzera`, digita `Grafica.cerchio(10, 10, 20)` → verifica pannello errore `GRA001` con
   suggerimento di chiamare `Grafica.creaTela`.
2. Crea la tela e digita `Grafica.riempimento("rossso")` → verifica suggerimento `'rosso'`.
3. Registra un'animazione con `10 / 0` → verifica arresto immediato con un solo pannello di errore.

### Scenario D — Verifica CLI e integrità sito legacy
```bash
node packages/cli/dist/bin.js packages/nucleo/test/esempi/grafica/validi/01_forme_e_colori.calvino
git status -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip
```
Verifica che la CLI termini con codice `0` mostrando l'avviso italiano sulla console web e che
nessun file legacy risulti modificato.
