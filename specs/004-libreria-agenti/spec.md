# Specifica della Funzionalità: Libreria per Simulazioni ad Agenti in Italiano (stile NetLogo)

**Directory Specifica**: `specs/004-libreria-agenti`
**Creata**: 2026-12-05
**Stato**: Bozza
**Riferimento Visione**: Tappa 4 di [docs/visione.md](../../docs/visione.md)
**Input**: Descrizione utente: "Tappa 4 di docs/visione.md: libreria per la programmazione e simulazione ad agenti in italiano nello stile di NetLogo (namespace Agenti.*, mondo/celle, agenti mobili con movimento, proprietà, vicinato, ask/chiedi, ciclo a passi), integrata nel nucleo puro di Calvino, visualizzata in tempo reale nella console web, eseguibile in modo deterministico da CLI e test automatici, con errori didattici in italiano e piena integrità del sito legacy."

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Creare un mondo a celle e muovere agenti autonomi in italiano (Priorità: P1)

Uno studente o un insegnante scrive un programma `.calvino` usando il namespace `Agenti.*` per
creare un mondo bidimensionale diviso in celle (nello stile delle *patches* di NetLogo), popolare il
mondo con uno o più gruppi di agenti mobili (*turtles*) dotati di colore, forma, dimensione,
direzione, penna e proprietà personalizzate, e impartire comportamenti collettivi tramite
`Agenti.chiedi(...)` (`ask`). Nella console web vede subito la griglia, le tracce lasciate dalle
penne e gli agenti orientati che si muovono nel mondo.

**Perché questa priorità**: È il fondamento concettuale della programmazione ad agenti nello stile
di NetLogo: senza mondo a celle, agenti mobili, proprietà e `Agenti.chiedi`, non è possibile
esprimere alcuna simulazione.

**Verifica indipendente**: Si può verificare eseguendo programmi `.calvino` che creano un mondo
(toroidale e con bordi chiusi), generano agenti di specie diverse, li muovono con `avanza`,
`giraDestra`, `orientaVerso`, `vaiA`, disegnano tracce con la penna e modificano proprietà di agenti
e celle, controllando sia lo stato esatto del mondo nel nucleo sia la visualizzazione in tempo reale
nella console web.

**Scenari di accettazione**:

1. **Dato** una sessione attiva in Calvino, **Quando** l'utente chiama `Agenti.creaMondo(30, 30)` e
   `Agenti.crea(20, (a) => { a.impostaColore("ciano") })`, **Allora** viene creato un mondo `30×30`
   con `20` agenti vivi (`Agenti.conta() == 20`), ciascuno dotato di posizione, direzione, colore e
   forma predefinita, e nella console web compare automaticamente il pannello di simulazione.
2. **Dato** un mondo popolato da agenti di specie diverse (es. `"pecora"` e `"lupo"`), **Quando**
   l'utente esegue `Agenti.chiedi(Agenti.specie("pecora"), (p) => { p.giraDestra(15); p.avanza(1) })`,
   **Allora** solo gli agenti della specie `"pecora"` ruotano e avanzano aggiornando la propria
   posizione, rispettando la topologia toroidale (avvolgimento sui bordi) oppure fermandosi/restando
   entro i confini quando `toroidale` è `falso`.
3. **Dato** un agente con `a.pennaGiu()` attiva, **Quando** l'agente avanza con `a.avanza(...)`,
   **Allora** viene registrata e disegnata sulla tela la traccia colorata del percorso; dopo
   `a.pennaSu()` il movimento non lascia più traccia, e `Agenti.pulisciTracce()` rimuove tutte le
   tracce esistenti.
4. **Dato** un agente o una cella, **Quando** il programma memorizza e rilegge dati personalizzati
   con `.imposta("energia", 10)` e `.leggi("energia", 0)`, **Allora** ciascun agente e ciascuna
   cella mantiene in modo indipendente le proprie proprietà durante tutta la simulazione.

---

### Storia Utente 2 - Interazione con le celle, diffusione, vicinato e riproduzione/eliminazione (Priorità: P1)

Uno studente modella un fenomeno scientifico realistico (come il foraggiamento delle formiche con
feromoni, un ecosistema predatore-preda o la diffusione del calore/segregazione): gli agenti leggono
e modificano la cella sotto di sé o davanti a sé, percepiscono gli altri agenti vicini entro un
raggio, si orientano verso un bersaglio, si riproducono (`riproduci`) o muoiono (`elimina`), mentre
l'ambiente diffonde (`Agenti.diffondi`) ed evapora (`Agenti.evapora`) grandezze numeriche sulle
celle.

**Perché questa priorità**: L'interazione locale agente-ambiente e agente-agente (vicinato,
diffusione, nascita e morte) è ciò che permette i comportamenti emergenti tipici di NetLogo e
costituisce il prerequisito diretto per gli esempi di fisica, biologia e *Cosmicomiche* della
Tappa 5.

**Verifica indipendente**: Si può verificare eseguendo simulazioni `.calvino` con diffusione di
proprietà sulle celle, rilevamento di `a.vicini(raggio, specie?)`, `a.riproduci(...)` e
`a.elimina()` in condizioni controllate con `Agenti.semeCasuale(...)`, verificando la conservazione
matematica della diffusione, i conteggi delle popolazioni e la correttezza dei vicinati.

**Scenari di accettazione**:

1. **Dato** un mondo con una proprietà numerica `"feromone"` impostata su una cella centrale (es.
   `100`), **Quando** il programma chiama `Agenti.diffondi("feromone", 0.5)`, **Allora** il 50% del
   valore viene distribuito equamente tra le celle adiacenti preservando la somma totale nel mondo
   toroidale; **Quando** chiama `Agenti.evapora("feromone", 0.1)`, **Allora** il valore di ogni cella
   si riduce del 10%.
2. **Dato** due gruppi di agenti nel mondo (es. `"preda"` e `"predatore"`), **Quando** un predatore
   chiama `a.vicini(2, "preda")`, **Allora** ottiene la lista degli agenti vivi di specie `"preda"`
   entro distanza `2` (escludendo sé stesso e rispettando la distanza toroidale quando il mondo è
   toroidale), può orientarsi verso il vicino con `a.orientaVerso(bersaglio)` ed eliminarlo con
   `bersaglio.elimina()`.
3. **Dato** un'iterazione `Agenti.chiedi(Agenti.tutti(), (a) => { ... })`, **Quando** un agente viene
   eliminato da un altro agente durante lo stesso turno o genera un discendente con `a.riproduci()`,
   **Allora** gli agenti già eliminati non eseguono più il turno, `bersaglio.vivo()` restituisce
   `falso`, e i nuovi agenti nati ereditano posizione, direzione, colore e specie del genitore senza
   corrompere l'iterazione in corso.

---

### Storia Utente 3 - Eseguire simulazioni a passi in tempo reale nella console web e in modo deterministico da CLI e test (Priorità: P1)

Uno studente registra la regola di evoluzione della simulazione con `Agenti.adOgniPasso(() => { ... })`
e osserva la simulazione evolvere in tempo reale nel pannello della console web, potendo mettere in
pausa, riprendere, avanzare di un **Passo singolo** alla volta, salvare un'immagine PNG o chiudere
il mondo. Lo stesso programma, impostando un seme con `Agenti.semeCasuale(42)` ed eseguendo
`Agenti.eseguiPassi(50)`, produce risultati 100% riproducibili e identici sia nella console web sia
da riga di comando (`calvino simulazione.calvino`) sia nei test automatici.

**Perché questa priorità**: Unisce l'osservazione visiva interattiva nel browser alla riproducibilità
scientifica e alla piena verificabilità automatica richiesta dai Principi III e V della Costituzione.

**Verifica indipendente**: Si può verificare eseguendo lo stesso programma `.calvino` con
`Agenti.semeCasuale(42)` e `Agenti.eseguiPassi(30)` sia nel nucleo isolato sia in CLI sia nella
console web, accertando identità bit-a-bit di posizioni finali, conteggi e stampe, e verificando i
controlli interattivi (`Avvia`/`Pausa`, `Passo singolo`, `Salva immagine`, `Chiudi mondo`) nella
console web.

**Scenari di accettazione**:

1. **Dato** un programma che imposta `Agenti.semeCasuale(123)`, crea agenti e richiama
   `Agenti.eseguiPassi(25)` stampando posizione media e numero di agenti vivi, **Quando** viene
   eseguito più volte nel nucleo, nella CLI e nella console web, **Allora** produce esattamente gli
   stessi valori numerici e le stesse stampe ad ogni esecuzione.
2. **Dato** una simulazione registrata con `Agenti.adOgniPasso(...)` nella console web, **Quando**
   viene eseguita, **Allora** il pannello mondo mostra in tempo reale la griglia, gli agenti e
   l'intestazione con passo corrente e numero di agenti (`Mondo 30 × 30 · Passo N · Agenti: K`), e
   l'utente può cliccare `Pausa` / `Avvia`, avanzare di 1 passo esatto con `Passo singolo`, salvare
   l'immagine o chiudere il mondo.
3. **Dato** una simulazione eseguita da riga di comando (`calvino simulazione.calvino`), **Quando**
   il programma usa `Agenti.creaMondo(...)`, **Allora** esegue tutte le istruzioni e gli eventuali
   `Agenti.eseguiPassi(...)` stampando i risultati con `stampa(...)` senza errori tecnici e mostra
   una nota chiara in italiano che invita ad aprire la console web per la visualizzazione grafica.

---

### Storia Utente 4 - Ricevere errori didattici in italiano e protezioni di sicurezza (Priorità: P1)

Un principiante commette un errore usando `Agenti`: chiama `Agenti.crea` prima di `Agenti.creaMondo`,
passa dimensioni di mondo nulle o eccessive, prova a muovere un agente già eliminato con `elimina()`,
usa un colore inesistente (es. `"verdde"`), una forma sconosciuta, un tasso di diffusione fuori da
`0..1`, oppure introduce un errore o un ciclo infinito dentro `Agenti.adOgniPasso`. Calvino mostra
una diagnostica chiara in italiano (categoria, origine, riga, colonna, `Cosa è successo:`,
`Suggerimento:`) e arresta in modo pulito la simulazione senza bloccare il browser.

**Perché questa priorità**: Aderisce ai Principi I e IV: errori trasparenti e arresto immediato su
errore in un passo evitano confusione e blocchi della pagina.

**Verifica indipendente**: Si può verificare eseguendo la suite di programmi `.calvino` ad agenti
intenzionalmente errati (in nucleo, CLI e console web) e controllando categoria, riga, colonna,
spiegazione, suggerimento, assenza di inglese tecnico e arresto pulito al primo errore nel ciclo.

**Scenari di accettazione**:

1. **Dato** un programma che chiama `Agenti.crea(10)` prima di `Agenti.creaMondo(...)`, **Quando**
   viene eseguito, **Allora** segnala un errore in italiano con riga e colonna suggerendo di creare
   prima il mondo con `Agenti.creaMondo(30, 30)`.
2. **Dato** un programma che tenta di muovere un agente già eliminato (`a.elimina(); a.avanza(1)`),
   **Quando** viene eseguito, **Allora** segnala chiaramente in italiano che l'agente è già stato
   eliminato e suggerisce di verificare con `a.vivo()` prima di usarlo.
3. **Dato** una simulazione attiva che genera un errore o un ciclo infinito dentro `adOgniPasso`,
   **Quando** l'errore accade, **Allora** la simulazione si arresta subito e mostra una sola
   diagnostica in italiano nella console mantenendo la sessione pienamente reattiva.

---

### Storia Utente 5 - Convivenza pulita con Tappe 1–3 e integrità del sito legacy (Priorità: P2)

Un utente continua a usare senza alcuna regressione il linguaggio base (Tappa 1), la console web con
`/salva`, `/carica`, `/esegui`, `/azzera`, `/esci` (Tappa 2) e la libreria `Grafica.*` (Tappa 3);
i programmi ad agenti possono essere salvati e ricaricati con `/salva` e `/carica`, il pannello
simulazione rimane nascosto per programmi non ad agenti, e tutti i file del sito legacy e
`calvino.zip` restano completamente intatti fino alla Tappa 7.

**Perché questa priorità**: Tutela la coerenza complessiva del progetto e il Principio VII.

**Verifica indipendente**: Si può verificare eseguendo l'intera suite di test delle Tappe 1–3
insieme ai nuovi test della Tappa 4, testando il ciclo `/salva` → `/azzera` → `/carica` → `/esegui`
su una simulazione ad agenti e verificando l'assenza di modifiche ai file del sito legacy.

**Scenari di accettazione**:

1. **Dato** una simulazione ad agenti costruita nella console web, **Quando** l'utente usa `/salva`,
   poi `/azzera` (che ferma la simulazione e chiude il pannello), poi `/carica` e `/esegui`,
   **Allora** il mondo viene ricreato e la simulazione riparte pulitamente.
2. **Dato** il repository al termine della Tappa 4, **Quando** si esegue la suite completa di test e
   si controlla lo stato del sito legacy (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`,
   `img/`, `fonts/`, `font-awesome/`, `mail/`, `calvino.pdf`, `calvino.zip`), **Allora** tutti i test
   delle Tappe 1–4 passano senza regressioni e nessun file legacy è modificato o rimosso.

---

### Casi Limite

- **Comando `Agenti.*` prima di `Agenti.creaMondo`**: produce una diagnostica didattica in italiano
  con riga, colonna e suggerimento di chiamare prima `Agenti.creaMondo(larghezza, altezza)`.
- **Dimensioni del mondo non valide o eccessive**: larghezza o altezza non intere, `<= 0` o superiori
  al limite di sicurezza didattico (`100×100` celle) producono un errore chiaro in italiano.
- **Limite massimo di agenti vivi**: per evitare rallentamenti o blocchi accidentali dovuti a
  riproduzione esponenziale senza freni, il mondo impone un limite di sicurezza predefinito di `2000`
  agenti vivi contemporanei; superato il limite, `crea` o `riproduci` emettono una diagnostica chiara
  in italiano suggerendo di limitare la riproduzione o eliminare agenti.
- **Mondo non toroidale (`toroidale: falso`)**:
  - un agente che avanza oltre il bordo viene arrestato esattamente dentro il confine del mondo
    (senza uscire fuori dalla griglia);
  - `Agenti.cella(x, y)` con coordinate fuori da `[0, larghezza - 1] × [0, altezza - 1]` produce una
    diagnostica chiara in italiano indicando l'intervallo valido;
  - `Agenti.diffondi` distribuisce la quota di diffusione solo verso le celle vicine esistenti
    (mantenendo comunque la somma totale della grandezza).
- **Operazione su agente già eliminato**: qualsiasi azione di movimento, stile o riproduzione su un
  agente con `a.vivo() == falso` emette una diagnostica chiara in italiano invece di fallire
  silenziosamente.
- **Proprietà inesistente letta con `.leggi(chiave)`**: se non viene fornito un valore predefinito,
  restituisce `nullo`; se viene fornito `.leggi(chiave, predefinito)`, restituisce `predefinito`
  senza generare errori (facilitando l'inizializzazione di contatori o feromoni).
- **`Agenti.scegliCasuale([])` su lista vuota**: produce una diagnostica didattica in italiano
  spiegando che non si può scegliere un elemento da una lista vuota e suggerendo di verificare prima
  `.lunghezza > 0`.
- **Tasso di diffusione/evaporazione o `passiAlSecondo` fuori intervallo**: valori di `diffondi` /
  `evapora` fuori da `0..1`, `passiAlSecondo` fuori da `1..60` o `eseguiPassi(n)` con `n < 0` o non
  intero producono errori chiari in italiano.
- **Sostituzione tra mondo `Agenti` e tela `Grafica`**: se in una sessione web è aperta una tela
  `Grafica` e l'utente crea un mondo `Agenti` (o viceversa), l'animazione precedente viene fermata in
  modo ordinato evitando conflitti tra cicli attivi contemporanei.
- **Errore o ciclo infinito dentro `adOgniPasso`**: arresto immediato della simulazione al primo
  errore con un solo pannello diagnostico in italiano, lasciando la console utilizzabile.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

#### A. Convenzione lessicale e modello del mondo ad agenti

- **FR-001**: Tutti i comandi, funzioni, metodi, nomi di colore, forme, controlli del pannello di
  simulazione e messaggi di errore della libreria ad agenti DEVONO essere interamente in italiano
  chiaro e adatto ai principianti, senza termini inglesi esposti all'utente finale (Principio I).
- **FR-002**: Tutte le operazioni globali e di insieme della libreria ad agenti DEVONO essere
  esposte attraverso l'oggetto globale `Agenti`, in piena coerenza con `Matematica` (Tappa 1) e
  `Grafica` (Tappa 3), mentre ogni singolo agente e ogni singola cella espone i propri metodi in
  italiano senza introdurre classi, ereditarietà, `this` o `new` (Principio II).

#### B. Mondo, celle (patches) e ambiente

- **FR-003**: `Agenti` DEVE fornire la creazione e gestione del mondo a griglia:
  - `Agenti.creaMondo(larghezza, altezza, opzioni?)` con `larghezza` e `altezza` interi in `1..100`
    e opzioni opzionali `{ toroidale?: booleano, dimensioneCella?: numero, sfondo?: testo }`
    (`toroidale` predefinito `vero`, `dimensioneCella` in `4..40`, `sfondo` qualsiasi colore valido
    con predefinito `"nero"`);
  - `Agenti.larghezzaMondo()`, `Agenti.altezzaMondo()`, `Agenti.passo()` (contatore passi `>= 0`);
  - `Agenti.pulisciTracce()` per cancellare le tracce delle penne mantenendo celle e agenti;
  - `Agenti.azzeraMondo()` per riportare il passo a `0`, rimuovere tutti gli agenti, pulire le tracce
    e ripristinare le celle allo sfondo predefinito mantenendo le dimensioni del mondo.
- **FR-004**: `Agenti` DEVE fornire accesso e dinamiche sulle celle (*patches*):
  - `Agenti.celle()` (lista di tutte le celle del mondo) e `Agenti.cella(x, y)` (cella alle
    coordinate intere `(x, y)`);
  - `Agenti.diffondi(chiave, tasso)` con `0 <= tasso <= 1` (diffusione conservativa tra celle
    vicine);
  - `Agenti.evapora(chiave, fattore)` con `0 <= fattore <= 1` (decadimento moltiplicativo
    `valore * (1 - fattore)` sulle celle che possiedono la proprietà numerica);
  - metodi su ciascuna `Cella`: `.x`, `.y`, `.colore()`, `.impostaColore(...)` (stessi formati
    colore di `Grafica`), `.leggi(chiave, predefinito?)`, `.imposta(chiave, valore)`,
    `.vicini(includiDiagonali?)` (8 vicini di default, 4 se `falso`), `.agentiQui(specie?)`.

#### C. Agenti mobili (turtles), specie, interazione e `Agenti.chiedi`

- **FR-005**: `Agenti` DEVE fornire creazione, selezione e comando collettivo sugli agenti:
  - `Agenti.crea(quantita, specieOInizializza?, inizializza?)` che crea `quantita` agenti (`>= 0`,
    rispettando il limite di `2000` agenti vivi nel mondo), assegnando la specie indicata (predefinita
    `"agente"`), posizione iniziale casuale nel mondo, direzione iniziale casuale in `[0, 360)`,
    eseguendo l'eventuale funzione di inizializzazione `(a) => { ... }` su ciascun nuovo agente e
    restituendo la lista degli agenti creati;
  - `Agenti.tutti()`, `Agenti.specie(nome)` e `Agenti.conta(specie?)`;
  - `Agenti.chiedi(insieme, azione)` che esegue `azione(elemento)` su tutti gli elementi di una
    lista di agenti o di celle in **ordine casuale** (stile `ask` di NetLogo), saltando
    automaticamente gli agenti eliminati prima del proprio turno.
- **FR-006**: Ogni `Agente` DEVE fornire operazioni in italiano chiare e coerenti:
  - lettura stato: `.id`, `.specie`, `.x()`, `.y()`, `.direzione()`, `.colore()`, `.dimensione()`,
    `.forma()`, `.vivo()`, `.leggi(chiave, predefinito?)`;
  - movimento e orientamento: `.avanza(distanza)`, `.indietro(distanza)`, `.giraDestra(gradi)`,
    `.giraSinistra(gradi)`, `.impostaDirezione(gradi)` (convenzione bussola/NetLogo o gradi coerenti
    con `0` verso destra o nord — vedi Assunzioni: `0°` = Est/destra, senso orario in coerenza con
    `Grafica`), `.orientaVerso(bersaglio)` (verso un altro agente o cella), `.vaiA(x, y)`;
  - aspetto e penna: `.impostaColore(...)` (stessi formati colore della Tappa 3),
    `.impostaDimensione(fattore)` (`> 0`), `.impostaForma(forma)` (`"freccia"`, `"cerchio"`,
    `"quadrato"`, `"triangolo"`), `.pennaGiu()`, `.pennaSu()`;
  - percezione e ciclo vitale: `.cellaSotto()`, `.cellaDavanti(distanza?)`,
    `.vicini(raggio, specie?)`, `.distanzaDa(bersaglio)`, `.riproduci(inizializza?)`, `.elimina()`,
    `.imposta(chiave, valore)`.

#### D. Ciclo a passi, determinismo e casualità controllata

- **FR-007**: `Agenti` DEVE fornire il controllo del ciclo a passi e utility casuali riproducibili:
  - `Agenti.adOgniPasso(fn)` per registrare la funzione eseguita ad ogni passo della simulazione;
  - `Agenti.eseguiPasso()` e `Agenti.eseguiPassi(n)` per avanzare in modo sincrono e deterministico
    di `1` o `n` passi (`n` intero `>= 0`);
  - `Agenti.passiAlSecondo(pps)` (`1..60`, predefinito `15`), `Agenti.ferma()`, `Agenti.riprendi()`;
  - `Agenti.semeCasuale(seme)` per rendere 100% deterministica l'intera simulazione (posizioni
    iniziali, ordine di `Agenti.chiedi`, `casualeTra`, `interoCasuale`, `scegliCasuale`);
  - `Agenti.casualeTra(minimo, massimo)`, `Agenti.interoCasuale(minimo, massimo)` e
    `Agenti.scegliCasuale(lista)`.

#### E. Unico nucleo, visualizzazione web, comportamento CLI e conformità costituzionale

- **FR-008**: L'intera logica della simulazione ad agenti (stato del mondo, celle, agenti,
  diffusione, vicinati, generatore pseudo-casuale, controllo tipi, validazione argomenti e
  diagnostiche) DEVE risiedere nel nucleo unico dell'interprete senza dipendenze dal browser o dal
  sistema operativo (Principio III), comunicando con la visualizzazione tramite un'interfaccia
  astratta così da funzionare identicamente in console web, CLI e test automatici.
- **FR-009**: Nella console web, quando un programma crea un mondo con `Agenti.creaMondo(...)`, DEVE
  comparire automaticamente un pannello di simulazione interattivo in italiano (nascosto per i
  programmi che non usano `Agenti`) dotato di:
  - resa visiva in tempo reale di celle colorate, tracce delle penne e agenti orientati con forma,
    colore e dimensione;
  - barra di stato con dimensioni, numero di passo corrente e numero di agenti vivi
    (`Mondo <L> × <A> · Passo <P> · Agenti: <N>`);
  - controlli in italiano: `Avvia` / `Pausa`, `Passo singolo`, `Salva immagine` (PNG) e `Chiudi mondo`;
  - arresto e pulizia automatici su `/azzera`, `/esci` e prima di un nuovo `/esegui`.
- **FR-010**: Nella riga di comando (`calvino <file.calvino>` e console CLI), i programmi ad agenti
  DEVONO essere verificati ed eseguiti con gli stessi controlli e diagnostiche della console web
  (inclusi `Agenti.eseguiPassi(n)` e `stampa(...)`), mostrando un messaggio informativo chiaro in
  italiano che indica di aprire la console web per osservare graficamente la simulazione.
- **FR-011**: Ogni errore statico o a tempo di esecuzione della libreria `Agenti` (chiamata prima di
  `creaMondo`, dimensioni o parametri fuori intervallo, limite agenti superato, operazione su agente
  eliminato, cella fuori confini in mondo non toroidale, forma o colore sconosciuto con suggerimento,
  lista vuota in `scegliCasuale`, errore o ciclo infinito in `adOgniPasso`) DEVE produrre una
  diagnostica strutturata in italiano con riga, colonna, spiegazione e suggerimento (Principio I).
- **FR-012**: Tutte le funzionalità della libreria `Agenti` (mondo, celle, diffusione/evaporazione,
  movimento, penna, proprietà, vicinato, riproduzione/eliminazione, `chiedi`, determinismo con seme,
  pannello web e tutti i casi di errore) DEVONO essere coperte da test automatici che includano
  programmi `.calvino` di simulazione di esempio e casi di errore verificati (Principio V).
- **FR-013**: L'intera implementazione della Tappa 4 NON DEVE modificare né rimuovere alcun file del
  sito pubblico legacy (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`,
  `font-awesome/`, `mail/`, `calvino.pdf`) né `calvino.zip` (Principio VII), e NON DEVE violare il
  Principio VI sul diritto d'autore di Italo Calvino.

---

### Tabella Completa della Libreria `Agenti` (Italiano ↔ NetLogo)

#### 1. Comandi e funzioni su `Agenti`

| Funzione Calvino | Equivalente NetLogo | Ruolo |
|---|---|---|
| `Agenti.creaMondo(l, a, opzioni?)` | World settings (`max-pxcor`, `max-pycor`, wrapping) | Crea il mondo a griglia `l × a` (`toroidale`, `dimensioneCella`, `sfondo`) |
| `Agenti.larghezzaMondo()` / `Agenti.altezzaMondo()` | `world-width` / `world-height` | Dimensioni del mondo in celle |
| `Agenti.passo()` | `ticks` | Restituisce il numero di passi eseguiti |
| `Agenti.pulisciTracce()` | `clear-drawing` | Cancella le tracce disegnate dalle penne |
| `Agenti.azzeraMondo()` | `clear-all` | Azzera agenti, celle, tracce e contatore passi |
| `Agenti.crea(n, specie?, init?)` | `create-turtles` / `create-<breed>` | Crea `n` agenti (opzionalmente di una specie e con funzione di avvio) |
| `Agenti.tutti()` / `Agenti.specie(nome)` | `turtles` / `<breed>` | Restituisce la lista degli agenti vivi (tutti o per specie) |
| `Agenti.conta(specie?)` | `count turtles` / `count <breed>` | Conta gli agenti vivi (tutti o per specie) |
| `Agenti.chiedi(insieme, fn)` | `ask <agentset> [ ... ]` | Esegue `fn` su ogni agente o cella in ordine casuale |
| `Agenti.celle()` / `Agenti.cella(x, y)` | `patches` / `patch x y` | Restituisce tutte le celle o la cella in `(x, y)` |
| `Agenti.diffondi(chiave, tasso)` | `diffuse <var> <rate>` | Diffonde una proprietà numerica delle celle ai vicini |
| `Agenti.evapora(chiave, fattore)` | `ask patches [ set v v * (1 - f) ]` | Riduce proporzionalmente una proprietà numerica su tutte le celle |
| `Agenti.adOgniPasso(fn)` | `to go ... end` | Registra la regola di evoluzione eseguita ad ogni passo |
| `Agenti.eseguiPasso()` / `Agenti.eseguiPassi(n)` | `tick` / `repeat n [ go ]` | Esegue `1` o `n` passi sincroni |
| `Agenti.passiAlSecondo(pps)` | Speed slider | Imposta la velocità di animazione (`1..60`) |
| `Agenti.ferma()` / `Agenti.riprendi()` | Stop / Go button | Mette in pausa o riprende il ciclo automatico |
| `Agenti.semeCasuale(seme)` | `random-seed` | Rende la simulazione 100% riproducibile |
| `Agenti.casualeTra(min, max)` | `min + random-float (max - min)` | Numero decimale casuale in `[min, max)` |
| `Agenti.interoCasuale(min, max)` | `min + random (max - min + 1)` | Numero intero casuale in `[min, max]` |
| `Agenti.scegliCasuale(lista)` | `one-of` | Estrae un elemento casuale da una lista non vuota |

#### 2. Operazioni su ciascun `Agente` (`a`) e ciascuna `Cella` (`c`)

| Operazione | Equivalente NetLogo | Ruolo |
|---|---|---|
| `a.id`, `a.specie`, `a.vivo()` | `who`, `breed`, `is-turtle?` | Identità, specie e stato vitale dell'agente |
| `a.x()`, `a.y()`, `a.direzione()` | `xcor`, `ycor`, `heading` | Posizione continua e direzione in gradi |
| `a.avanza(d)` / `a.indietro(d)` | `forward d` / `back d` | Muove l'agente lungo la direzione corrente |
| `a.giraDestra(g)` / `a.giraSinistra(g)` | `right g` / `left g` | Ruota la direzione dell'agente in gradi |
| `a.impostaDirezione(g)` / `a.orientaVerso(b)` | `set heading g` / `face b` | Imposta direzione o orienta verso un agente/cella |
| `a.vaiA(x, y)` | `setxy x y` | Sposta l'agente alle coordinate `(x, y)` |
| `a.colore()` / `a.impostaColore(...)` | `color` / `set color` | Legge o imposta il colore (colori italiani, RGB, hex) |
| `a.dimensione()` / `a.impostaDimensione(f)` | `size` / `set size` | Legge o imposta la scala visiva dell'agente |
| `a.forma()` / `a.impostaForma(f)` | `shape` / `set shape` | Forma (`"freccia"`, `"cerchio"`, `"quadrato"`, `"triangolo"`) |
| `a.pennaGiu()` / `a.pennaSu()` | `pen-down` / `pen-up` | Attiva o disattiva la traccia durante il movimento |
| `a.cellaSotto()` / `a.cellaDavanti(d?)` | `patch-here` / `patch-ahead d` | Cella sotto l'agente o a distanza `d` davanti (predefinito `1`) |
| `a.vicini(raggio, specie?)` | `other turtles in-radius r` | Lista degli altri agenti vivi entro `raggio` |
| `a.distanzaDa(bersaglio)` | `distance b` | Distanza (toroidale se mondo toroidale) verso agente o cella |
| `a.riproduci(init?)` / `a.elimina()` | `hatch` / `die` | Clona l'agente o lo rimuove dalla simulazione |
| `a.leggi(k, predef?)` / `a.imposta(k, v)` | `<turtle-var>` | Legge o imposta proprietà personalizzate dell'agente |
| `c.x`, `c.y`, `c.colore()`, `c.impostaColore(...)` | `pxcor`, `pycor`, `pcolor` | Coordinate e colore della cella |
| `c.leggi(k, predef?)` / `c.imposta(k, v)` | `<patch-var>` | Legge o imposta proprietà personalizzate della cella |
| `c.vicini(includiDiagonali?)` | `neighbors` / `neighbors4` | Lista delle 8 celle adiacenti (o 4 se `falso`) |
| `c.agentiQui(specie?)` | `turtles-here` | Lista degli agenti vivi sulla cella |

---

### Entità Principali

- **Mondo ad Agenti**: griglia discreta `larghezza × altezza` con topologia (toroidale o bordi
  chiusi), collezione di celle, collezione di agenti vivi, elenco di segmenti traccia delle penne,
  contatore dei passi, generatore pseudo-casuale isolato e stato del ciclo di simulazione.
- **Cella (*Patch*)**: unità discreta del mondo identificata da `(x, y)`, dotata di colore proprio e
  mappa di proprietà personalizzate modificabili da agenti o dinamiche ambientali (`diffondi`,
  `evapora`).
- **Agente (*Turtle*)**: entità mobile identificata da `id` univoco e `specie`, con coordinate
  continue `(x, y)`, direzione in gradi, aspetto (`colore`, `dimensione`, `forma`), stato penna,
  stato vitale (`vivo`) e mappa di proprietà personalizzate.
- **Traccia Penna**: segmento grafico tracciato sul mondo tra posizione precedente e nuova di un
  agente con `pennaGiu()` attiva (gestendo senza righe trasversali l'attraversamento di un bordo
  toroidale).

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Un principiante può scrivere e osservare in tempo reale nella console web una
  simulazione ad agenti (es. passeggiata casuale con scia, diffusione su celle o predatore-preda)
  usando al 100% parole italiane, senza conoscere alcun comando inglese di NetLogo.
- **SC-002**: Il 100% delle operazioni di `Agenti`, `Agente` e `Cella` elencate nella tabella della
  Tappa 4 è coperto da test automatici che includono programmi `.calvino` di simulazione completi
  (es. passeggiata con penna, diffusione/evaporazione feromoni, ecosistema predatore-preda).
- **SC-003**: Il 100% delle simulazioni con `Agenti.semeCasuale(...)` ed `Agenti.eseguiPassi(n)`
  produce risultati numericamente identici (0 divergenze) tra esecuzioni ripetute nel nucleo, nella
  CLI e nella console web.
- **SC-004**: Il 100% delle categorie di errore della libreria ad agenti (uso prima di `creaMondo`,
  dimensioni/parametri non validi, limite agenti superato, agente eliminato, cella fuori bordi,
  colore/forma sconosciuta con suggerimento, `scegliCasuale` su lista vuota, errore o ciclo infinito
  in `adOgniPasso`) è verificato da test automatici su riga, colonna, spiegazione, suggerimento e
  assenza di gergo inglese.
- **SC-005**: Una simulazione didattica tipica (mondo `30×30`, `100` agenti con movimento e
  diffusione) gira fluidamente nella console web (almeno 15 passi al secondo) e supporta pausa,
  ripresa e `Passo singolo` immediati; un errore o ciclo infinito in `adOgniPasso` arresta la
  simulazione in meno di 1 secondo con una sola diagnostica chiara.
- **SC-006**: Il 100% dei test delle Tappe 1, 2 e 3 continua a passare senza regressioni, i file del
  sito legacy e `calvino.zip` restano intatti (zero modifiche o rimozioni) e la verifica del
  Principio VI registra zero violazioni.

## Assunzioni e Confini di Ambito

- **Ambito escluso dalla Tappa 4**: simulazioni 3D, grafo esplicito di collegamenti/archi (`links` di
  NetLogo, valutabili in estensioni future se necessari), grafici a linee/istogrammi automatici
  integrati (gli studenti possono comunque stampare metriche o disegnarle), raccolta completa degli
  esempi tematici e *Cosmicomiche* (Tappa 5), plugin VS Code (Tappa 6) e nuovo sito (Tappa 7).
- **Convenzione angoli e coordinate**: per massima coerenza con `Grafica` della Tappa 3, l'origine
  `(0, 0)` è nell'angolo in alto a sinistra, X cresce verso destra, Y cresce verso il basso, gli
  angoli sono espressi in **gradi** con `0°` verso destra (Est), `90°` verso il basso (Sud) e
  `giraDestra(g)` incrementa l'angolo in senso orario (`giraSinistra(g)` in senso antiorario).
- **Posizione e direzione iniziale di `Agenti.crea`**: gli agenti creati con `Agenti.crea(...)`
  nascono in posizioni casuali distribuite nel mondo con direzione casuale in `[0, 360)` (riproducibili
  via `Agenti.semeCasuale`), così che anche una simulazione di 3 righe mostri subito movimento
  distribuito; chi vuole far partire gli agenti dal centro può usare `a.vaiA(...)` nella funzione di
  inizializzazione.
- **Attraversamento bordo toroidale con penna attiva**: quando un agente con `pennaGiu()` attraversa
  un bordo toroidale riapparendo dal lato opposto, la traccia non disegna una lunga linea spuria che
  taglia l'intero mondo.
- **Riutilizzo del motore di resa della Tappa 3**: nella console web la visualizzazione del mondo ad
  agenti condivide lo stile del pannello grafico e il motore di resa già integrato nella Tappa 3,
  evitando duplicazioni.

## Verifica di Conformità Costituzionale

Verifica esplicita della presente specifica rispetto alla [Costituzione](../../.specify/memory/constitution.md) (v1.0.0):

| Principio | Esito | Evidenza nella Specifica |
|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | CONFORME | Tutti i comandi `Agenti.*`, i metodi su `Agente` e `Cella`, le forme, i controlli del pannello e le diagnostiche sono 100% in italiano (`FR-001`, `FR-003`–`FR-007`, `FR-011`, `SC-001`, `SC-004`) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | CONFORME | Nessuna classe, ereditarietà, `this` o `new`; `Agenti`, `Agente` e `Cella` usano funzioni di prima classe e oggetti semplici coerenti con il linguaggio (`FR-002`) |
| **III. Unico Nucleo dell'Interprete** | CONFORME | Intero motore di simulazione, controllo tipi, validazioni e generatore casuale riproducibile risiedono nel nucleo unico condiviso tra console web, CLI e test (`FR-008`, `FR-010`, `SC-003`) |
| **IV. Didattica Prima delle Prestazioni** | CONFORME | `Agenti.chiedi` in ordine casuale senza bias, `semeCasuale` per riproducibilità, `Passo singolo` per osservazione didattica, limite di `2000` agenti e arresto pulito su errore (`FR-005`, `FR-007`, `FR-009`, `FR-011`) |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | CONFORME | Suite automatica su simulazioni `.calvino` di esempio (passeggiata, diffusione, predatore-preda) e su tutte le categorie di errore (`FR-012`, `SC-002`, `SC-004`) |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | CONFORME | Zero brani, citazioni, parafrasi o immagini legate a Italo Calvino (`FR-013`, `SC-006`) |
| **VII. Sostituzione Groovy e Continuità del Sito** | CONFORME | Conservazione integrale del sito legacy e di `calvino.zip` fino alla Tappa 7 (`FR-013`, Storia Utente 5, `SC-006`) |
| **VIII. Artefatti Spec Kit in Italiano** | CONFORME | Intera specifica, tabelle, scenari, casi limite e checklist redatti in italiano |
