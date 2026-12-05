---

description: "Elenco attività per l'implementazione della Tappa 3: Libreria Grafica in Italiano (p5.js)"
---

# Elenco Attività: Libreria Grafica in Italiano (`p5.js`) — Tappa 3

**Input**: Documenti di design da `specs/003-libreria-grafica/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/grafica-api.md](contracts/grafica-api.md), [quickstart.md](quickstart.md)
**Test**: Inclusi in modo obbligatorio per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-014` (test unitari del nucleo, suite automatica su programmi `.calvino` grafici di esempio ed errori `.errore.json`, test CLI e test DOM `happy-dom` per la console web).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US5`) in ordine di priorità per consentire implementazione e verifica incrementali e indipendenti.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`, `US5`)
- I percorsi dei file fanno riferimento alla struttura monorepo definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Semantica grafica pura (zero dipendenze, browser-safe): `packages/nucleo/src/grafica/`
- Integrazione `p5.js` (instance mode) e pannello tela: `packages/web/src/grafica/`
- Supporto headless e avviso italiano CLI: `packages/cli/src/`
- **VINCOLO NON NEGOZIABILE**: Nessun file del sito legacy (`index.html`, `Webviewer-1.html`, `calvino.zip`, `calvino.pdf`, `Calvino.groovy`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`) DEVE essere modificato o rimosso (Principio VII).

---

## Fase 1: Configurazione Iniziale (Dipendenza `p5.js` nel Solo `@calvino/web`)

**Scopo**: Aggiungere `p5` esclusivamente a `@calvino/web` e `@types/p5` alle dipendenze di sviluppo, mantenendo `@calvino/nucleo` a zero dipendenze.

- [X] T001 Aggiungere `"p5": "^1.11.3"` alle `dependencies` di `packages/web/package.json` e `"@types/p5": "^1.7.6"` alle `devDependencies` di `package.json`, verificando che `packages/nucleo/package.json` mantenga `"dependencies": {}`
- [X] T002 Eseguire `npm install` nella radice del repository e verificare che `npm run typecheck` continui a passare su tutti e tre i pacchetti (dipende da T001)

**Checkpoint**: `p5.js` installato esclusivamente per `@calvino/web`; monorepo sano e compilabile.

---

## Fase 2: Fondamenta (Infrastruttura Grafica Pura in `@calvino/nucleo`)

**Scopo**: Definire il modello dati grafico puro, la normalizzazione dei colori italiani, il driver registratore headless, l'estensione di `OpzioniEsecuzione` e le firme statiche di `Grafica.*` nel controllore dei tipi.

**⚠️ CRITICO**: Nessuna Storia Utente può iniziare prima del completamento di questa fase.

- [X] T003 [P] Definire i tipi grafici puri (`ColoreCalvino`, `UnitaAngoli`, `AllineamentoOrizzontale`, `AllineamentoVerticale`, `ComandoGrafico`, `StatoInterazioneGrafica`, `EventoGrafico`, `StatoTelaNucleo`, `DriverGrafico`, `DriverGraficoRegistratore`) in `packages/nucleo/src/grafica/tipiGrafica.ts` rispettando [contracts/grafica-api.md](contracts/grafica-api.md) e [data-model.md](data-model.md) (`ColoreCalvino.r`, `ColoreCalvino.g`, `ColoreCalvino.b`, `ColoreCalvino.a`, `UnitaAngoli`, `AllineamentoOrizzontale`, `AllineamentoVerticale`, `ComandoGrafico.tipo`, `StatoInterazioneGrafica.mouseX`, `StatoInterazioneGrafica.mouseY`, `StatoInterazioneGrafica.mousePremuto`, `StatoInterazioneGrafica.tastoPremuto`, `StatoInterazioneGrafica.tasto`, `EventoGrafico.tipo`, `StatoTelaNucleo.telaCreata`, `StatoTelaNucleo.larghezza`, `StatoTelaNucleo.altezza`, `StatoTelaNucleo.fotogramma`, `StatoTelaNucleo.fotogrammiAlSecondo`, `StatoTelaNucleo.unitaAngoli`, `StatoTelaNucleo.profonditaStili`, `StatoTelaNucleo.formaAperta`, `StatoTelaNucleo.animazioneAttiva`, `StatoTelaNucleo.fnAnima`, `StatoTelaNucleo.gestoriEventi`)
- [X] T004 [P] Implementare il catalogo dei 19 colori italiani, la decodifica di `#RGB`/`#RRGGBB`, grigi e RGB/RGBA, i suggerimenti tramite `suggerisciSimile` e gli errori `GRA003`/`GRA004` in `packages/nucleo/src/grafica/colori.ts` rispettando [data-model.md](data-model.md) (`ColoreCalvino.r`, `ColoreCalvino.g`, `ColoreCalvino.b`, `ColoreCalvino.a`)
- [X] T005 [P] Implementare `creaDriverGraficoRegistratore()` (headless per test automatici e CLI) in `packages/nucleo/src/grafica/registratore.ts` secondo [contracts/grafica-api.md](contracts/grafica-api.md)
- [X] T006 [P] Estendere `OpzioniEsecuzione` con i campi opzionali `driverGrafico` e `suErroreGrafico` in `packages/nucleo/src/diagnostica/tipi.ts` secondo [contracts/grafica-api.md](contracts/grafica-api.md)
- [X] T007 Implementare `registraTipiGrafica(amb)` con le firme tipizzate di tutte le 39 funzioni di `Grafica.*` in `packages/nucleo/src/grafica/tipiControllore.ts` e invocarla in `creaAmbienteTipiBase()` in `packages/nucleo/src/tipi/controllore.ts` secondo [contracts/grafica-api.md](contracts/grafica-api.md) (dipende da T003)

**Checkpoint**: Fondamenta grafiche complete — il controllore di tipi di `@calvino/nucleo` riconosce integralmente `Grafica.*` senza alcuna dipendenza da `p5` o DOM.

---

## Fase 3: Storia Utente 1 - Disegnare scene statiche 2D con comandi interamente in italiano (Priorità: P1) 🎯 MVP

**Obiettivo**: Permettere a un principiante di creare una tela, impostare colori/stili e disegnare forme 2D, poligoni, testi e trasformazioni con `Grafica.*`, visualizzando il disegno sul pannello tela `p5.js` nella console web sia da file `.calvino` sia dal prompt conversazionale `calvino ❯ `.

**Verifica Indipendente**: Eseguire `packages/nucleo/test/unit/grafica.test.ts`, `packages/nucleo/test/esempi/grafica.test.ts` (programmi validi statici) e `packages/web/test/graficaWeb.test.ts` (sezioni US1), verificando comandi normalizzati, colori italiani, trasformazioni e apertura automatica del pannello tela nella console web.

### Implementazione per Storia Utente 1

- [X] T008 [US1] Implementare in `packages/nucleo/src/grafica/libreriaGrafica.ts` le funzioni native statiche di `Grafica` (`creaTela`, `sfondo`, `larghezza`, `altezza`, `fotogramma`, `punto`, `linea`, `rettangolo`, `quadrato`, `cerchio`, `ellisse`, `triangolo`, `arco`, `iniziaForma`, `vertice`, `terminaForma`, `scriviTesto`, `dimensioneTesto`, `allineamentoTesto`, `riempimento`, `nessunRiempimento`, `contorno`, `nessunContorno`, `spessoreContorno`, `trasla`, `ruota`, `scala`, `modalitaAngoli`, `salvaStile`, `ripristinaStile`, `mappa`, `limita`, `distanza`, `interpola`) rispettando [data-model.md](data-model.md) (`ComandoGrafico.larghezza`, `ComandoGrafico.altezza`, `ComandoGrafico.raggio`, `ComandoGrafico.dimensione`, `ComandoGrafico.spessore`, `ComandoGrafico.unita`, `ComandoGrafico.orizzontale`, `ComandoGrafico.verticale`, `StatoTelaNucleo.telaCreata`, `StatoTelaNucleo.profonditaStili`, `StatoTelaNucleo.formaAperta`) e [contracts/grafica-api.md](contracts/grafica-api.md) (dipende da T003, T004, T005)
- [X] T009 [US1] Collegare l'oggetto globale `Grafica` in `creaAmbienteValoriBase` in `packages/nucleo/src/esecutore/libreriaStandard.ts`, propagare lo stato grafico e `driverGrafico` in `packages/nucleo/src/esecutore/interprete.ts` e `packages/nucleo/src/sessione/sessione.ts`, ed esportare i tipi grafici e `creaDriverGraficoRegistratore` in `packages/nucleo/src/index.ts` (dipende da T006, T007, T008)
- [X] T010 [P] [US1] Implementare il driver `p5.js` in modalità istanza (`creaDriverP5`: inizializzazione isolata su contenitore, buffering comandi prima di `setup()`, esecuzione completa di tutti i `ComandoGrafico` statici con `angleMode(DEGREES)` predefinito, esportazione immagine PNG `disegno.png` e pulizia `distruggi()`) in `packages/web/src/grafica/driverP5.ts` secondo [contracts/grafica-api.md](contracts/grafica-api.md) (dipende da T002, T003)
- [X] T011 [P] [US1] Implementare il componente DOM del pannello tela (`creaPannelloTela`: nascosto per `StatoPannelloTela.visibile === false`, intestazione `Tela <w> × <h>`, pulsanti `Salva immagine` e `Chiudi tela`, area tela focalizzabile) in `packages/web/src/grafica/pannelloTela.ts` e aggiungere il layout responsivo console+tela in `packages/web/src/stili/tema.css` rispettando [data-model.md](data-model.md) (`StatoPannelloTela.visibile`, `StatoPannelloTela.larghezza`, `StatoPannelloTela.altezza`) (dipende da T003)
- [X] T012 [US1] Estendere `StatoConsoleWeb`, `ControlloreConsoleWeb` e `OpzioniMontaggio` con `StatoPannelloTela` e `driverGrafico` in `packages/web/src/tipi.ts` e integrare il pannello tela in `packages/web/src/controllore.ts`, `packages/web/src/vistaDom.ts`, `packages/web/src/montaConsole.ts` e `packages/web/src/index.ts` (dipende da T009, T010, T011)

### Test per Storia Utente 1

- [X] T013 [P] [US1] Scrivere i test unitari delle funzioni statiche `Grafica.*`, dei 19 colori italiani, dei formati grigio/RGB/RGBA/hex, delle trasformazioni, dei poligoni e delle utilità (`mappa`, `limita`, `distanza`, `interpola`) in `packages/nucleo/test/unit/grafica.test.ts` (dipende da T009)
- [X] T014 [P] [US1] Creare i programmi `.calvino` grafici validi di esempio (`01_forme_e_colori.calvino`, `02_trasformazioni_e_testo.calvino`) in `packages/nucleo/test/esempi/grafica/validi/` e il runner Vitest automatico in `packages/nucleo/test/esempi/grafica.test.ts` verificando stampe e comandi grafici registrati (dipende da T009)
- [X] T015 [P] [US1] Scrivere i test DOM (`// @vitest-environment happy-dom`) per pannello tela nascosto di default, comparsa automatica su `Grafica.creaTela`, aggiornamento conversazionale e pulsanti `Salva immagine` / `Chiudi tela` in `packages/web/test/graficaWeb.test.ts` (dipende da T012)

**Checkpoint MVP**: Storia Utente 1 completa e verificabile in modo indipendente — disegni 2D statici in italiano funzionano sia sul nucleo sia sulla tela `p5.js` nella console web.

---

## Fase 4: Storia Utente 2 - Creare animazioni fluide e disegni interattivi con mouse e tastiera (Priorità: P1)

**Obiettivo**: Supportare animazioni con `Grafica.anima(fn)`, controllo del ciclo (`fotogrammiAlSecondo`, `fermaCiclo`, `riprendiCiclo`, `ridisegna`), lettura di mouse/tastiera e gestori di eventi (`suClickMouse`, `suPressioneMouse`, `suRilascioMouse`, `suMovimentoMouse`, `suTastoPremuto`, `suTastoRilasciato`) con controlli `Pausa`/`Riprendi` sul pannello tela e isolamento tastiera dal prompt.

**Verifica Indipendente**: Eseguire test deterministici di fotogrammi ed eventi in `packages/nucleo/test/unit/grafica.test.ts` e `packages/nucleo/test/esempi/grafica.test.ts`, più i test DOM su pausa/ripresa e isolamento tastiera in `packages/web/test/graficaWeb.test.ts`.

### Implementazione per Storia Utente 2

- [X] T016 [US2] Esportare l'helper interno `eseguiCallbackUtente` con budget isolato di passi e profondità di ricorsione in `packages/nucleo/src/esecutore/interprete.ts` e implementare le funzioni di animazione ed eventi (`anima`, `fotogrammiAlSecondo`, `fermaCiclo`, `riprendiCiclo`, `ridisegna`, `mouseX`, `mouseY`, `mousePremuto`, `tastoPremuto`, `tasto`, `suClickMouse`, `suPressioneMouse`, `suRilascioMouse`, `suMovimentoMouse`, `suTastoPremuto`, `suTastoRilasciato`) in `packages/nucleo/src/grafica/libreriaGrafica.ts` rispettando [data-model.md](data-model.md) (`StatoTelaNucleo.fotogramma`, `StatoTelaNucleo.fotogrammiAlSecondo`, `StatoTelaNucleo.animazioneAttiva`, `StatoTelaNucleo.fnAnima`, `StatoTelaNucleo.gestoriEventi`, `StatoInterazioneGrafica.mouseX`, `StatoInterazioneGrafica.mouseY`, `StatoInterazioneGrafica.mousePremuto`, `StatoInterazioneGrafica.tastoPremuto`, `StatoInterazioneGrafica.tasto`) (dipende da T008, T009)
- [X] T017 [US2] Estendere `SessioneCalvino` in `packages/nucleo/src/sessione/sessione.ts` con `eseguiFotogramma()`, `notificaEventoGrafico(evento)`, `statoGrafico()`, `fermaAnimazioneGrafica()`, `riprendiAnimazioneGrafica()` e `chiudiTelaGrafica()` secondo [contracts/grafica-api.md](contracts/grafica-api.md) (arresto automatico del ciclo al primo errore o ciclo infinito con notifica a `suErroreGrafico`) (dipende da T016)
- [X] T018 [US2] Estendere `packages/web/src/grafica/driverP5.ts` per collegare il ciclo `p.draw` a `eseguiFotogramma()`, applicare `p.frameRate`/`p.loop`/`p.noLoop`/`p.redraw`, filtrare gli eventi mouse entro i confini della tela e instradare `keydown`/`keyup` verso `notificaEventoGrafico` solo quando la tela ha il focus (dipende da T010, T017)
- [X] T019 [US2] Aggiungere i pulsanti `Pausa` / `Riprendi` e lo stato di animazione in `packages/web/src/grafica/pannelloTela.ts`, `packages/web/src/controllore.ts`, `packages/web/src/vistaDom.ts` e `packages/web/src/montaConsole.ts` rispettando [data-model.md](data-model.md) (`StatoPannelloTela.haAnimazione`, `StatoPannelloTela.inPausa`) (dipende da T012, T018)

### Test per Storia Utente 2

- [X] T020 [P] [US2] Estendere `packages/nucleo/test/unit/grafica.test.ts` e aggiungere l'esempio `03_animazione_ed_eventi.calvino` in `packages/nucleo/test/esempi/grafica/validi/` (verificato da `packages/nucleo/test/esempi/grafica.test.ts`) coprendo fotogrammi multipli, chiusure mutabili, `fermaCiclo`/`riprendiCiclo`, eventi mouse ed eventi tastiera (dipende da T017)
- [X] T021 [P] [US2] Estendere `packages/web/test/graficaWeb.test.ts` con test DOM per `Grafica.anima`, pulsanti `Pausa` / `Riprendi`, inoltro eventi mouse sulla tela e isolamento degli eventi tastiera tra prompt della console e tela (dipende da T019)

**Checkpoint**: Storie Utente 1 e 2 complete — animazioni fluide e interazione mouse/tastiera funzionano con il modello `Grafica.*` e funzioni di prima classe.

---

## Fase 5: Storia Utente 3 - Ricevere diagnostiche grafiche didattiche in italiano senza bloccare la sessione (Priorità: P1)

**Obiettivo**: Garantire messaggi di errore didattici e completi (`GRA001`–`GRA009` più errori statici di tipo) per ogni uso improprio della libreria grafica e arresto immediato con un solo pannello errore in caso di errore o ciclo infinito durante un fotogramma.

**Verifica Indipendente**: Eseguire la suite di casi di errore grafici `.errore.json` in `packages/nucleo/test/esempi/grafica.test.ts` e i test DOM di arresto animazione in `packages/web/test/graficaWeb.test.ts`.

### Implementazione per Storia Utente 3

- [X] T022 [US3] Verificare e completare tutti i codici diagnostici `GRA001`–`GRA009` in `packages/nucleo/src/grafica/colori.ts` e `packages/nucleo/src/grafica/libreriaGrafica.ts` (chiamata prima di `creaTela`, dimensioni `<= 0`/`> 2000`, colore sconosciuto con suggerimento `'rosso'` per `'rossso'`, canali RGB fuori `0..255`, `ripristinaStile` sbilanciato, poligono non aperto/già aperto, `fotogrammiAlSecondo` fuori `1..120`, unità angoli/allineamento non validi, parametri numerici fuori vincolo) secondo [contracts/grafica-api.md](contracts/grafica-api.md) (dipende da T016)
- [X] T023 [US3] Garantire in `packages/web/src/controllore.ts` e `packages/web/src/grafica/driverP5.ts` che qualunque errore o ciclo infinito in un fotogramma o evento arresti subito il ciclo `p5`, emetta una sola `Diagnostica` in italiano nella trascrizione della console e non esponga mai eccezioni grezze in inglese di `p5.js` (dipende da T017, T019)

### Test per Storia Utente 3

- [X] T024 [P] [US3] Creare i programmi di errore `.calvino` + `.errore.json` in `packages/nucleo/test/esempi/grafica/errori/` (coprendo `GRA001`–`GRA009`, errore di tipo su argomenti di `Grafica.*`, errore a tempo di esecuzione in `Grafica.anima` e ciclo infinito in `Grafica.anima`) ed estendere il runner in `packages/nucleo/test/esempi/grafica.test.ts` verificando riga, colonna, spiegazione, suggerimento e assenza di gergo inglese (dipende da T022)
- [X] T025 [P] [US3] Estendere `packages/web/test/graficaWeb.test.ts` con test DOM su errore di divisione per zero e ciclo infinito dentro `Grafica.anima`, verificando arresto immediato del ciclo, singolo pannello diagnostico in italiano e sessione ancora reattiva (dipende da T023)

**Checkpoint**: Storie Utente 1, 2 e 3 complete — diagnostica grafica 100% italiana e protezione totale da loop di errori in animazione.

---

## Fase 6: Storia Utente 4 - Coerenza tra nucleo unico, console web e riga di comando (Priorità: P2)

**Obiettivo**: Garantire che `@calvino/cli` verifichi ed esegua programmi grafici `.calvino` usando il medesimo nucleo (stessi errori didattici, esecuzione di `stampa(...)`, nessun crash) con avviso chiaro in italiano sulla console web, confermando la portabilità pura di `@calvino/nucleo`.

**Verifica Indipendente**: Eseguire `packages/cli/test/cli.test.ts`, `packages/cli/test/console.test.ts` e `packages/nucleo/test/unit/portabilitaBrowser.test.ts`.

### Implementazione per Storia Utente 4

- [X] T026 [US4] Collegare `creaDriverGraficoRegistratore()` in `packages/cli/src/cli.ts` e `packages/cli/src/console.ts`, emettendo l'avviso chiaro in italiano (`Nota: questo programma usa la libreria Grafica. Apri la console web di Calvino per visualizzare la tela.`) quando un programma valido invoca `Grafica.creaTela` secondo [contracts/grafica-api.md](contracts/grafica-api.md) (dipende da T009, T017)

### Test per Storia Utente 4

- [X] T027 [P] [US4] Estendere `packages/cli/test/cli.test.ts` e `packages/cli/test/console.test.ts` con test di esecuzione CLI di programmi grafici validi (codice uscita `0`, `stampa(...)`, avviso italiano) ed errati (codice uscita `1`, stessa diagnostica italiana della console web) (dipende da T026)
- [X] T028 [P] [US4] Eseguire e verificare `packages/nucleo/test/unit/portabilitaBrowser.test.ts` (estendendolo con una verifica esplicita di assenza di import da `p5` o `node:` anche nei nuovi file di `packages/nucleo/src/grafica/`) (dipende da T017)

**Checkpoint**: Coerenza al 100% tra `@calvino/nucleo`, `@calvino/cli` e `@calvino/web`.

---

## Fase 7: Storia Utente 5 - Integrità della console web, del salvataggio e del sito legacy (Priorità: P2)

**Obiettivo**: Garantire zero regressioni sull'esperienza conversazionale della Tappa 2, piena interoperabilità di `/salva`, `/azzera`, `/carica` e `/esegui` con programmi grafici e integrità assoluta del sito legacy e di `calvino.zip`.

**Verifica Indipendente**: Eseguire `packages/web/test/graficaWeb.test.ts` (sezioni US5), `packages/web/test/integrita.test.ts` e il controllo `git status` sui file del sito legacy.

### Implementazione e Verifica per Storia Utente 5

- [X] T029 [US5] Verificare e rifinire in `packages/web/src/controllore.ts` e `packages/web/src/comandi.ts` la chiusura e pulizia automatica della tela su `/azzera`, `/esci` e prima di un nuovo `/esegui`, assicurando che `/salva` esporti pulitamente anche i programmi grafici creati al prompt (dipende da T019)
- [X] T030 [P] [US5] Estendere `packages/web/test/graficaWeb.test.ts` con il test del ciclo completo `programma grafico → /salva → /azzera (tela chiusa e animazione fermata) → /carica → /esegui (tela ricreata)` e la verifica di invarianza della console per programmi non grafici (dipende da T029)
- [X] T031 [P] [US5] Aggiornare `packages/web/test/integrita.test.ts` per confermare `dependencies = ["@calvino/nucleo", "p5"]` in `packages/web/package.json`, `dependencies = []` in `packages/nucleo/package.json` e integrità di tutti i file del sito legacy e `calvino.zip` (dipende da T001)
- [X] T032 [US5] Verificare con `git status -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip` che nessun file del sito legacy sia stato modificato o rimosso (dipende da T031)

**Checkpoint**: Tutte le 5 Storie Utente (`US1`–`US5`) complete e verificate senza regressioni sulle Tappe 1 e 2.

---

## Fase 8: Rifinitura e Controlli Trasversali

**Scopo**: Audit finale di italianità e diritto d'autore e validazione end-to-end prevista da [quickstart.md](quickstart.md).

- [X] T033 [P] Eseguire l'audit di italianità integrale (Principio I: assenza di termini inglesi di `p5.js` esposti in API, controlli tela ed errori) e l'audit di conformità al diritto d'autore (Principio VI) su tutti i file aggiunti o modificati in `packages/nucleo/`, `packages/cli/` e `packages/web/`
- [X] T034 Eseguire la validazione completa di [quickstart.md](quickstart.md) (`npm run typecheck`, `npm run build`, `npm test`, esecuzione CLI di un esempio grafico da `packages/nucleo/test/esempi/grafica/validi/` e verifica di tutti i criteri `SC-001`–`SC-006`)

---

## Dipendenze e Ordine di Esecuzione

### Dipendenze tra Fasi

- **Fase 1 (Setup)**: Avviabile subito (`T001`–`T002`).
- **Fase 2 (Fondamenta)**: Dipende dalla Fase 1 — **BLOCCA** tutte le Storie Utente (`T003`–`T007`).
- **Fase 3 (US1 — Disegno statico 2D MVP)**: Dipende dalla Fase 2 (`T008`–`T015`).
- **Fase 4 (US2 — Animazione ed eventi)**: Dipende da `T008`–`T012` di US1 (`T016`–`T021`).
- **Fase 5 (US3 — Diagnostiche grafiche)**: Dipende da `T016`–`T019` (`T022`–`T025`).
- **Fase 6 (US4 — Coerenza CLI e portabilità nucleo)**: Dipende da `T009`/`T017` (`T026`–`T028`); eseguibile in parallelo a Fase 5.
- **Fase 7 (US5 — Ciclo salva/carica e integrità sito legacy)**: Dipende da `T019` (`T029`–`T032`).
- **Fase 8 (Rifinitura)**: Dipende da tutte le fasi precedenti (`T033`–`T034`).

### Grafo Sintetico delle Storie Utente

```text
Fase 1 (Setup p5) ──▶ Fase 2 (Fondamenta nucleo)
                            │
                            ▼
                      Fase 3 (US1: Disegno statico 2D MVP)
                            │
                            ▼
                      Fase 4 (US2: Animazione ed eventi)
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
        Fase 5 (US3)   Fase 6 (US4)   Fase 7 (US5)
              └─────────────┼─────────────┘
                            ▼
                      Fase 8 (Rifinitura)
```

---

## Esempi di Esecuzione in Parallelo

### Fase 2 (Fondamenta — 4 moduli puri in parallelo)
```text
T003 [P] Tipi grafici puri in packages/nucleo/src/grafica/tipiGrafica.ts
T004 [P] Catalogo 19 colori italiani in packages/nucleo/src/grafica/colori.ts
T005 [P] Driver registratore headless in packages/nucleo/src/grafica/registratore.ts
T006 [P] Estensione OpzioniEsecuzione in packages/nucleo/src/diagnostica/tipi.ts
```

### Fase 3 (US1 — Layer web e test in parallelo)
```text
# Blocco parallelo 1 (dopo T003):
T010 [P] [US1] Driver p5.js (instance mode) in packages/web/src/grafica/driverP5.ts
T011 [P] [US1] Pannello tela DOM e stili in packages/web/src/grafica/pannelloTela.ts e tema.css

# Blocco parallelo 2 (dopo T012):
T013 [P] [US1] Test unitari nucleo in packages/nucleo/test/unit/grafica.test.ts
T014 [P] [US1] Esempi .calvino grafici in packages/nucleo/test/esempi/grafica/
T015 [P] [US1] Test DOM pannello tela in packages/web/test/graficaWeb.test.ts
```

---

## Strategia di Implementazione

### Strategia MVP First (Storia Utente 1)
1. Completare **Fase 1 (Setup `p5`)** e **Fase 2 (Fondamenta pure in `@calvino/nucleo`)**.
2. Completare **Fase 3 (US1)** per ottenere subito la libreria grafica statica 2D in italiano con tela `p5.js` funzionante nella console web.
3. Aggiungere incrementalmente **Fase 4 (US2 — Animazioni ed eventi)**, **Fase 5 (US3 — Diagnostiche complete)**, **Fase 6 (US4 — CLI)** e **Fase 7 (US5 — Integrità Tappe 1–2 e sito legacy)**.
4. Chiudere con **Fase 8 (Audit Costituzionale e Quickstart)**.

---

## Note

- Ogni attività `[P]` opera su file separati e non ha dipendenze su attività incomplete.
- Non importare mai `p5` né API DOM/Node.js in `packages/nucleo/src/`.
- Non modificare né rimuovere alcun file del sito legacy alla radice del repository.
