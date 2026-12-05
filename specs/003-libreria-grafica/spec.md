# Specifica della Funzionalità: Libreria Grafica in Italiano (p5.js)

**Directory Specifica**: `specs/003-libreria-grafica`
**Creata**: 2026-12-05
**Stato**: Bozza
**Riferimento Visione**: Tappa 3 di [docs/visione.md](../../docs/visione.md)
**Input**: Descrizione utente: "Tappa 3 di docs/visione.md: libreria grafica bidimensionale e interattiva in italiano basata su p5.js (stile Processing), integrata nel nucleo di Calvino e visualizzata nella console web con tela interattiva, errori didattici in italiano, test automatici su programmi grafici di esempio e piena integrità del sito legacy."

## Chiarimenti

### Sessione 2026-12-05

- D: Come devono essere esposti i comandi della libreria grafica in Calvino (`Grafica.*` vs funzioni globali dirette)? → R: **Oggetto namespace `Grafica.*`** (es. `Grafica.creaTela(400, 400)`, `Grafica.sfondo("blu")`, `Grafica.cerchio(200, 200, 50)`), coerente con `Matematica.*` (Tappa 1) e privo di conflitti con variabili utente e con la futura libreria `Agenti.*` (Tappa 4).
- D: Quale modello di animazione ed eventi deve usare la libreria grafica? → R: **Registrazione esplicita con funzioni di prima classe** (es. `Grafica.anima(() => { ... })`, `Grafica.suClickMouse(() => { ... })`, `Grafica.suTastoPremuto((tasto) => { ... })`), così da funzionare in modo identico sia nei file `.calvino` sia nella console interattiva `calvino ❯ ` senza convenzioni globali implicite.

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Disegnare scene statiche 2D con comandi interamente in italiano (Priorità: P1)

Un principiante apre la console web di Calvino (o carica un file `.calvino`) e scrive un programma
grafico usando esclusivamente parole italiane per creare una tela bidimensionale, impostare sfondo,
colori di riempimento e contorno, spessore del tratto e disegnare forme geometriche (cerchi,
ellissi, rettangoli, quadrati, linee, triangoli, punti, archi, poligoni e testi). La tela appare
immediatamente nella console web mostrando il disegno prodotto, sia quando il programma viene eseguito
da file (`/carica` + `/esegui`) sia quando i comandi vengono inviati passo dopo passo al prompt
conversazionale `calvino ❯ `.

**Perché questa priorità**: È il fondamento della Tappa 3: permettere a studenti e insegnanti di
vedere subito risultati visivi concreti programmando interamente in italiano.

**Verifica indipendente**: Si può verificare eseguendo programmi `.calvino` grafici di esempio che
usano tutte le forme base, gli stili colore (RGB/grigio e nomi italiani dei colori) e le
trasformazioni geometriche, controllando sia la sequenza esatta dei comandi grafici prodotti dal
nucleo sia la resa visiva sulla tela nella console web.

**Scenari di accettazione**:

1. **Dato** una sessione attiva nella console web, **Quando** l'utente crea una tela (es. `400` per
   `300`), imposta uno sfondo (con nome colore italiano come `"blu"` o valori numerici `0–255`) e
   disegna un cerchio, un rettangolo e una linea, **Allora** compare il pannello tela interattivo con
   dimensioni `400×300` che mostra lo sfondo e tutte le forme disegnate nell'ordine eseguito.
2. **Dato** una tela già creata nella console web, **Quando** l'utente invia ulteriori istruzioni di
   disegno al prompt `calvino ❯ ` (es. un nuovo cerchio o un testo disegnato sulla tela), **Allora**
   la tela si aggiorna in tempo reale aggiungendo le nuove forme senza cancellare lo stato della
   sessione.
3. **Dato** un programma `.calvino` che usa trasformazioni del sistema di coordinate (traslazione,
   rotazione, scala, salvataggio e ripristino dello stato grafico), **Quando** viene eseguito,
   **Allora** le trasformazioni si applicano correttamente alle forme successive e il ripristino
   riporta esattamente stile e coordinate precedenti.
4. **Dato** un programma `.calvino` che specifica colori tramite nomi italiani (`"rosso"`, `"blu"`,
   `"verde"`, `"giallo"`, `"bianco"`, `"nero"`, `"arancione"`, `"viola"`, `"azzurro"`, `"grigio"`,
   `"rosa"`, `"marrone"`, `"ciano"`, `"magenta"`, `"oro"`, `"trasparente"`), valori numerici
   (`grigio`, `r, g, b`, `r, g, b, trasparenza`) o codice esadecimale (`"#ff6600"`), **Allora** tutti
   i formati sono riconosciuti correttamente e applicati in modo coerente.

---

### Storia Utente 2 - Creare animazioni fluide e disegni interattivi con mouse e tastiera (Priorità: P1)

Uno studente realizza un programma animato o interattivo (es. una pallina che rimbalza, un disegno
che segue il puntatore del mouse o un oggetto spostabile con i tasti freccia) usando il ciclo di
animazione, lo stato del puntatore (`mouseX`, `mouseY`, pressione del mouse), il conteggio dei
fotogrammi e i gestori di eventi di mouse e tastiera in italiano. Può mettere in pausa o riprendere
l'animazione sia dal codice sia dai controlli essenziali del pannello tela.

**Perché questa priorità**: L'interattività e l'animazione nello stile di Processing/`p5.js` sono ciò
che distingue una libreria grafica creativa ed educativa da un semplice disegnatore statico, ed è
indispensabile per gli esempi di fisica, biologia e *Cosmicomiche* della Tappa 5.

**Verifica indipendente**: Si può verificare eseguendo programmi animati e interattivi nella console
web (e con simulazione deterministica di fotogrammi ed eventi nei test automatici), accertando
l'avanzamento dei fotogrammi, la reazione a click/movimenti mouse e tasti premuti, e l'arresto
pulito su pausa, `/azzera`, `/esegui` o `/esci`.

**Scenari di accettazione**:

1. **Dato** un programma Calvino che definisce un'animazione fotogramma per fotogramma con una
   variabile di posizione aggiornata a ogni fotogramma, **Quando** viene eseguito nella console web,
   **Allora** la tela si aggiorna continuamente in modo fluido e il contatore dei fotogrammi avanza
   progressivamente.
2. **Dato** un programma che legge la posizione del mouse o registra azioni su click del mouse o
   pressione di un tasto, **Quando** l'utente muove il cursore sulla tela, clicca o preme un tasto
   mentre la tela è attiva, **Allora** il programma riceve coordinate e nome del tasto coerenti e
   aggiorna il disegno di conseguenza.
3. **Dato** un'animazione attiva nella console web, **Quando** l'utente invoca il comando di arresto
   del ciclo (o clicca il controllo di pausa sulla tela) oppure digita `/azzera`, `/esegui` o `/esci`,
   **Allora** l'animazione precedente si ferma immediatamente e in modo pulito senza lasciare cicli
   attivi in sottofondo né interferire con il programma successivo.

---

### Storia Utente 3 - Ricevere diagnostiche grafiche didattiche in italiano senza bloccare la sessione (Priorità: P1)

Un principiante commette un errore usando la libreria grafica: chiama una funzione di disegno prima
di creare la tela, passa dimensioni negative o nulle a `creaTela`, usa un nome colore inesistente
(es. `"rossso"`), passa un testo dove serve un numero, oppure provoca un errore a tempo di esecuzione
dentro un fotogramma di animazione. Calvino segnala l'errore con la consueta diagnostica italiana
(categoria, origine, riga, colonna, `Cosa è successo:` e `Suggerimento:`, proponendo il colore o
nome più simile se c'è un refuso) e arresta in modo controllato l'animazione errata mantenendo la
console reattiva.

**Perché questa priorità**: Rispetta i Principi I e IV: un errore in un ciclo di animazione non deve
mai inondare la console di centinaia di errori al secondo né esporre eccezioni tecniche in inglese di
`p5.js`.

**Verifica indipendente**: Si può verificare eseguendo programmi `.calvino` grafici intenzionalmente
errati (errori di tipo, argomenti fuori intervallo, disegno prima della creazione tela, colore
sconosciuto, errore dentro il ciclo di animazione) e verificando che ogni diagnostica riporti riga,
colonna, spiegazione e suggerimento in italiano senza gergo inglese né ripetizione incontrollata.

**Scenari di accettazione**:

1. **Dato** un programma che chiama una funzione di disegno (es. cerchio) prima di aver creato la
   tela, **Quando** viene eseguito, **Allora** l'interprete emette una diagnostica in italiano con
   riga e colonna spiegando che occorre prima creare la tela e suggerendo la chiamata appropriata.
2. **Dato** un programma che passa valori non validi (es. larghezza `<= 0` alla creazione tela,
   colore `"rossso"` non riconosciuto, valore colore fuori intervallo `0–255` o numero errato di
   argomenti), **Quando** viene eseguito, **Allora** riceve una diagnostica in italiano chiara con
   suggerimento concreto (incluso il suggerimento `'rosso'` per `'rossso'`).
3. **Dato** un programma animato che solleva un errore durante un fotogramma (es. divisione per zero
   o ciclo infinito dentro il fotogramma), **Quando** l'errore si verifica, **Allora** l'animazione si
   interrompe immediatamente, viene mostrato un solo pannello di errore in italiano nella console e
   la sessione resta utilizzabile senza bloccare il browser.

---

### Storia Utente 4 - Coerenza tra nucleo unico, console web e riga di comando (Priorità: P2)

Un utente esegue lo stesso programma grafico `.calvino` dalla console web (vedendo la tela `p5.js`)
oppure lo verifica/esegue da riga di comando (`calvino disegno.calvino`) o nei test automatici sul
nucleo isolato. Tutti i controlli lessicali, sintattici, di tipo e di validazione degli argomenti
grafici funzionano in modo identico in tutti gli ambienti grazie all'unico nucleo dell'interprete
(Principio III), mentre la CLI informa chiaramente in italiano che la visualizzazione della tela
richiede la console web.

**Perché questa priorità**: Garantisce il Principio III ("Nessuna funzionalità del linguaggio, regola
semantica o messaggio di errore PUÒ esistere in una sola delle tre interfacce") e il Principio V
(esecuzione automatica di tutti i programmi grafici di esempio nella suite di test senza richiedere
un display grafico).

**Verifica indipendente**: Si può verificare eseguendo gli stessi programmi grafici validi ed errati
sul nucleo isolato (con registratore di operazioni grafiche nei test), sulla CLI (verificando
assenza di crash, esecuzione di `stampa(...)`, stessi errori di validazione e avviso chiaro in
italiano) e nella console web (verificando la tela interattiva).

**Scenari di accettazione**:

1. **Dato** un programma grafico `.calvino` valido con chiamate di disegno e `stampa(...)`, **Quando**
   viene eseguito tramite il nucleo nei test automatici con ambiente grafico simulato, **Allora**
   tutte le operazioni grafiche e i parametri normalizzati vengono verificati in modo deterministico
   insieme alle stampe attese.
2. **Dato** un programma grafico `.calvino` valido, **Quando** viene eseguito da riga di comando con
   `calvino disegno.calvino`, **Allora** il programma viene verificato ed eseguito senza errori
   tecnici, produce eventuali `stampa(...)` e mostra un avviso chiaro in italiano che indica di usare
   la console web per visualizzare la tela grafica.
3. **Dato** un programma grafico `.calvino` con errori di tipo o argomenti non validi, **Quando**
   viene eseguito in CLI o nella console web, **Allora** produce esattamente la stessa diagnostica
   italiana (categoria, riga, colonna, spiegazione e suggerimento).

---

### Storia Utente 5 - Integrità della console web, del salvataggio e del sito legacy (Priorità: P2)

Uno studente che usa la console web per programmi non grafici continua a godere esattamente dello
stesso aspetto conversazionale pulito della Tappa 2 (il pannello tela appare solo quando un programma
crea una tela e può essere richiuso/ripulito con `/azzera`), può salvare i programmi grafici con
`/salva` e ricaricarli con `/carica` + `/esegui`, mentre tutti i file del sito legacy e `calvino.zip`
restano intatti fino alla Tappa 7.

**Perché questa priorità**: Evita regressioni sull'esperienza conversazionale della Tappa 2 e tutela
il vincolo costituzionale di continuità del sito (Principio VII).

**Verifica indipendente**: Si può verificare eseguendo l'intera suite di test delle Tappe 1 e 2
insieme ai nuovi test della Tappa 3, controllando che il pannello tela resti nascosto fino alla
creazione di una tela, che il salvataggio/caricamento `.calvino` funzioni per sketch grafici e che
nessun file legacy risulti modificato.

**Scenari di accettazione**:

1. **Dato** che l'utente apre la console web e digita solo codice Calvino non grafico (es. `2 + 2`),
   **Quando** interagisce con la console, **Allora** l'interfaccia conserva esattamente l'aspetto
   conversazionale pulito della Tappa 2 senza occupare spazio con una tela vuota.
2. **Dato** un programma grafico scritto nella console web, **Quando** l'utente usa `/salva`, poi
   `/azzera` (che chiude e ferma la tela attiva), poi `/carica` e `/esegui`, **Allora** la tela viene
   ricreata e il disegno o l'animazione riprendono esattamente come prima.
3. **Dato** il repository al termine della Tappa 3, **Quando** si verifica lo stato di tutti i file
   del sito legacy (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`,
   `font-awesome/`, `mail/`, `calvino.pdf`, `calvino.zip`), **Allora** risultano tutti intatti e non
   modificati.

---

### Casi Limite

- **Chiamata grafica prima di creare la tela**: qualsiasi comando di disegno, stile o trasformazione
  invocato prima di aver creato la tela produce una diagnostica didattica in italiano con riga,
  colonna e suggerimento di creare prima la tela.
- **Dimensioni tela non valide o eccessive**: larghezza o altezza `<= 0`, non finite o superiori a un
  limite di sicurezza didattico (`2000×2000` pixel) producono una diagnostica chiara in italiano.
- **Nuova creazione della tela su tela già esistente**: chiamare di nuovo la creazione della tela
  ridimensiona e reinizializza in modo pulito la tela corrente (fermando l'eventuale animazione
  precedente se avviata da un nuovo `/esegui`) senza creare tele duplicate nella pagina.
- **Colore non valido**: un testo colore non riconosciuto (es. `"rossso"`) propone il nome italiano
  più simile quando plausibile; valori RGB o trasparenza fuori intervallo (`< 0` o `> 255`) o numero
  errato di argomenti producono un errore didattico chiaro.
- **`ripristinaStile` senza un precedente `salvaStile`**: segnala un errore chiaro in italiano
  spiegando che non esiste uno stato grafico salvato da ripristinare, evitando corruzione silente
  dello stack grafico.
- **Poligono chiuso in modo incoerente**: iniziare un poligono senza chiuderlo o chiamare vertice/fine
  poligono senza averlo aperto produce un errore didattico in italiano.
- **Errore o ciclo infinito dentro un fotogramma di animazione**: le guardie di sicurezza del nucleo
  (passi massimi e profondità di ricorsione per fotogramma) arrestano l'esecuzione, interrompono il
  ciclo di animazione e mostrano una sola diagnostica chiara in italiano senza bloccare il browser.
- **Tastiera tra prompt della console e tela interattiva**: quando il cursore è nel campo di testo del
  prompt della console, la digitazione resta destinata al prompt; quando l'utente interagisce con la
  tela (es. cliccandoci sopra), gli eventi da tastiera vengono inoltrati ai gestori del programma
  grafico senza interferire con i comandi della console.
- **Ridimensionamento schermo / schermi stretti**: su schermi ampi tela e console convivono in modo
  leggibile fianco a fianco, mentre su schermi stretti si dispongono verticalmente mantenendo sia la
  tela sia il prompt accessibili e utilizzabili.
- **Velocità dei fotogrammi (`fotogrammiAlSecondo`) non valida**: valori `<= 0` o `> 120` producono
  una diagnostica chiara in italiano con l'intervallo ammesso.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

#### A. Convenzione lessicale e modello di programmazione grafica

- **FR-001**: Tutti i simboli, comandi, funzioni, proprietà e messaggi di errore della libreria
  grafica DEVONO essere espressi interamente in italiano chiaro e adatto ai principianti, senza alcun
  termine inglese esposto all'utente finale (Principio I).
- **FR-002**: Tutti i comandi e le funzioni della libreria grafica DEVONO essere esposti attraverso
  l'oggetto globale `Grafica` (es. `Grafica.creaTela(400, 400)`, `Grafica.sfondo("blu")`,
  `Grafica.cerchio(200, 200, 50)`), in piena coerenza con `Matematica` della Tappa 1, evitando
  collisioni con variabili definite dall'utente e con le future librerie (come `Agenti` nella Tappa
  4).
- **FR-003**: Le animazioni e gli eventi interattivi DEVONO basarsi esclusivamente sulla
  registrazione esplicita di funzioni di prima classe tramite `Grafica.anima(fn)`,
  `Grafica.suClickMouse(fn)`, `Grafica.suPressioneMouse(fn)`, `Grafica.suRilascioMouse(fn)`,
  `Grafica.suMovimentoMouse(fn)`, `Grafica.suTastoPremuto(fn)` e `Grafica.suTastoRilasciato(fn)`,
  garantendo comportamento identico nei file `.calvino` e nella console interattiva `calvino ❯ `
  senza funzioni globali implicite.

#### B. Catalogo funzionale della libreria `Grafica` (ispirata a Processing / `p5.js`)

- **FR-004**: L'oggetto `Grafica` DEVE fornire la gestione della tela e delle sue informazioni:
  - `Grafica.creaTela(larghezza, altezza)` con dimensioni positive fino a `2000×2000` pixel;
  - `Grafica.sfondo(...)` con tutti i formati colore definiti in `FR-006`;
  - `Grafica.larghezza()`, `Grafica.altezza()` e `Grafica.fotogramma()` per leggere dimensioni
    correnti della tela e numero progressivo di fotogramma.
- **FR-005**: L'oggetto `Grafica` DEVE fornire il disegno delle forme bidimensionali essenziali nello
  stile di Processing/`p5.js`:
  - `Grafica.punto(x, y)`;
  - `Grafica.linea(x1, y1, x2, y2)`;
  - `Grafica.rettangolo(x, y, larghezza, altezza, raggio?)`;
  - `Grafica.quadrato(x, y, lato, raggio?)`;
  - `Grafica.cerchio(x, y, diametro)`;
  - `Grafica.ellisse(x, y, larghezza, altezza)`;
  - `Grafica.triangolo(x1, y1, x2, y2, x3, y3)`;
  - `Grafica.arco(x, y, larghezza, altezza, inizio, fine)`;
  - poligoni liberi: `Grafica.iniziaForma()`, `Grafica.vertice(x, y)`,
    `Grafica.terminaForma(chiudi?)`;
  - testo disegnato sulla tela: `Grafica.scriviTesto(contenuto, x, y)`,
    `Grafica.dimensioneTesto(px)`, `Grafica.allineamentoTesto(orizzontale, verticale?)` con valori
    italiani `"sinistra"`, `"centro"`, `"destra"` (orizzontale) e `"alto"`, `"centro"`, `"basso"`
    (verticale).
- **FR-006**: L'oggetto `Grafica` DEVE fornire il controllo di colori e stili:
  - `Grafica.riempimento(...)` e `Grafica.nessunRiempimento()`;
  - `Grafica.contorno(...)`, `Grafica.nessunContorno()` e `Grafica.spessoreContorno(spessore)`;
  - formati colore accettati in modo uniforme da `Grafica.sfondo`, `Grafica.riempimento` e
    `Grafica.contorno`:
    1. scala di grigi numerica: `(grigio)` o `(grigio, trasparenza)` con valori in `0..255`;
    2. RGB/RGBA numerico: `(rosso, verde, blu)` o `(rosso, verde, blu, trasparenza)` con valori in
       `0..255`;
    3. testo con nome italiano del colore (`"bianco"`, `"nero"`, `"rosso"`, `"verde"`, `"blu"`,
       `"giallo"`, `"arancione"`, `"viola"`, `"rosa"`, `"azzurro"`, `"ciano"`, `"magenta"`,
       `"grigio"`, `"grigioChiaro"`, `"grigioScuro"`, `"marrone"`, `"oro"`, `"argento"`,
       `"trasparente"`) oppure codice esadecimale (`"#RRGGBB"` / `"#RGB"`).
- **FR-007**: L'oggetto `Grafica` DEVE fornire le trasformazioni geometriche e la gestione dello
  stato grafico:
  - `Grafica.trasla(dx, dy)`;
  - `Grafica.ruota(angolo)` (con angoli espressi in **gradi** per impostazione predefinita,
    configurabili in `"gradi"` o `"radianti"` tramite `Grafica.modalitaAngoli(unita)`);
  - `Grafica.scala(fattoreX, fattoreY?)`;
  - `Grafica.salvaStile()` e `Grafica.ripristinaStile()` per isolare stili e trasformazioni di
    singoli elementi.
- **FR-008**: L'oggetto `Grafica` DEVE fornire il controllo del ciclo di animazione e l'interazione
  con mouse e tastiera:
  - ciclo e ritmo: `Grafica.anima(fn)`, `Grafica.fotogrammiAlSecondo(fps)` con `1..120`,
    `Grafica.fermaCiclo()`, `Grafica.riprendiCiclo()`, `Grafica.ridisegna()`;
  - stato in lettura di puntatore e tastiera: `Grafica.mouseX()`, `Grafica.mouseY()`,
    `Grafica.mousePremuto()`, `Grafica.tastoPremuto()`, `Grafica.tasto()`;
  - registrazione gestori di eventi: `Grafica.suClickMouse(fn)`, `Grafica.suPressioneMouse(fn)`,
    `Grafica.suRilascioMouse(fn)`, `Grafica.suMovimentoMouse(fn)`, `Grafica.suTastoPremuto(fn)`
    (riceve il nome del tasto come `testo`), `Grafica.suTastoRilasciato(fn)` (riceve il nome del
    tasto come `testo`).
- **FR-009**: L'oggetto `Grafica` DEVE fornire utilità matematico-grafiche essenziali in italiano:
  `Grafica.mappa(valore, inizio1, fine1, inizio2, fine2)`, `Grafica.limita(valore, minimo, massimo)`,
  `Grafica.distanza(x1, y1, x2, y2)` e `Grafica.interpola(inizio, fine, frazione)` (corrispondenti a
  `map`, `constrain`, `dist`, `lerp` di `p5.js`).

#### C. Integrazione nell'unico nucleo, console web e comportamento su CLI

- **FR-010**: La semantica, il controllo dei tipi e la validazione di tutti i comandi grafici DEVONO
  risiedere nell'unico nucleo dell'interprete (Principio III), che comunica con la resa visiva
  mediante un'interfaccia astratta priva di dipendenze dal browser così che il nucleo resti
  eseguibile sia nel browser sia in ambienti privi di finestra grafica (CLI e test automatici).
- **FR-011**: Nella console web, la visualizzazione della tela DEVE poggiare su `p5.js` (in modalità
  isolata per istanza, senza inquinare lo spazio globale della pagina) all'interno di un pannello
  tela integrato che:
  - resta nascosto finché non viene creata una tela, preservando l'aspetto della Tappa 2 per i
    programmi non grafici;
  - compare automaticamente alla creazione della tela offrendo controlli essenziali in italiano
    (pausa/riprendi animazione quando un'animazione è attiva, salvataggio dell'immagine della tela in
    PNG, chiusura della tela);
  - si ferma e si ripulisce automaticamente su `/azzera`, su `/esci` e prima di un nuovo `/esegui`.
- **FR-012**: Nella riga di comando (`calvino <file.calvino>` e console CLI), l'esecuzione di un
  programma grafico DEVE verificare e validare tutte le chiamate grafiche con gli stessi errori
  didattici della console web, eseguire tutte le altre istruzioni (incluse `stampa(...)`) senza
  crash, e mostrare un messaggio informativo chiaro in italiano che spiega che il disegno grafico è
  visualizzabile nella console web.

#### D. Diagnostica, test automatici e vincoli costituzionali

- **FR-013**: Ogni errore statico o a tempo di esecuzione legato alla libreria grafica (tipo errato,
  numero di argomenti errato, chiamata prima di `creaTela`, dimensione non valida, colore
  sconosciuto, valore fuori intervallo, `ripristinaStile` senza `salvaStile`, poligono non aperto,
  errore o ciclo infinito dentro un fotogramma) DEVE produrre una diagnostica strutturata in italiano
  con categoria, origine, riga, colonna, spiegazione e suggerimento, senza esporre mai errori
  tecnici in inglese di `p5.js`.
- **FR-014**: Tutte le funzionalità grafiche (forme, colori, trasformazioni, utilità, animazione,
  eventi mouse/tastiera, gestione pannello tela nella console web e tutti i casi di errore grafici)
  DEVONO essere coperte da test automatici che includano programmi `.calvino` grafici di esempio e
  casi di errore verificati su riga, colonna, spiegazione e suggerimento (Principio V).
- **FR-015**: L'intera implementazione della Tappa 3 NON DEVE modificare né rimuovere alcun file del
  sito pubblico legacy (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`,
  `font-awesome/`, `mail/`, `calvino.pdf`) né `calvino.zip` (Principio VII), e NON DEVE violare il
  Principio VI sul diritto d'autore di Italo Calvino.

---

### Tabella Completa della Libreria `Grafica` (Italiano ↔ `p5.js`)

| Funzione Calvino | Equivalente `p5.js` | Ruolo |
|---|---|---|
| `Grafica.creaTela(larghezza, altezza)` | `createCanvas(w, h)` | Crea (o ridimensiona) la tela 2D |
| `Grafica.sfondo(...)` | `background(...)` | Pulisce e colora lo sfondo della tela |
| `Grafica.larghezza()` / `Grafica.altezza()` | `width` / `height` | Restituisce larghezza e altezza correnti della tela |
| `Grafica.fotogramma()` | `frameCount` | Restituisce il numero di fotogramma corrente |
| `Grafica.punto(x, y)` | `point(x, y)` | Disegna un punto |
| `Grafica.linea(x1, y1, x2, y2)` | `line(x1, y1, x2, y2)` | Disegna un segmento |
| `Grafica.rettangolo(x, y, l, a, r?)` | `rect(x, y, w, h, r?)` | Disegna un rettangolo (eventualmente arrotondato) |
| `Grafica.quadrato(x, y, lato, r?)` | `square(x, y, s, r?)` | Disegna un quadrato |
| `Grafica.cerchio(x, y, diametro)` | `circle(x, y, d)` | Disegna un cerchio centrato in `(x, y)` |
| `Grafica.ellisse(x, y, l, a)` | `ellipse(x, y, w, h)` | Disegna un'ellisse centrata in `(x, y)` |
| `Grafica.triangolo(x1, y1, x2, y2, x3, y3)` | `triangle(...)` | Disegna un triangolo |
| `Grafica.arco(x, y, l, a, inizio, fine)` | `arc(...)` | Disegna un arco (gradi predefiniti) |
| `Grafica.iniziaForma()` / `Grafica.vertice(x, y)` / `Grafica.terminaForma(chiudi?)` | `beginShape` / `vertex` / `endShape` | Disegna un poligono o spezzata libera |
| `Grafica.scriviTesto(testo, x, y)` | `text(str, x, y)` | Disegna testo sulla tela |
| `Grafica.dimensioneTesto(px)` | `textSize(px)` | Imposta la dimensione del testo sulla tela |
| `Grafica.allineamentoTesto(orizz, vert?)` | `textAlign(h, v?)` | Imposta l'allineamento (`"sinistra"`, `"centro"`, `"destra"`, `"alto"`, `"basso"`) |
| `Grafica.riempimento(...)` / `Grafica.nessunRiempimento()` | `fill(...)` / `noFill()` | Imposta o disattiva il colore di riempimento |
| `Grafica.contorno(...)` / `Grafica.nessunContorno()` | `stroke(...)` / `noStroke()` | Imposta o disattiva il colore del contorno |
| `Grafica.spessoreContorno(px)` | `strokeWeight(px)` | Imposta lo spessore del contorno |
| `Grafica.trasla(dx, dy)` | `translate(dx, dy)` | Sposta l'origine del sistema di coordinate |
| `Grafica.ruota(angolo)` | `rotate(angle)` | Ruota il sistema di coordinate |
| `Grafica.scala(fx, fy?)` | `scale(sx, sy?)` | Scala il sistema di coordinate |
| `Grafica.modalitaAngoli(unita)` | `angleMode(...)` | Imposta `"gradi"` (predefinito) o `"radianti"` |
| `Grafica.salvaStile()` / `Grafica.ripristinaStile()` | `push()` / `pop()` | Salva e ripristina stile e trasformazioni |
| `Grafica.anima(fn)` | `draw` loop | Registra la funzione eseguita ad ogni fotogramma |
| `Grafica.fotogrammiAlSecondo(fps)` | `frameRate(fps)` | Imposta la velocità dell'animazione (`1..120`) |
| `Grafica.fermaCiclo()` / `Grafica.riprendiCiclo()` / `Grafica.ridisegna()` | `noLoop()` / `loop()` / `redraw()` | Controlla pausa, ripresa e singolo fotogramma |
| `Grafica.mouseX()` / `Grafica.mouseY()` / `Grafica.mousePremuto()` | `mouseX` / `mouseY` / `mouseIsPressed` | Legge posizione e stato del mouse sulla tela |
| `Grafica.tastoPremuto()` / `Grafica.tasto()` | `keyIsPressed` / `key` | Legge stato e nome dell'ultimo tasto premuto |
| `Grafica.suClickMouse(fn)` / `Grafica.suPressioneMouse(fn)` / `Grafica.suRilascioMouse(fn)` / `Grafica.suMovimentoMouse(fn)` | `mouseClicked` / `mousePressed` / `mouseReleased` / `mouseMoved` | Registra gestori di eventi del mouse |
| `Grafica.suTastoPremuto(fn)` / `Grafica.suTastoRilasciato(fn)` | `keyPressed` / `keyReleased` | Registra gestori di eventi tastiera (passando il tasto come `testo`) |
| `Grafica.mappa(v, a1, b1, a2, b2)` | `map(...)` | Riscala un valore da un intervallo a un altro |
| `Grafica.limita(v, min, max)` | `constrain(...)` | Vincola un valore tra `min` e `max` |
| `Grafica.distanza(x1, y1, x2, y2)` | `dist(...)` | Calcola la distanza euclidea tra due punti |
| `Grafica.interpola(a, b, t)` | `lerp(...)` | Interpolazione lineare tra `a` e `b` |

---

### Entità Principali

- **Tela Grafica**: superficie bidimensionale attiva associata alla sessione corrente, caratterizzata
  da dimensioni (`larghezza`, `altezza`), stato di stile corrente (riempimento, contorno, spessore,
  dimensione e allineamento testo, unità angoli) e stato di animazione (`inEsecuzione`,
  `fotogrammiAlSecondo`, `numeroFotogramma`).
- **Comando Grafico**: operazione elementare normalizzata e validata dal nucleo (creazione tela,
  sfondo, forma geometrica, stile, trasformazione, testo) destinata al motore di resa (`p5.js` nella
  console web o registratore/simulatore nei test e nella CLI).
- **Colore Calvino**: rappresentazione normalizzata di un colore (`rosso`, `verde`, `blu`,
  `trasparenza` ciascuno in `0..255`), ottenuta da nome italiano, scala di grigi, tripletta/quadrupla
  RGB(A) o codice esadecimale.
- **Stato di Interazione**: istantanea aggiornata degli input dell'utente sulla tela (`mouseX`,
  `mouseY`, `mousePremuto`, `tastoPremuto`, `tasto`) e dei gestori registrati per fotogrammi ed
  eventi mouse/tastiera.

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Un principiante può scrivere ed eseguire il proprio primo disegno 2D colorato (tela,
  sfondo, forme geometriche e testo) e la propria prima animazione interattiva con il mouse nella
  console web usando al 100% parole italiane, senza conoscere alcun termine inglese di Processing o
  `p5.js`.
- **SC-002**: Il 100% dei comandi grafici specificati (tela, forme 2D, colori italiani e RGB,
  trasformazioni, testo, utilità `mappa`/`limita`/`distanza`/`interpola`, ciclo di animazione ed
  eventi mouse/tastiera) è coperto da test automatici con programmi `.calvino` grafici di esempio.
- **SC-003**: Il 100% delle categorie di errore grafiche previste (chiamata prima della tela,
  dimensioni non valide, colore sconosciuto con suggerimento, valori fuori intervallo, tipo/numero
  argomenti errati, `ripristinaStile` sbilanciato, errore o ciclo infinito in animazione) è verificato
  da test automatici su riga, colonna, spiegazione in italiano, suggerimento e assenza di gergo
  inglese.
- **SC-004**: Le animazioni didattiche tipiche (fino a 50 forme per fotogramma) girano in modo fluido
  nella console web (almeno 30 fotogrammi al secondo su dispositivi standard) e un errore o ciclo
  infinito dentro un fotogramma arresta l'animazione in meno di 1 secondo mostrando una sola
  diagnostica chiara senza bloccare la pagina.
- **SC-005**: Il 100% dei test delle Tappe 1 e 2 continua a passare senza regressioni, il pannello
  tela resta invisibile per programmi non grafici, e i programmi grafici salvati con `/salva`
  funzionano integralmente dopo `/azzera` → `/carica` → `/esegui`.
- **SC-006**: Il 100% dei file del sito pubblico legacy e `calvino.zip` rimane inalterato (zero
  modifiche o rimozioni), e la verifica di conformità al Principio VI registra zero violazioni.

## Assunzioni e Confini di Ambito

- **Ambito escluso dalla Tappa 3**: grafica 3D (`WEBGL`), caricamento di immagini/audio/video
  esterni, webcam/microfono, libreria ad agenti stile NetLogo (Tappa 4), raccolta completa di esempi
  tematici e *Cosmicomiche* (Tappa 5), plugin VS Code (Tappa 6) e nuovo sito pubblico (Tappa 7).
- **Unità angolari in grafica**: per massima naturalezza didattica con studenti alle prime armi, gli
  angoli dei comandi grafici (`ruota`, `arco`) usano i **gradi** per impostazione predefinita (es.
  `ruota(45)`, `arco(..., 0, 90)`), con possibilità esplicita di passare a `"radianti"` tramite
  `modalitaAngoli("radianti")`. `Matematica.seno`/`coseno`/`tangente` mantengono invariata la loro
  semantica della Tappa 1.
- **Sistema di coordinate**: coerente con Processing e `p5.js`, con origine `(0, 0)` nell'angolo in
  alto a sinistra, asse X crescente verso destra e asse Y crescente verso il basso.
- **Motore di resa**: la resa visiva nella console web utilizza `p5.js` come richiesto esplicitamente
  dalla visione di progetto e dalla Costituzione; nessun termine o errore tecnico in inglese di
  `p5.js` viene esposto all'utente finale.

## Verifica di Conformità Costituzionale

Verifica esplicita della presente specifica rispetto alla [Costituzione](../../.specify/memory/constitution.md) (v1.0.0):

| Principio | Esito | Evidenza nella Specifica |
|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | CONFORME | Comandi, forme, colori, controlli del pannello tela ed errori grafici 100% in italiano con `(riga, colonna, spiegazione, suggerimento)` (`FR-001`, `FR-004`–`FR-009`, `FR-013`, `SC-001`, `SC-003`) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | CONFORME | Nessuna classe/OOP introdotta; la libreria grafica si integra con funzioni, tipi opzionali e valori semplici di Calvino |
| **III. Unico Nucleo dell'Interprete** | CONFORME | Tipi, firme e validazione grafica risiedono nel nucleo unico con backend grafico astratto condiviso tra console web, CLI e test (`FR-010`, `FR-012`, Storia Utente 4) |
| **IV. Didattica Prima delle Prestazioni** | CONFORME | Gradi predefiniti in grafica, colori per nome italiano, arresto immediato su errore in animazione, messaggi chiari invece di fallimenti silenziosi (`FR-006`, `FR-007`, `FR-013`) |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | CONFORME | Suite automatica su programmi `.calvino` grafici di esempio e casi di errore verificati (`FR-014`, `SC-002`, `SC-003`) |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | CONFORME | Zero brani, citazioni, parafrasi o immagini legate a Italo Calvino (`FR-015`, `SC-006`) |
| **VII. Sostituzione Groovy e Continuità del Sito** | CONFORME | Conservazione integrale del sito legacy e di `calvino.zip` fino alla Tappa 7 (`FR-015`, Storia Utente 5, `SC-006`) |
| **VIII. Artefatti Spec Kit in Italiano** | CONFORME | Intera specifica, scenari, requisiti e checklist redatti in italiano |
