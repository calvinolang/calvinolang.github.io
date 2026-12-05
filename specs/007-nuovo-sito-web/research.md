# Ricerca Tecnica: Nuovo Sito Web di Calvino (Tappa 7)

**Funzionalità**: `007-nuovo-sito-web`
**Data**: 2026-12-05

## 1. Architettura del Sito Statico e Pubblicazione su GitHub Pages

- **Decisione**: Costruire il nuovo sito all'interno del workspace esistente `@calvino/web` (`packages/web/src/sito/`) usando TypeScript modulare + CSS puro + Vite (`base: "./"`), integrando direttamente `montaConsoleWeb(...)` e i dati di `@calvino/nucleo` (`CATALOGO_ESEMPI`, `CATEGORIE_ESEMPI`, `COLORI_ITALIANI`, `VERSIONE_CALVINO`), e sincronizzare l'output compilato (`index.html` + `assets/`) nella radice del repository tramite lo script `scripts/pubblica-sito.mjs` per la pubblicazione diretta su `calvinolang.github.io`.
- **Motivazione**:
  - Zero nuove dipendenze npm (si riutilizza Vite + TypeScript + `p5` lazy già presenti in `@calvino/web`, mantenendo `dependencies: {}` in `@calvino/nucleo`).
  - `npm run dev --workspace=@calvino/web` offre anteprima immediata dell'intero sito con hot-reload.
  - Il bundle `p5.min-*.js` rimane caricato in modo asincrono (lazy) solo quando l'utente esegue un programma con `Grafica` o `Agenti`.
  - La copia controllata in radice (`index.html` + `assets/`, con pulizia dei vecchi hash in `assets/`) rende GitHub Pages funzionante senza alcun workflow esterno obbligatorio.
- **Alternative valutate**:
  - *Introdurre Astro, Docusaurus o React*: aggiungerebbe decine di dipendenze e un secondo bundler solo per una pagina editoriale statica con console interattiva. Scartata.
  - *Tenere separato un quarto pacchetto `packages/sito`*: richiederebbe duplicazione di configurazione Vite/asset/CSS rispetto a `packages/web`. Scartata.

## 2. Integrazione «Prova in console» tra Tutorial, Galleria e Console Web

- **Decisione**:
  - Per i **18 esempi della galleria**, il pulsante `Prova in console` invoca `controllore.inviaTesto("/esempio " + esempio.id)` e porta in vista `#console` con `scrollIntoView`.
  - Per le **8 lezioni del tutorial**, il pulsante `Prova in console` carica il codice della lezione con `controllore.caricaFileDaOggetto("lezione_0N.calvino", lezione.codice)` ed esegue `controllore.inviaTesto("/esegui")`, portando in vista `#console`.
- **Motivazione**: Riutilizza al 100% i flussi già verificati della console web (azzeramento stato precedente, chiusura pulita di tela/mondo precedenti, attivazione `/salva` immediata sul codice appena provato), senza duplicare alcuna logica dell'interprete (Principio III).

## 3. Nuovo Logo e Prosa Editoriale Originale

- **Decisione**:
  - Riutilizzare la PNG scontornata con sfondo trasparente già ricavata da `~/Downloads/calvino.jpeg` (`packages/web/src/risorse/calvino-icona.png`) come logo del sito nell'intestazione, nell'apertura principale e come favicon, sostituendo il vecchio logo del 2015.
  - Scrivere ogni testo del sito (introduzione, tutorial, sintassi, strumenti, piè di pagina) con prosa italiana originale ispirata a leggerezza, rapidità, esattezza e gusto geometrico/combinatorio, senza alcuna citazione né parafrasi delle opere di Italo Calvino e con nota esplicita di indipendenza nel piè di pagina (Principio VI).

## 4. Rimozione Definitiva del Sito Groovy 2015 (Principio VII)

- **Decisione**: Rimuovere dalla radice i file obsoleti del sito 2015 e della versione Groovy (`Webviewer-1.html`, `Calvino.groovy`, `calvino.zip`, `calvino.pdf`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`), sostituire `index.html` con la nuova build statica + `assets/`, aggiornare `README.md` alla nuova versione di Calvino e aggiornare `packages/web/test/integrita.test.ts` per verificare la nuova struttura pubblicata.
- **Motivazione**: Completa la transizione prevista dal Principio VII ("Fino al completamento della Tappa 7 ... restano intatti") e libera il repository da ~13,7 MB di binari e file Groovy del 2015 non più utilizzati.
