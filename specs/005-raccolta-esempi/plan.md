# Piano di Implementazione: Raccolta di Esempi Didattici e Cosmicomiche (Tappa 5)

**Branch**: `005-raccolta-esempi` | **Data**: 2026-12-05 | **Specifica**: [spec.md](spec.md)
**Input**: Specifica funzionale da `specs/005-raccolta-esempi/spec.md`

## Riepilogo

Realizzare la raccolta ufficiale di **18 esempi didattici completi in italiano** suddivisi nelle 5 categorie richieste (`matematica`, `informatica`, `fisica`, `biologia`, `cosmicomiche`), con file `.calvino` reali e leggibili in `esempi/`, catalogo tipizzato e browser-safe esportato da `@calvino/nucleo` (generato deterministicamente da `esempi/` con verifica automatica di parità), comandi `/esempi` e `/esempio <id>` in entrambe le console (`@calvino/cli` e `@calvino/web`), accesso rapido cliccabile nella console web e copertura automatica integrale di esecuzione, determinismo, italianità e diritto d'autore.

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.7+ (modalità `strict`), Node.js `>= 22.0.0`, ESM (`"type": "module"`)
**Dipendenze Primarie**: Nessuna nuova dipendenza runtime (`@calvino/nucleo`: `dependencies: {}`; `@calvino/cli`: solo `@calvino/nucleo`; `@calvino/web`: solo `@calvino/nucleo` + `p5`)
**Archiviazione**: File sorgenti `.calvino` + output attesi `.atteso.txt` + `esempi/catalogo.json` nella radice `esempi/`, sincronizzati in `packages/nucleo/src/esempi/datiCatalogo.ts` via script deterministico `scripts/genera-catalogo-esempi.mjs`
**Testing**: Vitest 3 (`vitest run`) su Node e `happy-dom`, con esecuzione automatica di tutti i 18 esempi, verifica determinismo, audit Principi I e VI, test CLI e test DOM web
**Piattaforme Target**: CLI Node.js (`>= 22`), browser moderni (console web Vite), riutilizzabile direttamente dal sito della Tappa 7
**Tipo di Progetto**: Monorepo npm workspaces (`packages/nucleo`, `packages/cli`, `packages/web`) + cartella pubblica `esempi/`
**Obiettivi di Prestazione**: Esecuzione dell'intera suite dei 18 esempi in test automatici `< 5s`; nessun impatto sul caricamento iniziale del bundle web (`p5` rimane lazy)
**Vincoli**: Zero dipendenze in `@calvino/nucleo`, zero `innerHTML` in `@calvino/web`, zero classi/ereditarietà/`this`/`new` negli esempi Calvino, rispetto assoluto del diritto d'autore (Principio VI), integrità totale del sito legacy (Principio VII)
**Ambito / Scala**: 18 esempi curati (4 Matematica, 3 Informatica, 3 Fisica, 3 Biologia, 5 Cosmicomiche), 2 nuovi comandi slash condivisi (`/esempi`, `/esempio`), 1 nuova voce trascrizione cliccabile + pulsante rapido nella console web

## Verifica Costituzionale

*GATE: Verificata prima della Fase 0 e confermata dopo il design di Fase 1.*

| Principio | Requisito | Esito Pre-Design | Esito Post-Design | Evidenza nel Design |
| --- | --- | :---: | :---: | --- |
| **I. Italiano Integrale** | 100% italiano in titoli, commenti, sorgenti, comandi `/esempi` `/esempio`, errori e UI web | PASS | PASS | Metadati, schede, comandi, pulsanti e messaggi di errore interamente in italiano; audit automatico in `catalogo.test.ts` |
| **II. Sottoinsieme Procedurale/Funzionale TS** | Nessuna `class`, ereditarietà, `this`, `new` nei programmi Calvino | PASS | PASS | Tutti i 18 esempi usano solo `costante`, `variabile`, `funzione`, `per`, `mentre`, `se`, `Grafica.*`, `Agenti.*` |
| **III. Unico Nucleo dell'Interprete** | Catalogo, ricerca, formattazione e logica esempi condivisi da `@calvino/nucleo` senza duplicazione tra CLI e web | PASS | PASS | `packages/nucleo/src/esempi/` esporta `CATALOGO_ESEMPI` e helper puri consumati da CLI, web e futuro sito |
| **IV. Didattica Prima delle Prestazioni** | Codice degli esempi limpido, leggibile, progressivo (`base` → `intermedio` → `avanzato`) e commentato | PASS | PASS | Ogni esempio è progettato per l'aula con commenti chiari e progressione per difficoltà |
| **V. Verifica Basata su Esempi ed Errori** | Tutti i 18 esempi eseguiti automaticamente nella suite + test errori `/esempi` e `/esempio` | PASS | PASS | `packages/nucleo/test/esempi/catalogo.test.ts` + test CLI e web su casi validi ed errori |
| **VI. Diritto d'Autore (NON NEGOZIABILE)** | Zero brani, citazioni o parafrasi ravvicinate dalle opere di Italo Calvino; zero immagini legate all'autore/opere; solo titoli e spiegazione scientifica originale | PASS | PASS | Campo `RiferimentoCosmicomiche` limitato a titolo racconto, libro e spiegazione originale; audit automatico nei test |
| **VII. Continuità del Sito Legacy** | Zero modifiche o rimozioni a `index.html`, `Webviewer-1.html`, `calvino.zip`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`, `calvino.pdf` | PASS | PASS | Nuova cartella `esempi/` separata e nessun file legacy toccato (verificato da `integrita.test.ts` e `git status`) |
| **VIII. Artefatti Spec Kit in Italiano** | `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `tasks.md` in italiano | PASS | PASS | Tutti gli artefatti prodotti in italiano |

Nessuna violazione costituzionale né deroga richiesta.

## Struttura del Progetto

### Documentazione (questa funzionalità)

```text
specs/005-raccolta-esempi/
├── plan.md                        # Questo piano di implementazione
├── research.md                    # Decisioni architetturali (Fase 0)
├── data-model.md                  # Modello dati catalogo e composizione 18 esempi (Fase 1)
├── quickstart.md                  # Guida rapida di validazione (Fase 1)
├── contracts/
│   └── catalogo-esempi.md         # Contratti API nucleo, comandi slash e UI web (Fase 1)
├── checklists/
│   └── requirements.md            # Checklist qualità specifica (16/16 PASS)
└── tasks.md                       # Elenco attività (generato da /speckit-tasks)
```

### Codice Sorgente e Risorse (radice del repository)

```text
esempi/
├── catalogo.json                  # Metadati canonici delle 5 categorie e dei 18 esempi
├── matematica/
│   ├── fibonacci.calvino          + .atteso.txt
│   ├── crivello_primi.calvino     + .atteso.txt
│   ├── pi_montecarlo.calvino      + .atteso.txt
│   └── curva_koch.calvino         + .atteso.txt
├── informatica/
│   ├── ricerca_binaria.calvino    + .atteso.txt
│   ├── ordinamento_fusione.calvino + .atteso.txt
│   └── gioco_della_vita.calvino   + .atteso.txt
├── fisica/
│   ├── moto_parabolico.calvino    + .atteso.txt
│   ├── pendolo_armonico.calvino   + .atteso.txt
│   └── moto_browniano.calvino     + .atteso.txt
├── biologia/
│   ├── crescita_logistica.calvino + .atteso.txt
│   ├── formiche_feromoni.calvino  + .atteso.txt
│   └── ecosistema_lupi_pecore.calvino + .atteso.txt
└── cosmicomiche/
    ├── tutto_in_un_punto.calvino      + .atteso.txt
    ├── distanza_luna.calvino          + .atteso.txt
    ├── spirale_logaritmica.calvino    + .atteso.txt
    ├── mitosi_cellulare.calvino       + .atteso.txt
    └── accrescimento_cristalli.calvino + .atteso.txt

scripts/
└── genera-catalogo-esempi.mjs     # Genera packages/nucleo/src/esempi/datiCatalogo.ts da esempi/

packages/nucleo/
├── src/
│   ├── esempi/
│   │   ├── tipiCatalogo.ts        # Tipi CategoriaEsempio, EsempioDidattico, RiferimentoCosmicomiche
│   │   ├── datiCatalogo.ts        # Generato da esempi/ (zero node:fs, 100% browser-safe)
│   │   └── catalogo.ts            # Ricerca, normalizzazione, suggerimenti, formattazione testo
│   └── index.ts                   # Esportazioni pubbliche catalogo
└── test/
    └── esempi/
        └── catalogo.test.ts       # Esecuzione tutti i 18 esempi, parità disco, audit I & VI

packages/cli/
├── src/
│   ├── comandi.ts                 # Comandi /esempi, /esempio, /aiuto, /esegui da catalogo, avvisi visivi
│   └── console.ts                 # Propagazione rilevatori grafica/agenti ai comandi slash
└── test/
    └── console.test.ts            # Test /esempi, /esempi <cat>, /esempio <id>, /esegui, errori

packages/web/
├── src/
│   ├── tipi.ts                    # Nuova VoceTrascrizione "catalogoEsempi"
│   ├── comandi.ts                 # Comandi /esempi, /esempio, /aiuto
│   ├── vistaDom.ts                # Rendering cliccabile catalogo + pulsante "Esempi (/esempi)"
│   └── stili/tema.css             # Stili coerenti catalogo cliccabile nella trascrizione
└── test/
    ├── controllore.test.ts        # Test logica comandi /esempi e /esempio + errori
    └── vistaDom.test.ts           # Test pulsante rapido, clic su esempio, transizione grafica↔agenti, /salva
```

**Decisione sulla Struttura**: Si mantiene la struttura monorepo esistente a 3 pacchetti (`@calvino/nucleo`, `@calvino/cli`, `@calvino/web`), aggiungendo la cartella `esempi/` nella radice del repository come archivio leggibile dei file `.calvino` e sincronizzandola nel modulo browser-safe `packages/nucleo/src/esempi/datiCatalogo.ts` così da garantire una sola fonte autorevole senza alcuna dipendenza aggiuntiva.

## Monitoraggio della Complessità

Nessuna violazione costituzionale né eccezione architetturale da giustificare.
