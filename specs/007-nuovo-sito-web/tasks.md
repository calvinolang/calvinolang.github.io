---

description: "Elenco attività per l'implementazione della Tappa 7: Nuovo Sito Web di Calvino (calvinolang.github.io)"
---

# Elenco Attività: Nuovo Sito Web di Calvino — Tappa 7

**Input**: Documenti di design da `specs/007-nuovo-sito-web/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/sito-web.md](contracts/sito-web.md), [quickstart.md](quickstart.md)
**Test**: Obbligatori per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-011` (esecuzione di tutte le 8 lezioni del tutorial, test DOM `happy-dom` del sito completo, filtri galleria, `Prova in console`, pubblicazione statica alla radice e audit Principi I e VI).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US5`) per sviluppo e verifica incrementali.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`, `US5`)
- I percorsi fanno riferimento alla struttura definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Sorgenti del sito: `packages/web/src/sito/`, `packages/web/src/stili/sito.css`, `packages/web/index.html`
- Script pubblicazione GitHub Pages: `scripts/pubblica-sito.mjs`
- Pubblicazione statica radice: `index.html`, `assets/`, `README.md`
- **VINCOLI NON NEGOZIABILI**:
  - Nessuna nuova dipendenza runtime in `packages/nucleo/package.json` (`dependencies: {}`) né nuove dipendenze npm in `packages/web/package.json`
  - Zero `innerHTML` in `packages/web/src/` (puro DOM `createElement` + `textContent`)
  - Rispetto assoluto del Principio VI (prosa originale ispirata a leggerezza ed esattezza, zero citazioni o parafrasi delle opere di Italo Calvino, nota chiara nel piè di pagina)
  - Rimozione definitiva dei file obsoleti Groovy 2015 solo dopo aver pronto il nuovo sito statico alla radice (Principio VII).

---

## Fase 1: Configurazione Iniziale

**Scopo**: Predisporre la cartella dei sorgenti editoriali del sito e lo script di pubblicazione statica per GitHub Pages.

- [X] T001 Creare la cartella `packages/web/src/sito/` e verificare la disponibilità del logo trasparente `packages/web/src/risorse/calvino-icona.png`
- [X] T002 [P] Creare lo script `scripts/pubblica-sito.mjs` che copia `packages/web/dist/index.html` → `index.html` e sincronizza `packages/web/dist/assets/` → `assets/` nella radice del repository secondo [contracts/sito-web.md](contracts/sito-web.md)

**Checkpoint**: Struttura sorgenti e pipeline di pubblicazione GitHub Pages pronte.

---

## Fase 2: Fondamenta (Contenuti Didattici del Tutorial e Riferimento Sintassi)

**Scopo**: Scrivere i dati strutturati di tutte le 8 lezioni del tutorial e delle 5 sezioni di riferimento sintassi/librerie in prosa italiana limpida, esatta e 100% originale.

**⚠️ CRITICO**: Prerequisito per il montaggio completo del sito e per i test di verifica del tutorial.

- [X] T003 [P] Creare `packages/web/src/sito/contenutiTutorial.ts` con 8 lezioni progressive (primi passi, nomi e tipi, decisioni, cicli, funzioni, collezioni, grafica 2D, agenti) in prosa originale e codice Calvino valido rispettando [data-model.md](data-model.md) (`LezioneTutorial.id`, `LezioneTutorial.numero`, `LezioneTutorial.titolo`, `LezioneTutorial.sottotitolo`, `LezioneTutorial.spiegazione`, `LezioneTutorial.codice`, `LezioneTutorial.cosaOsservare`)
- [X] T004 [P] Creare `packages/web/src/sito/contenutiSintassi.ts` con le 5 sezioni di riferimento (`linguaggio`, `tipi`, `matematica`, `grafica`, `agenti`) e nota sull'esclusione delle classi rispettando [data-model.md](data-model.md) (`SezioneSintassi.id`, `SezioneSintassi.etichetta`, `SezioneSintassi.introduzione`, `SezioneSintassi.voci`, `VoceRiferimentoSintassi.forma`, `VoceRiferimentoSintassi.descrizione`, `VoceRiferimentoSintassi.esempio`)

**Checkpoint**: Contenuti editoriali di tutorial e sintassi pronti e pronti per essere montati nel sito.

---

## Fase 3: Storie Utente 1–4 — Nuovo Sito Editoriale, Console Integrata, Tutorial, Sintassi e Galleria 18 Esempi (Priorità: P1) 🎯 MVP

**Obiettivo**: Realizzare il montaggio DOM puro del sito completo (`#inizio` con nuovo logo trasparente e prosa in stile calviniano, `#console` con `montaConsoleWeb`, `#tutorial`, `#sintassi` con tab e tavolozza 19 colori italiani, `#esempi` con filtri e 18 esempi condivisi, `#strumenti` e `footer`), con azione `Prova in console` funzionante in 1 clic e foglio di stile responsivo curato.

**Verifica Indipendente**: Montare `montaSitoCalvino` in `packages/web/test/sito.test.ts` verificando tutte le sezioni, il nuovo logo, i 5 tab sintassi, i 6 filtri della galleria dei 18 esempi e l'esecuzione in console al clic su `Prova in console`.

### Implementazione per Storie Utente 1, 2, 3 e 4

- [X] T005 [P] [US1] Scrivere il foglio di stile editoriale e responsivo `packages/web/src/stili/sito.css` (navigazione fissa, apertura con logo trasparente, cornice console integrata, griglie tutorial/sintassi/galleria/strumenti, tavolozza colori, responsive desktop/tablet/mobile)
- [X] T006 [US1] Implementare in `packages/web/src/sito/montaSito.ts` la struttura del sito (`nav`, `#inizio` con `calvino-icona.png` e prosa originale in stile calviniano, `#strumenti` per CLI e VS Code, `footer` con nota diritto d'autore) in puro DOM senza `innerHTML` secondo [contracts/sito-web.md](contracts/sito-web.md) (dipende da T001)
- [X] T007 [US2] Integrare `montaConsoleWeb` nella sezione `#console` di `packages/web/src/sito/montaSito.ts` con gli helper `provaEsempio(id)` e `provaLezione(idLezione)` e lo scorrimento fluido verso la console (dipende da T006)
- [X] T008 [US3] Integrare in `packages/web/src/sito/montaSito.ts` la sezione `#tutorial` (8 lezioni con pulsante `Prova in console`) e la sezione `#sintassi` (5 tab accessibili + tavolozza dei 19 `COLORI_ITALIANI` da `@calvino/nucleo`) (dipende da T003, T004, T007)
- [X] T009 [US4] Integrare in `packages/web/src/sito/montaSito.ts` la sezione `#esempi` alimentata direttamente da `CATALOGO_ESEMPI` e `CATEGORIE_ESEMPI` con filtri `FiltroGalleria` ([data-model.md](data-model.md)), contatore dinamico, codice espandibile `<details>`, riferimenti *Cosmicomiche* conformi al Principio VI e pulsante `Prova in console` su ciascuna delle 18 schede (dipende da T007)
- [X] T010 [US1] Aggiornare `packages/web/index.html`, `packages/web/src/main.ts` (montaggio `#sito-calvino` con compatibilità `#console-calvino`) e `packages/web/src/index.ts` (esportazione `montaSitoCalvino`, `LEZIONI_TUTORIAL`, `SEZIONI_SINTASSI`) (dipende da T005, T008, T009)

**Checkpoint MVP**: L'intero nuovo sito interattivo è completo e anteprimabile con `npm run dev --workspace=@calvino/web`.

---

## Fase 4: Storia Utente 5 — Pubblicazione GitHub Pages, Rimozione Sito Groovy 2015 e `README.md` (Priorità: P1)

**Obiettivo**: Compilare e pubblicare la build statica del nuovo sito alla radice (`index.html` + `assets/`), rimuovere definitivamente i file obsoleti del sito Groovy del 2015 e aggiornare `README.md` alla nuova versione di Calvino.

**Verifica Indipendente**: Verificare la presenza alla radice di `index.html` e `assets/` con tutti i riferimenti risolti, l'assenza dei file Groovy 2015 e l'esito verde di `packages/web/test/integrita.test.ts`.

### Implementazione per Storia Utente 5

- [X] T011 [US5] Compilare il monorepo (`npm run build`) ed eseguire `node scripts/pubblica-sito.mjs` per generare `index.html` e `assets/` alla radice pronti per GitHub Pages (dipende da T002, T010)
- [X] T012 [US5] Rimuovere dalla radice i file obsoleti del sito Groovy del 2015 (`Webviewer-1.html`, `Calvino.groovy`, `calvino.zip`, `calvino.pdf`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`) secondo il Principio VII (dipende da T011)
- [X] T013 [P] [US5] Aggiornare `README.md` alla radice del repository in italiano descrivendo Calvino 2.0 (sito `calvinolang.github.io`, console web, CLI, librerie `Grafica` e `Agenti`, 18 esempi, plugin VS Code e nota sul diritto d'autore)
- [X] T014 [P] [US5] Aggiungere lo script `"pubblica:sito": "npm run build --workspace=@calvino/web && node scripts/pubblica-sito.mjs"` in `package.json` alla radice

**Checkpoint**: Il repository alla radice serve il nuovo sito statico di Calvino 2.0 per GitHub Pages senza più residui Groovy 2015.

---

## Fase 5: Test Automatici, Audit Costituzionale e Validazione Finale

**Scopo**: Coprire con test automatici tutte le lezioni del tutorial, il DOM del sito, i filtri, `Prova in console`, la pubblicazione GitHub Pages, l'italianità, il diritto d'autore e zero regressioni sulle Tappe 1–6.

- [X] T015 [P] [US5] Creare `packages/web/test/sito.test.ts` verificando: esecuzione senza errori di tutte le 8 lezioni di `LEZIONI_TUTORIAL` tramite `esegui` di `@calvino/nucleo`, montaggio completo del sito (`#inizio`, logo `calvino-icona`, `#console`, `#tutorial`, `#sintassi` con cambio tab, `#esempi` con 18 schede e filtri categoria, `#strumenti`, `footer`), azione `Prova in console` da tutorial e da galleria, e audit Principi I e VI (dipende da T010)
- [X] T016 [US5] Aggiornare `packages/web/test/integrita.test.ts` per verificare la pubblicazione statica del nuovo sito alla radice (`index.html`, `assets/`, tutti gli asset referenziati presenti), la rimozione dei file Groovy 2015 (`Calvino.groovy`, `calvino.zip`, `Webviewer-1.html`), zero importazioni `node:` in `@calvino/web` e `dependencies: {}` in `@calvino/nucleo` (dipende da T012)
- [X] T017 Verificare `grep -rn "innerHTML\|outerHTML\|insertAdjacentHTML" packages/web/src/` (0 risultati) e assenza di dipendenze in `packages/nucleo/package.json`
- [X] T018 Eseguire la validazione completa di [quickstart.md](quickstart.md): `npm run build`, `node scripts/pubblica-sito.mjs`, `npm run typecheck`, `npm test` (0 errori e 0 regressioni sulle Tappe 1–7)
- [X] T019 Verificare `index.html` e `assets/` alla radice controllando che il nuovo logo PNG e il chunk lazy `p5.min-*.js` siano presenti e referenziati con percorsi relativi `./assets/...`
- [X] T020 Contrassegnare tutti i task `T001`–`T020` come completati in `specs/007-nuovo-sito-web/tasks.md` e verificare tutti i criteri `SC-001`–`SC-005`

---

## Dipendenze e Ordine di Esecuzione

```text
Fase 1 (Cartella + pubblica-sito.mjs) ──▶ Fase 2 (Tutorial + Sintassi in parallelo)
                                                │
                                                ▼
                                          Fase 3 (sito.css + montaSito.ts + index.html)
                                                │
                                                ▼
                                          Fase 4 (Build + Pubblicazione radice + Rimozione 2015 + README)
                                                │
                                                ▼
                                          Fase 5 (Test sito.test.ts + integrita.test.ts + Validazione finale)
```

---

## Esempi di Esecuzione in Parallelo

### Fase 2 (Contenuti editoriali in parallelo)
```text
T003 [P] 8 lezioni tutorial in packages/web/src/sito/contenutiTutorial.ts
T004 [P] 5 sezioni sintassi/librerie in packages/web/src/sito/contenutiSintassi.ts
```

### Fase 4 (Documentazione e script in parallelo)
```text
T013 [P] [US5] Aggiornamento README.md alla radice
T014 [P] [US5] Script pubblica:sito in package.json
```

---

## Strategia di Implementazione

1. **Contenuti editoriali e design**: Completare Fasi 1–3 (`T001`–`T010`) per costruire il sito completo con nuovo logo, prosa calviniana originale, console integrata, 8 lezioni tutorial, guida sintassi e galleria 18 esempi.
2. **Sostituzione e pubblicazione**: Completare Fase 4 (`T011`–`T014`) per pubblicare alla radice e rimuovere i file obsoleti Groovy del 2015.
3. **Verifica integrale**: Completare Fase 5 (`T015`–`T020`) per validare l'intero ecosistema Calvino 2.0 (Tappe 1–7) con tutti i test automatici verdi.
