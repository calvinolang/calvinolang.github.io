# Ricerca e Decisioni Architetturali — Tappa 4: Libreria ad Agenti in Italiano (stile NetLogo)

**Directory Specifica**: `specs/004-libreria-agenti`
**Data**: 2026-12-05
**Specifica di riferimento**: [spec.md](spec.md)

Questo documento consolida le decisioni tecniche della Fase 0 per integrare la libreria `Agenti`
nel monorepo Calvino nel rispetto integrale della [Costituzione](../../.specify/memory/constitution.md)
e in piena continuità con le Tappe 1–3.

---

## 1. Motore di Simulazione Puro nel Nucleo (`@calvino/nucleo`) e Riutilizzo Colori

- **Decisione**:
  - Implementare l'intera simulazione ad agenti in `packages/nucleo/src/agenti/` (mondo a griglia,
    celle, agenti, tracce penna, diffusione/evaporazione, vicinati, `chiedi`, generatore casuale
    riproducibile, controllo tipi e diagnostiche `AGE001`–`AGE010`) con **zero dipendenze runtime**
    (`dependencies: {}`, `types: []`).
  - Riutilizzare direttamente `risolviColore` e `COLORI_ITALIANI` da
    `packages/nucleo/src/grafica/colori.ts` così che `Agenti` e `Grafica` condividano esattamente
    gli stessi 19 colori italiani, codici `#RGB`/`#RRGGBB`, grigi, RGB/RGBA e suggerimenti per
    refusi.
- **Razionale**:
  - Mantiene il Principio III ("Unico Nucleo dell'Interprete"): nessuna logica di simulazione è
    duplicata tra console web, CLI e test.
  - Garantisce riproducibilità bit-a-bit delle simulazioni tra Node.js (CLI/test) e browser.
- **Alternative valutate**:
  - *Simulazione implementata dentro `@calvino/web`*: violerebbe il Principio III e impedirebbe
    l'esecuzione deterministica da CLI e nei test del nucleo isolato.

---

## 2. Rappresentazione di `Agente` e `Cella` senza Classi né `this` (Principio II)

- **Decisione**:
  - Rappresentare ogni `Agente` e ogni `Cella` esposti a Calvino come normali `ValoreOggetto`
    composti da proprietà di lettura (`id`, `specie` per l'agente; `x`, `y` per la cella) e funzioni
    native chiuse sullo stato del mondo (`a.avanza`, `a.giraDestra`, `a.vicini`, `c.impostaColore`,
    `c.leggi`, ecc.).
  - Sfruttare `ctx.chiamaFunzione` già presente su `ContestoChiamataNativa` per invocare in modo
    sincrono e protetto le callback di `Agenti.chiedi(insieme, fn)`, `Agenti.crea(..., init)` e
    `a.riproduci(init)`.
- **Razionale**:
  - Aderisce al 100% al Principio II (nessuna classe, ereditarietà, `this` o `new`), mantenendo al
    contempo una sintassi espressiva e leggibile identica ai metodi su liste e testi della Tappa 1.
  - Non richiede alcuna modifica alla grammatica o al parser del linguaggio.
- **Alternative valutate**:
  - *Solo funzioni procedurali `Agenti.avanza(a, 1)`*: più verbosa e meno intuitiva quando si
    compongono operazioni su agenti e celle dentro `Agenti.chiedi(...)`.

---

## 3. Generatore Casuale Riproducibile (`Mulberry32`) e `Agenti.chiedi` Non Distorto

- **Decisione**:
  - Implementare un generatore pseudo-casuale puro e deterministico (`Mulberry32`, 32-bit, zero
    dipendenze) in `packages/nucleo/src/agenti/casuale.ts`, isolato per istanza di `StatoMondoAgenti`.
  - Usarlo in tutte le operazioni casuali della simulazione: posizioni e direzioni iniziali in
    `Agenti.crea`, mescolamento Fisher-Yates in `Agenti.chiedi` (esattamente come `ask` di NetLogo
    per eliminare bias dovuti all'ordine di creazione), `Agenti.casualeTra`, `Agenti.interoCasuale`
    e `Agenti.scegliCasuale`.
  - Consentire di fissare il seme con `Agenti.semeCasuale(seme)` per ottenere esecuzioni identiche
    su qualsiasi piattaforma.
- **Razionale**: Garantisce `SC-003` (0 divergenze tra nucleo, CLI e console web) e un modello
  scientifico didatticamente corretto (nessun bias da ordine di scansione).
- **Alternative valutate**:
  - *Usare `Math.random()`*: impossibile fissare un seme in JavaScript standard, rendendo non
    riproducibili test ed esperimenti scientifici.

---

## 4. Diffusione Conservativa a Doppio Buffer e Tracce Penna Toroidali

- **Decisione**:
  - Implementare `Agenti.diffondi(chiave, tasso)` con **doppio buffer sincrono**: si leggono tutti i
    valori correnti delle celle in un array temporaneo prima di applicare gli incrementi distribuiti
    ai vicini (8 vicini in mondo toroidale; solo i vicini esistenti in mondo non toroidale), così
    che l'ordine di visita delle celle non introduca asimmetrie e la somma totale della proprietà
    resti conservata.
  - Quando un agente con `pennaGiu()` si sposta con `avanza`/`indietro`, registrare una
    `TracciaPenna` solo se il movimento non ha attraversato un bordo toroidale (evitando linee
    trasversali spurie sull'intero mondo).
- **Razionale**: Riproduce fedelmente la semantica didattica di `diffuse` e `pen-down` di NetLogo
  (Principio IV).

---

## 5. Visualizzazione nella Console Web con `p5.js` Lazy e Pannello Simulazione

- **Decisione**:
  - Riutilizzare **`p5.js` già installato in `@calvino/web`** (caricato dinamicamente via
    `import("p5")` solo alla creazione del mondo, mantenendo invariata la dimensione del bundle
    iniziale della console!) attraverso `packages/web/src/agenti/driverAgentiP5.ts` e
    `packages/web/src/agenti/pannelloMondo.ts`.
  - Mostrare il pannello simulazione solo quando `Agenti.creaMondo(...)` viene invocato, con barra
    di stato live (`Mondo <L> × <A> · Passo <P> · Agenti: <N>`) e controlli in italiano (`Avvia` /
    `Pausa`, `Passo singolo`, `Salva immagine`, `Chiudi mondo`).
  - Coordinare in `SessioneCalvino` l'eventuale convivenza con `Grafica`: creare un mondo `Agenti`
    mette in pausa un'eventuale animazione `Grafica` attiva (e viceversa), e `/azzera`, `/esci` o un
    nuovo `/esegui` arrestano e ripuliscono entrambi in modo pulito.
- **Razionale**: Nessuna nuova dipendenza nel monorepo, estetica 100% coerente con Tappe 2 e 3,
  zero regressioni sulle sessioni non ad agenti e facile testabilità DOM in `happy-dom` tramite
  `DriverAgenti` iniettabile.
- **Alternative valutate**:
  - *Introdurre una seconda libreria di rendering oltre `p5.js`*: inutile duplicazione e maggior
    peso del bundle.

---

## 6. Comportamento di `@calvino/cli` e Strategia di Test

- **Decisione**:
  - Collegare `creaDriverAgentiRegistratore()` in `packages/cli/src/cli.ts` e
    `packages/cli/src/console.ts`: tutti i programmi ad agenti (inclusi `Agenti.eseguiPassi(n)` e
    `stampa(...)`) vengono eseguiti in modo deterministico da terminale, emettendo una nota chiara
    in italiano sulla visualizzazione nella console web se è stato creato un mondo.
  - Verificare l'intera Tappa 4 con:
    - `packages/nucleo/test/unit/agenti.test.ts` (unit test completi su tutte le operazioni e
      invarianti);
    - `packages/nucleo/test/esempi/agenti/` + `packages/nucleo/test/esempi/agenti.test.ts` (3
      simulazioni `.calvino` deterministiche — passeggiata casuale, diffusione feromoni,
      predatore-preda — più 12 casi di errore `.errore.json` per `AGE001`–`AGE010`, tipo e ciclo
      infinito in `adOgniPasso`);
    - estensione di `packages/cli/test/cli.test.ts` (verifica determinismo CLI + avviso italiano +
      diagnostiche identiche);
    - `packages/web/test/agentiWeb.test.ts` (`happy-dom`: pannello mondo, `Avvia`/`Pausa`, `Passo
      singolo`, `Salva immagine`, `Chiudi mondo`, arresto errori in passo, ciclo `/salva` → `/azzera`
      → `/carica` → `/esegui` e convivenza con `Grafica`).
