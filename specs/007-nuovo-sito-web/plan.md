# Piano di Implementazione: Nuovo Sito Web di Calvino — `calvinolang.github.io` (Tappa 7)

**Branch**: `007-nuovo-sito-web` | **Data**: 2026-12-05 | **Specifica**: [spec.md](spec.md)
**Input**: Specifica funzionale da `specs/007-nuovo-sito-web/spec.md`

## Riepilogo

Realizzare il nuovo sito pubblico di Calvino su `calvinolang.github.io` all'interno di `@calvino/web` (`packages/web/src/sito/`), sostituendo integralmente il vecchio sito Groovy del 2015. Il sito adotta il nuovo logo trasparente ricavato dall'immagine fornita dall'utente (`calvino-icona.png`), presenta prosa italiana originale ispirata a leggerezza, rapidità ed esattezza (nel pieno rispetto del Principio VI), integra la console web interattiva completa (`montaConsoleWeb`), un tutorial progressivo di 8 lezioni eseguibili in un clic, una guida a tab della sintassi e delle librerie (`Matematica`, `Grafica`, `Agenti`), la galleria filtrabile dei 18 esempi condivisi (inclusa *Cosmicomiche*) e una sezione dedicata a CLI e plugin VS Code, pubblicando la build statica alla radice (`index.html` + `assets/`) per GitHub Pages.

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.7+ (`strict`), CSS moderno (Grid/Flexbox, custom properties), Vite 6 (`base: "./"`), Node.js `>= 22.0.0`
**Dipendenze Primarie**: Nessuna nuova dipendenza npm (`@calvino/web` mantiene esclusivamente `@calvino/nucleo` e `p5` lazy; `@calvino/nucleo` mantiene `dependencies: {}`)
**Archiviazione**: Sorgenti del sito in `packages/web/src/sito/`, output statico pubblicato alla radice (`index.html` + `assets/`) tramite `scripts/pubblica-sito.mjs`
**Testing**: Vitest 3 (`vitest run`) con `happy-dom` per il rendering DOM del sito, esecuzione di tutte le 8 lezioni del tutorial con `@calvino/nucleo`, verifica della pubblicazione statica alla radice e audit costituzionale
**Piattaforma Target**: Browser moderni desktop/tablet/mobile via GitHub Pages (`calvinolang.github.io`)
**Tipo di Progetto**: Estensione del workspace `@calvino/web` + script di pubblicazione statica + rimozione file legacy del 2015
**Obiettivi di Prestazione**: Primo caricamento leggero (`p5.js` rimane in chunk asincrono lazy), esecuzione interattiva istantanea nella console integrata
**Vincoli**: Zero `innerHTML` in `packages/web/src/`, 100% italiano (Principio I), unico nucleo e catalogo (Principio III), 0 violazioni diritto d'autore (Principio VI), rimozione definitiva dei soli file obsoleti Groovy 2015 al completamento della Tappa 7 (Principio VII)
**Ambito / Scala**: 1 sito pubblico completo (6 sezioni principali + piè di pagina), 8 lezioni tutorial verificate, 5 tab sintassi + tavolozza 19 colori, 18 esempi filtrabili, pubblicazione GitHub Pages + aggiornamento `README.md`

## Verifica Costituzionale

*GATE: Verificata prima della Fase 0 e confermata dopo il design di Fase 1.*

| Principio | Requisito | Esito Pre-Design | Esito Post-Design | Evidenza nel Design |
| --- | --- | :---: | :---: | --- |
| **I. Italiano Integrale** | 100% italiano in ogni testo, pulsante, tab, tutorial, guida, console e `README.md` | PASS | PASS | Tutti i testi e le etichette ARIA sono in italiano; audit automatico in `sito.test.ts` |
| **II. Sottoinsieme Procedurale/Funzionale TS** | Nessuna `class`, `this`, `new` nei programmi del tutorial né nella guida | PASS | PASS | Le 8 lezioni e la sezione Sintassi documentano e praticano esclusivamente il sottoinsieme procedurale/funzionale |
| **III. Unico Nucleo dell'Interprete** | Console integrata, 18 esempi, colori e verifica tutorial usano direttamente `@calvino/nucleo` | PASS | PASS | `montaSito.ts` monta `montaConsoleWeb` e legge `CATALOGO_ESEMPI`, `CATEGORIE_ESEMPI` e `COLORI_ITALIANI` da `@calvino/nucleo` |
| **IV. Didattica Prima delle Prestazioni** | Tutorial progressivo, esempi immediati in un clic, prosa limpida ed esatta | PASS | PASS | Ogni lezione e ogni esempio ha `Prova in console` in un clic e spiegazioni per principianti |
| **V. Verifica Basata su Esempi ed Errori** | Tutte le 8 lezioni del tutorial + 18 esempi + interazioni sito coperti da test automatici | PASS | PASS | `packages/web/test/sito.test.ts` verifica 8/8 lezioni con `esegui(...)`, DOM completo e interazioni |
| **VI. Diritto d'Autore (NON NEGOZIABILE)** | Prosa 100% originale senza citazioni o parafrasi delle opere di Italo Calvino; nota esplicita di omaggio indipendente | PASS | PASS | Solo titoli nelle schede *Cosmicomiche*, prosa completamente originale, nota chiara nel piè di pagina e audit automatico |
| **VII. Sostituzione Groovy e Continuità** | Al completamento della Tappa 7 il nuovo sito sostituisce i file del sito Groovy 2015 alla radice | PASS | PASS | Rimozione pulita di `Calvino.groovy`, `calvino.zip`, `calvino.pdf`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/` e pubblicazione del nuovo `index.html` + `assets/` |
| **VIII. Artefatti Spec Kit in Italiano** | Tutti gli artefatti Spec Kit in italiano | PASS | PASS | Tutti i documenti in `specs/007-nuovo-sito-web/` sono in italiano |

Nessuna violazione costituzionale né deroga richiesta.

## Struttura del Progetto

### Documentazione (questa funzionalità)

```text
specs/007-nuovo-sito-web/
├── plan.md                        # Questo piano di implementazione
├── research.md                    # Decisioni architetturali (Fase 0)
├── data-model.md                  # Modello dati tutorial, sintassi e filtri (Fase 1)
├── quickstart.md                  # Guida rapida di validazione (Fase 1)
├── contracts/
│   └── sito-web.md                # Contratti UI, ancore e script di pubblicazione (Fase 1)
├── checklists/
│   └── requirements.md            # Checklist qualità specifica (16/16 PASS)
└── tasks.md                       # Elenco attività (generato da /speckit-tasks)
```

### Codice Sorgente e Pubblicazione

```text
packages/web/
├── index.html                     # Pagina principale del sito con favicon e #sito-calvino
├── src/
│   ├── main.ts                    # Monta montaSitoCalvino (#sito-calvino) o montaConsoleWeb (#console-calvino)
│   ├── index.ts                   # Esporta anche montaSitoCalvino, LEZIONI_TUTORIAL, SEZIONI_SINTASSI
│   ├── stili/
│   │   ├── tema.css               # Stili console web (esistente)
│   │   └── sito.css               # Stili editoriali responsivi del sito pubblico
│   └── sito/
│       ├── contenutiTutorial.ts   # 8 lezioni progressive in prosa limpida e codice verificato
│       ├── contenutiSintassi.ts   # 5 sezioni di riferimento (Linguaggio, Tipi, Matematica, Grafica, Agenti)
│       └── montaSito.ts           # Costruzione DOM pura (zero innerHTML), console integrata, galleria 18 esempi
└── test/
    ├── sito.test.ts               # Test 8 lezioni tutorial, DOM, filtri, Prova in console, audit I & VI
    └── integrita.test.ts          # Aggiornato per verificare il nuovo sito pubblicato e rimozione Groovy 2015

scripts/
└── pubblica-sito.mjs              # Copia packages/web/dist/ -> index.html + assets/ alla radice

Radice del repository (GitHub Pages):
├── index.html                     # Nuova pagina principale compilata (sostituisce sito 2015)
├── assets/                        # Risorse statiche compilate (CSS, JS, p5 lazy, logo PNG trasparente)
└── README.md                      # Aggiornato a Calvino 2.0 in italiano
```

File obsoleti del 2015 da rimuovere in Tappa 7:
`Webviewer-1.html`, `Calvino.groovy`, `calvino.zip`, `calvino.pdf`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`.

## Monitoraggio della Complessità

Nessuna violazione costituzionale né eccezione architetturale da giustificare.
