# Ricerca Tecnica: Raccolta di Esempi Didattici e Cosmicomiche (Tappa 5)

**Funzionalità**: `005-raccolta-esempi`
**Data**: 2026-12-05

## 1. Fonte Unica degli Esempi tra Disco, CLI, Console Web e Futuro Sito (Tappa 7)

- **Decisione**: Conservare i file sorgenti reali e leggibili in `esempi/<categoria>/<id>.calvino` (con i relativi output attesi in `esempi/<categoria>/<id>.atteso.txt` e i metadati in `esempi/catalogo.json`), generare il modulo puro browser-safe `packages/nucleo/src/esempi/datiCatalogo.ts` tramite uno script deterministico (`scripts/genera-catalogo-esempi.mjs`) ed esporre l'API di interrogazione e formattazione dal pacchetto `@calvino/nucleo`. Un test Vitest dedicato verifica la parità byte-per-byte tra i file su disco e il modulo esportato da `@calvino/nucleo`.
- **Motivazione**:
  - `@calvino/nucleo` mantiene `dependencies: {}` e zero importazioni `node:*` (Principio III e test `portabilitaBrowser.test.ts` / `integrita.test.ts`).
  - Chi visita il repository su GitHub o usa la CLI può leggere ed eseguire direttamente qualsiasi file `esempi/<categoria>/<id>.calvino` con `calvino esempi/...`.
  - `@calvino/cli`, `@calvino/web` e il futuro sito della Tappa 7 importano esattamente gli stessi metadati e sorgenti da `@calvino/nucleo`, senza duplicazione manuale né dipendenze npm aggiuntive.
  - Il test di parità impedisce qualsiasi deriva tra i file `.calvino` su disco e il catalogo compilato nel bundle browser.
- **Alternative valutate**:
  - *Nuovo pacchetto workspace `@calvino/esempi`*: richiederebbe l'aggiornamento di `vite.config.ts`, `tsconfig.json` e `integrita.test.ts` senza offrire benefici rispetto all'esposizione diretta da `@calvino/nucleo`. Scartato.
  - *Lettura dinamica da filesystem (`node:fs`) o `fetch()` HTTP*: `node:fs` non funziona nel browser e `fetch()` romperebbe l'uso offline/embedded della console web e dei test unitari. Scartato.
  - *Sorgenti scritti solo dentro stringhe TypeScript senza file `.calvino` su disco*: ridurrebbe la leggibilità per studenti/insegnanti e impedirebbe di lanciare `calvino esempi/matematica/fibonacci.calvino`. Scartato.

## 2. Comportamento Duale (Deterministico in CLI/Test, Vivo nella Console Web)

- **Decisione**: Ogni esempio grafico animato o ad agenti:
  1. Imposta un seme deterministico esplicito (`Agenti.semeCasuale(...)` o generatore congruenziale/deterministico per gli esempi grafici).
  2. Esegue immediatamente uno stato iniziale significativo (disegno completo sulla tela oppure un numero mirato di passi con `Agenti.eseguiPassi(N)` + `stampa(...)` del riepilogo numerico deterministico).
  3. Registra inoltre `Grafica.anima(...)` o `Agenti.adOgniPasso(...)` per gli esempi che beneficiano dell'animazione continua nella console web.
- **Motivazione**:
  - In modalità CLI e nei test automatici (`esegui` / `eseguiFile` con driver registratori), il programma termina istantaneamente con stato osservabile e output 100% deterministico e verificabile (`SC-001`).
  - Nella console web, dopo la prima istantanea e il riepilogo stampato, la tela `Grafica` o il mondo `Agenti` continua ad animarsi dal vivo con i pulsanti `Pausa`, `Avvia`, `Passo singolo` e `Salva immagine`.
- **Alternative valutate**:
  - *Separare due versioni dello stesso esempio (una per CLI e una per web)*: violerebbe il Principio III (unico comportamento tra CLI e web) e creerebbe duplicazione. Scartato.
  - *Non registrare `adOgniPasso`/`anima` negli esempi*: impoverirebbe molto l'esperienza didattica interattiva nella console web. Scartato.

## 3. Esperienza Conversazionale dei Comandi `/esempi` e `/esempio` in CLI e Console Web

- **Decisione**:
  - Aggiungere in entrambe le console i comandi:
    - `/esempi` — elenca tutti i 18 esempi raggruppati per le 5 categorie;
    - `/esempi <categoria>` — filtra per categoria (`matematica`, `informatica`, `fisica`, `biologia`, `cosmicomiche`, normalizzato minuscolo e privo di spazi extra);
    - `/esempio <identificatore>` — verifica che l'identificatore esista prima di toccare la sessione; se valido, azzera la sessione (tramite `sessione.eseguiFile`), mostra la scheda introduttiva in italiano, imposta l'esempio come file attivo (`<id>.calvino`, contrassegnato come proveniente dal catalogo nella CLI così `/esegui` funziona senza rileggere da CWD) ed esegue subito il programma.
  - Nella console web, introdurre la voce di trascrizione strutturata `catalogoEsempi` per rendere ogni esempio elencato cliccabile (un clic invia `/esempio <id>`), e aggiungere il pulsante `Esempi (/esempi)` nella barra inferiore delle azioni rapide.
  - Nella CLI, dopo l'esecuzione di un esempio grafico o ad agenti tramite `/esempio`, emettere la nota italiana che invita ad aprire la console web per la visualizzazione, mantenendo pieno allineamento con `US3`.
- **Motivazione**: Garantisce parità completa tra CLI e console web, permette di scoprire e avviare qualsiasi esempio in al massimo 2 interazioni (`SC-003`), e consente di salvare o rieseguire subito l'esempio con `/salva` e `/esegui`.
- **Alternative valutate**:
  - *Aprire una finestra modale separata nella console web*: interromperebbe il flusso conversazionale stile `claude-cli`/`agy` richiesto dai vincoli costituzionali. Scartato.
  - *Far sì che `/esempio <id>` carichi senza eseguire*: richiederebbe un passo aggiuntivo (`/esegui`) meno immediato per i principianti. Scartato.

## 4. Verifica Automatica del Diritto d'Autore e dell'Italianità (Principi I, V e VI)

- **Decisione**: Aggiungere un test di audit automatico dedicato (`packages/nucleo/test/esempi/catalogo.test.ts`) che, oltre ad eseguire tutti i 18 file `.calvino` confrontandoli con `.atteso.txt`, verifica automaticamente:
  - la distribuzione minima per categoria (`>= 3` per ciascuna delle 4 discipline scientifiche, `>= 5` per `cosmicomiche`, totale `>= 17`), la copertura di tutte e 3 le modalità (`testo`, `grafica`, `agenti`) e dei 3 livelli (`base`, `intermedio`, `avanzato`);
  - la presenza di `riferimento` (`racconto`, `libro`, `ideaScientifica`) per ogni esempio `cosmicomiche` e l'assenza di virgolette di citazione letteraria estesa, frasi di patrocinio/affiliazione o termini inglesi esposti;
  - la parità esatta tra `esempi/**/*.calvino` su disco e `CATALOGO_ESEMPI` in `@calvino/nucleo`;
  - la creazione effettiva della tela per gli esempi `grafica` e del mondo per gli esempi `agenti`.
- **Motivazione**: Trasforma i Principi I, V e VI in controlli automatici ripetibili ad ogni `npm test`.
