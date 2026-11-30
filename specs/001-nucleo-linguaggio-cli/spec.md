# Specifica della Funzionalità: Nucleo del Linguaggio Calvino e Interprete da Riga di Comando

**Directory Specifica**: `specs/001-nucleo-linguaggio-cli`
**Creata**: 2026-11-29
**Stato**: Bozza
**Riferimento Visione**: Tappa 1 di [docs/visione.md](../../docs/visione.md)
**Input**: Descrizione utente: "Tappa 1 di docs/visione.md: il nucleo del linguaggio Calvino e l'interprete da riga di comando. Un principiante deve poter: scrivere un file .calvino con costanti e variabili, numeri, testi, booleani, liste, oggetti semplici, condizioni, cicli e funzioni (anche anonime e passate come valori), e stampare risultati; eseguirlo con `calvino programma.calvino`; aprire con `calvino` una console interattiva dall'aspetto simile ad agy o claude-cli: prompt, colori, comandi che iniziano con `/` (`/aiuto`, `/carica`, `/esegui`, `/esci`); ricevere errori in italiano con riga, colonna, spiegazione e suggerimento. Proponi la tabella completa delle parole chiave italiane. Dove ha senso, riprendi quelle della versione precedente (manuale calvino.pdf nella cartella). Fuori da questa tappa: grafica, agenti, console web, plugin VS Code, sito. Vincolo: il nucleo dovrà funzionare anche nel browser senza modifiche, perché la tappa 2 è la console web."

## Chiarimenti

### Sessione 2026-11-29

- D: Quando nella console interattiva l'utente esegue `/esegui` su un file `.calvino` (magari una seconda volta dopo averlo modificato nell'editor), come deve comportarsi la console rispetto al disco e allo stato della sessione? → R: `/esegui` rilegge sempre il file dal disco, azzera lo stato precedente della sessione ed esegue il file lasciandone le definizioni pronte nella console per i comandi successivi (in caso di errore mantiene lo stato precedente).
- D: Quando un utente dichiara una variabile senza annotazione di tipo esplicita (ad esempio `variabile x = 10`), può poi assegnarle un valore di tipo diverso come `x = "ciao"`? → R: No: il tipo viene inferito dal valore iniziale (`variabile x = 10` è di tipo `numero`), quindi `x = "ciao"` genera un errore di tipo; per accettare più tipi si annota esplicitamente (es. `variabile x: numero | testo = 10`).
- D: Quali operatori logici deve usare Calvino per AND, OR e NOT nelle espressioni booleane? → R: Solo le parole italiane `e`, `o`, `non` (che diventano parole chiave riservate); se l'utente scrive `&&`, `||` o `!` riceve un errore didattico che suggerisce `e`, `o`, `non`.
- D: Scrivere `"Punteggio: " + 10` (sommare un `testo` e un `numero` con `+`) deve funzionare convertendo il numero in testo oppure generare un errore di tipo? → R: Errore di tipo con suggerimento didattico: `+` somma solo `numero + numero` oppure concatena solo `testo + testo`; per mescolare tipi si usano `` `Punteggio: ${n}` ``, `inTesto(n)` oppure `stampa("Punteggio:", n)`.
- D: I metodi su liste `.inverti()` e `.ordina(confronto?)` devono restituire una nuova lista lasciando invariata quella originale, oppure modificare la lista originale sul posto? → R: Restituiscono sempre una nuova lista senza modificare l'originale (coerente con `.mappa()`, `.filtra()`, `.fetta()`).

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Scrivere ed eseguire un file `.calvino` da riga di comando (Priorità: P1)

Un principiante crea sul proprio computer un file `saluto.calvino` contenente costanti, variabili,
operazioni su numeri, testi, booleani, liste, oggetti semplici, istruzioni condizionali, cicli,
funzioni (nominate, anonime e passate come argomenti) e chiamate a `stampa(...)`. Avvia poi il
programma dal terminale con il comando `calvino saluto.calvino` e vede stampati i risultati attesi
in italiano.

**Perché questa priorità**: È il cuore della Tappa 1: senza un nucleo linguistico completo e
l'esecuzione di programmi `.calvino`, non esistono né il linguaggio né le tappe successive.

**Verifica indipendente**: Si può verificare in modo completamente autonomo eseguendo una batteria
di file `.calvino` che coprono ogni costrutto del linguaggio (inclusi programmi con ricorsione,
chiusure e funzioni di ordine superiore) tramite `calvino <file>` e controllando l'output esatto e
il codice di uscita.

**Scenari di accettazione**:

1. **Dato** un file `calcolo.calvino` valido che dichiara costanti e variabili (`numero`, `testo`,
   `booleano`, `Lista`, oggetti semplici), esegue condizioni `se`/`altrimenti`, cicli `mentre` e
   `per`, e stampa i risultati con `stampa(...)`, **Quando** l'utente esegue
   `calvino calcolo.calvino`, **Allora** il programma viene eseguito fino al termine, stampa ogni
   riga attesa in italiano (es. `vero`, `falso`, `nullo`) e termina con codice di uscita `0`.
2. **Dato** un file `funzioni.calvino` che definisce funzioni nominate, funzioni anonime
   (`(x) => ...` e `funzione (x) { ... }`), chiusure che catturano variabili esterne e funzioni
   passate come argomenti (ad esempio a `.mappa(...)`, `.filtra(...)`, `.riduci(...)` o a funzioni
   definite dall'utente), **Quando** l'utente esegue `calvino funzioni.calvino`, **Allora** tutte
   le funzioni vengono valutate correttamente secondo lo scoping lessicale e i risultati attesi
   vengono stampati.
3. **Dato** un file `.calvino` con annotazioni di tipo opzionali corrette (es.
   `costante eta: numero = 18`) e uno senza annotazioni esplicite (inferenza), **Quando** l'utente
   li esegue con `calvino <file>`, **Allora** entrambi funzionano correttamente senza richiedere
   annotazioni obbligatorie al principiante.

---

### Storia Utente 2 - Ricevere errori in italiano chiari e azionabili (Priorità: P1)

Un principiante commette un errore in un programma `.calvino` o nella console interattiva: dimentica
una parentesi, tenta di riassegnare una `costante`, usa una variabile non dichiarata, somma tipi
incompatibili, divide per zero, supera un indice di lista, oppure prova a scrivere un costrutto
escluso come `class`/`classe`, `this` o `new`. L'interprete segnala l'errore in un italiano semplice
mostrando posizione esatta (riga e colonna), estratto della riga di codice, spiegazione chiara e
suggerimento concreto su come correggerlo.

**Perché questa priorità**: La diagnostica didattica in italiano è un principio costituzionale
fondamentale (Principio I e Principio IV) ed è parte inseparabile del nucleo dell'interprete.

**Verifica indipendente**: Si può verificare eseguendo programmi `.calvino` intenzionalmente errati
per ciascuna categoria di errore (lessicale, sintattico, di tipo, a tempo di esecuzione, costrutti
esclusi) e verificando che ogni errore riporti riga, colonna, spiegazione in italiano semplice,
suggerimento azionabile e codice di uscita diverso da `0`.

**Scenari di accettazione**:

1. **Dato** un file `.calvino` con un errore di sintassi (es. parentesi mancante o istruzione
   incompleta alla riga 4, colonna 12), **Quando** l'utente esegue `calvino programma.calvino`,
   **Allora** l'interprete non esegue il programma, stampa un messaggio in italiano con `riga 4,
   colonna 12`, mostra la riga sorgente con l'indicatore della colonna, spiega cosa manca e
   suggerisce come correggere, terminando con codice di uscita diverso da `0`.
2. **Dato** un file `.calvino` con un errore semantico o di tipo (es. riassegnazione di una
   `costante`, variabile non definita o passaggio di un `testo` a un parametro dichiarato `numero`),
   **Quando** l'utente lo esegue, **Allora** l'interprete segnala riga e colonna esatte, spiega il
   problema in italiano senza gergo inglese e propone un suggerimento concreto (es. usare
   `variabile` invece di `costante`, o suggerire il nome più simile in caso di refuso).
3. **Dato** un file `.calvino` che contiene parole riservate escluse come `class`, `classe`,
   `this`, `new` o `nuovo`, **Quando** l'utente lo esegue, **Allora** l'interprete emette un errore
   didattico dedicato che spiega che Calvino non usa classi o `this`/`new` e suggerisce di usare
   funzioni e oggetti semplici.
4. **Dato** un file `.calvino` con un errore a tempo di esecuzione (es. divisione per zero o
   accesso a un indice fuori dai limiti di una lista), **Quando** l'utente lo esegue, **Allora**
   l'interprete interrompe l'esecuzione in modo controllato, mostra riga, colonna, causa e
   suggerimento in italiano senza esporre tracce tecniche interne o eccezioni in inglese.

---

### Storia Utente 3 - Usare la console interattiva con `calvino` (Priorità: P2)

Un principiante apre il terminale e digita `calvino` senza argomenti. Si apre una console
interattiva pulita e moderna nello stile di `agy` o `claude-cli`, con intestazione in italiano,
prompt riconoscibile, colori leggibili e supporto ai comandi con barra iniziale (`/aiuto`,
`/carica`, `/esegui`, `/esci`, oltre a `/pulisci` e `/azzera`). L'utente può valutare espressioni al
volo, dichiarare variabili e funzioni su una o più righe, caricare ed eseguire file `.calvino` e
uscire in modo ordinato.

**Perché questa priorità**: La programmazione conversazionale è una caratteristica identitaria di
Calvino (sia nella visione sia nel manuale storico) e definisce l'esperienza che verrà replicata
nella console web della Tappa 2.

**Verifica indipendente**: Si può verificare avviando `calvino` in una sessione interattiva
automatizzata, inviando espressioni singole, blocchi multiriga, dichiarazioni persistenti, comandi
`/aiuto`, `/carica`, `/esegui`, `/esci` ed errori intenzionali, e verificando l'output, la
persistenza dello stato tra comandi e la chiusura pulita.

**Scenari di accettazione**:

1. **Dato** che l'utente avvia `calvino` senza argomenti, **Quando** la console è pronta, **Allora**
   mostra un'intestazione essenziale in italiano (nome, versione, indicazione di `/aiuto` e `/esci`)
   e un prompt visivamente distinto.
2. **Dato** una sessione interattiva attiva, **Quando** l'utente digita un'espressione (es.
   `2 + 2`), **Allora** la console stampa immediatamente `4`; **Quando** l'utente digita
   `costante x = 10` seguito da `stampa(x * 2)`, **Allora** la sessione ricorda `x`, stampa `20` e
   non aggiunge un fuorviante `nullo` dopo `stampa(...)`.
3. **Dato** una sessione interattiva attiva, **Quando** l'utente inserisce un blocco su più righe
   (es. una funzione o un ciclo con `{` aperta), **Allora** la console riconosce che l'istruzione è
   incompleta, mostra un prompt di continuazione e valuta il blocco solo quando tutte le parentesi
   sono chiuse.
4. **Dato** una sessione interattiva attiva, **Quando** l'utente digita `/aiuto`, **Allora** la
   console elenca tutti i comandi `/` con descrizioni brevi in italiano; **Quando** digita
   `/carica esempio.calvino`, **Allora** carica il file e ne rende disponibili il contenuto/stato
   indicando l'esito; **Quando** digita `/esegui` (o `/esegui esempio.calvino`), **Allora** esegue
   il programma caricato (o il file indicato) mostrando l'output nella console; **Quando** digita
   `/esci`, **Allora** chiude la sessione con un saluto breve e codice di uscita `0`.
5. **Dato** una sessione interattiva attiva, **Quando** un'espressione genera un errore, **Allora**
   la console mostra il blocco di errore formattato in italiano, preserva intatte tutte le variabili
   e funzioni già definite in precedenza e torna pronta al prompt.

---

### Storia Utente 4 - Portabilità del nucleo per la futura console web (Priorità: P2)

Un manutentore del progetto integra il nucleo dell'interprete in un ambiente privo di terminale e
di accesso diretto al disco (come il browser nella Tappa 2 o l'estensione VS Code nella Tappa 6)
senza dover modificare alcun file del nucleo.

**Perché questa priorità**: È un vincolo esplicito della Tappa 1 e del Principio III della
Costituzione ("Unico Nucleo dell'Interprete"): progettare il confine fin dall'inizio evita
riscritture nella Tappa 2.

**Verifica indipendente**: Si può verificare istanziando il nucleo dell'interprete in un ambiente di
test isolato privo di accesso al filesystem e al terminale, eseguendo programmi completi e sessioni
interattive, catturando output e diagnostiche strutturate e accertando l'assenza totale di
dipendenze da sistema operativo o terminale.

**Scenari di accettazione**:

1. **Dato** il modulo nucleo dell'interprete isolato dalla CLI, **Quando** viene invocato per
   eseguire un sorgente Calvino o mantenere una sessione interattiva ricevendo testo in ingresso e
   fornendo output e diagnostiche tramite interfacce astratte, **Allora** produce esattamente gli
   stessi risultati e gli stessi messaggi di errore della CLI, senza accedere al filesystem, ai
   flussi standard del terminale o a codici colore del terminale.
2. **Dato** la stessa suite di programmi di esempio ed errori, **Quando** viene eseguita tramite il
   nucleo isolato e tramite la CLI, **Allora** i valori prodotti, le righe stampate e le diagnostiche
   (riga, colonna, spiegazione, suggerimento) coincidono integralmente.

---

### Casi Limite

- **File inesistente o illeggibile**: eseguendo `calvino non_esiste.calvino` o
  `/carica non_esiste.calvino`, il sistema mostra un errore chiaro in italiano che indica il
  percorso non trovato e suggerisce di controllare nome e cartella, senza eccezioni tecniche grezze.
- **File vuoto o contenente solo commenti**: viene eseguito correttamente senza output e termina
  con codice di uscita `0`.
- **File con estensione diversa da `.calvino`**: se il file esiste e contiene codice valido, viene
  comunque eseguito senza bloccare l'utente; la documentazione e gli esempi usano convenzionalmente
  l'estensione `.calvino`.
- **Stringa non chiusa o commento multiriga non chiuso**: errore lessicale con riga e colonna del
  punto di apertura e suggerimento esplicito di chiudere virgolette o `*/`.
- **Caratteri accentati italiani**: identificatori con lettere accentate (es. `età`, `città`,
  `piùGrande`, come già mostrato in `calvino.pdf` p. 41 con `età`) e testi Unicode/UTF-8 sono
  pienamente supportati.
- **Ricorsione infinita o cicli infiniti**: superata la soglia predefinita di profondità di
  ricorsione (`500` chiamate) o il limite predefinito di passi di esecuzione (`1.000.000` passi,
  entrambi configurabili dall'ambiente ospite), l'esecuzione si arresta in modo pulito con una
  diagnostica didattica in italiano invece di bloccarsi o andare in crash.
- **Divisione per zero e risultati non numerici (`NaN`/`Infinity`)**: `10 / 0` e `10 % 0` producono
  un errore a tempo di esecuzione chiaro in italiano con riga, colonna e suggerimento, evitando
  valori silenziosi come `Infinity` o `NaN` che confondono i principianti.
- **Indice fuori intervallo su lista o testo**: accedere a `lista[10]` su una lista di 3 elementi o
  con indice negativo/non intero produce un errore chiaro in italiano che indica l'indice richiesto
  e l'intervallo valido (`da 0 a N-1`), evitando `undefined` silenziosi.
- **Comando `/` sconosciuto o argomento mancante**: `/esegui` senza file precedentemente caricato e
  senza percorso spiega in italiano che non c'è nessun file caricato e suggerisce
  `/carica <file>` o `/esegui <file>`; un comando sconosciuto come `/esci2` suggerisce il comando
  corretto più vicino o `/aiuto`.
- **Terminale senza colori o output ridiretto**: quando la CLI rileva che l'output non è un
  terminale interattivo o è richiesta la disattivazione dei colori, emette testo pulito privo di
  sequenze di escape colore.
- **Interruzione in console (`Ctrl+C` / `Ctrl+D`)**: `Ctrl+C` su una riga o blocco multiriga annulla
  l'input corrente senza chiudere brutalmente la sessione; `Ctrl+D` chiude la console in modo
  ordinato come `/esci`.
- **Argomenti CLI non validi**: `calvino --aiuto` / `calvino -h` mostra l'aiuto in italiano;
  `calvino --versione` / `calvino -v` mostra la versione; opzioni sconosciute producono un errore
  in italiano con suggerimento di usare `calvino --aiuto`.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

#### A. Nucleo del linguaggio e semantica

- **FR-001**: Il nucleo DEVE analizzare ed eseguire programmi Calvino contenenti:
  - dichiarazioni di costanti (`costante`) e variabili (`variabile`), con inizializzazione
    obbligatoria per le costanti; una `variabile` dichiarata senza valore iniziale è ammessa solo
    con annotazione di tipo esplicita (es. `variabile totale: numero`) e qualsiasi lettura prima
    della prima assegnazione DEVE produrre una diagnostica chiara in italiano;
  - tipi di dato primitivi e composti: `numero` (interi e decimali), `testo` (virgolette doppie `"..."`,
    singole `'...'` e stringhe interpolate `` `...${espressione}...` ``), `booleano` (`vero`,
    `falso`), `nullo`, liste (`[a, b, c]`) e oggetti semplici (`{ chiave: valore }`);
  - operatori aritmetici (`+`, `-`, `*`, `/`, `%`, `**`), di confronto (`==`, `!=`, `<`, `<=`, `>`,
    `>=`), logici in italiano (`e`, `o`, `non`, con valutazione a cortocircuito per `e` e `o`), di
    assegnazione (`=`, `+=`, `-=`, `*=`, `/=`) e operatore condizionale ternario (`condizione ?
    seVero : seFalso`);
  - commenti su singola riga (`// ...`) e multiriga (`/* ... */`);
  - istruzioni di controllo del flusso: `se` / `altrimenti se` / `altrimenti`, `scegli` / `caso` /
    `predefinito` (con semantica analoga a TypeScript: passaggio al caso successivo se `interrompi`
    è omesso), `mentre`, `per` (forma classica con inizializzazione/condizione/aggiornamento,
    forma `per (costante x di collezione)` e forma `per (costante k in oggetto)`), `interrompi`,
    `continua`;
  - funzioni nominate (`funzione nome(...) { ... }`), funzioni anonime (`funzione (...) { ... }` e
    funzioni freccia `(a, b) => ...` / `(a, b) => { ... }`), `ritorna`, ricorsione, scoping
    lessicale con chiusure (closure) e funzioni di prima classe (assegnabili a variabili, passabili
    come argomenti e restituibili da altre funzioni);
  - gestione strutturata degli errori con `prova` / `cattura` / `infine` / `lancia`: `cattura (e)`
    intercetta sia i valori lanciati con `lancia` sia gli errori a tempo di esecuzione (esposti
    come oggetto `{ messaggio, codice, riga, colonna }`), assegnando al parametro `e` il tipo
    `qualsiasi`.
- **FR-002**: Il nucleo DEVE supportare annotazioni di tipo opzionali in stile TypeScript con parole
  italiane (`numero`, `testo`, `booleano`, `vuoto`, `nullo`, `qualsiasi`, `Lista<T>`, `T[]`, tipi
  oggetto `{ campo: T }`, tipi funzione `(a: T) => R`, unioni `A | B` e alias con `tipo Nome = ...`).
  Quando le annotazioni sono omesse, il nucleo DEVE inferire il tipo dal valore iniziale e
  mantenerlo vincolante per le riassegnazioni successive (es. `variabile x = 10` inferisce `numero`,
  quindi `x = "ciao"` produce un errore di tipo; per ammettere più tipi occorre un'annotazione
  esplicita come `numero | testo` o `qualsiasi`; dichiarare `variabile x` senza né annotazione né
  valore iniziale produce un errore di tipo/sintassi didattico).
- **FR-003**: Il nucleo DEVE verificare la coerenza dei tipi e delle dichiarazioni (es. utilizzo di
  identificatori non dichiarati, riassegnazione di `costante`, incompatibilità di tipo nelle
  annotazioni, nelle chiamate di funzione o negli operatori come `numero + booleano`) prima di
  avviare l'esecuzione del programma, segnalando errori chiari in italiano.
- **FR-004**: Il nucleo DEVE escludere la programmazione orientata agli oggetti basata su classi
  (`class`/`classe`, `extends`/`estende`, `implements`/`implementa`, `this`/`questo`,
  `new`/`nuovo`, `super`). Se presenti nel codice sorgente, il nucleo DEVE emettere un errore
  didattico specifico in italiano che ne spiega l'esclusione e indica l'alternativa con funzioni e
  oggetti semplici.
- **FR-005**: Il nucleo DEVE trattare `==` e `!=` come confronto stretto di valore e tipo (senza
  conversioni implicite tra `numero`, `testo` e `booleano`), e NON DEVE eseguire coercizioni
  implicite tra tipi incompatibili: l'operatore `+` accetta esclusivamente `numero + numero` oppure
  `testo + testo`, mentre `testo + numero` (es. `"Punteggio: " + 10`) e `"5" - 2` DEVONO produrre
  un errore di tipo con suggerimento esplicito di usare l'interpolazione `` `Punteggio: ${n}` ``,
  `inTesto(n)` oppure `stampa("Punteggio:", n)`.
- **FR-006**: Il nucleo DEVE supportare identificatori con caratteri alfabetici italiani accentati
  (es. `età`, `città`, `velocità`) oltre a lettere ASCII, cifre non iniziali e `_`.

#### B. Libreria standard essenziale della Tappa 1 (in italiano)

- **FR-007**: Il nucleo DEVE fornire la funzione integrata `stampa(...valori)` per emettere testo
  formattato in italiano (`vero`, `falso`, `nullo`, liste e oggetti leggibili) verso il canale di
  output astratto dell'ambiente ospite.
- **FR-008**: Il nucleo DEVE fornire funzioni di conversione e utilità di base interamente in
  italiano: `inTesto(valore)`, `inNumero(valore)` (converte numeri, testi numerici validi e booleani
  `1`/`0`, generando `Errore di esecuzione` per testi non numerici o tipi non convertibili),
  `inBooleano(valore)` (accetta `booleano`, `numero` con `0` → `falso` e diverso da `0` → `vero`,
  `testo` `"vero"`/`"falso"` e `nullo` → `falso`, generando `Errore di esecuzione` su altri testi o
  tipi), `chiavi(oggetto)`, `valori(oggetto)` e `intervallo(inizio, fine, passo?)` (estremo `fine`
  **incluso** in continuità con `a..b` del manuale storico, `passo` predefinito `1` se
  `inizio <= fine` o `-1` se `inizio > fine`, con `Errore di esecuzione` se `passo == 0` o se il
  segno di `passo` è incoerente con la direzione), oltre all'operatore `tipoDi valore` che
  restituisce il nome italiano del tipo (`"numero"`, `"testo"`, `"booleano"`, `"nullo"`, `"lista"`,
  `"oggetto"`, `"funzione"`).
- **FR-009**: Il nucleo DEVE fornire operazioni in italiano sui valori di tipo `testo`:
  `.lunghezza`, `.maiuscolo()`, `.minuscolo()`, `.sottotesto(inizio, fine?)`,
  `.posizioneDi(cercato)`, `.sostituisci(vecchio, nuovo)` (sostituisce **tutte** le occorrenze di
  `vecchio`, in continuità con `.replaceAll`), `.inverti()`, `.dividi(separatore)`,
  `.contiene(sottotesto)`, `.pulisci()` e accesso per indice `testo[i]` (base 0).
- **FR-010**: Il nucleo DEVE fornire operazioni in italiano sui valori di tipo lista:
  `.lunghezza`, `.aggiungi(elemento)`, `.rimuoviUltimo()`, `.mappa(fn)`, `.filtra(fn)`,
  `.riduci(fn, iniziale)`, `.perOgni(fn)`, `.trova(fn)`, `.contiene(elemento)`, `.inverti()`,
  `.ordina(confronto?)`, `.unisci(separatore?)`, `.fetta(inizio, fine?)` e accesso/modifica per
  indice `lista[i]` (base 0). I metodi `.inverti()` e `.ordina(confronto?)` DEVONO restituire una
  nuova lista lasciando invariata la lista originale (in coerenza con `.mappa()`, `.filtra()` e
  `.fetta()`); le modifiche sul posto sono riservate a `.aggiungi()`, `.rimuoviUltimo()` e
  `lista[i] = ...`. Senza `confronto`, `.ordina()` ordina i `numero` in ordine numerico crescente e
  i `testo` in ordine alfabetico (generando `Errore di esecuzione` su tipi misti o non ordinabili);
  con `confronto(a, b)`, usa una funzione che restituisce un `numero` (`< 0`, `0`, `> 0`).
- **FR-011**: Il nucleo DEVE fornire un oggetto `Matematica` con costanti e funzioni matematiche
  essenziali in italiano (`PI`, `E`, `radice`, `potenza`, `assoluto`, `arrotonda`, `pavimento`,
  `soffitto`, `minimo`, `massimo`, `seno`, `coseno`, `tangente`, `logaritmo`, `casuale`,
  `divisioneIntera`) per consentire fin dalla Tappa 1 esercizi di matematica come nel manuale
  storico.

#### C. Diagnostica e messaggi di errore

- **FR-012**: Ogni errore prodotto dal nucleo (lessicale, sintattico, di tipo, semantico o a tempo
  di esecuzione) DEVE essere rappresentato come diagnostica strutturata contenente: categoria di
  errore in italiano, numero di riga (base 1), numero di colonna (base 1), estensione del token o
  espressione coinvolta, estratto della riga di codice sorgente, spiegazione chiara in italiano per
  principianti e suggerimento concreto di correzione.
- **FR-013**: Nessun messaggio di errore esposto all'utente finale DEVE contenere gergo inglese non
  tradotto né tracce tecniche interne dell'ambiente di esecuzione sottostante.
- **FR-014**: In caso di identificatore non trovato o comando `/` sconosciuto, il sistema DEVE
  proporre il nome simile più vicino quando esiste una corrispondenza plausibile (es. refuso di
  1–2 caratteri).

#### D. Esecuzione da riga di comando e console interattiva

- **FR-015**: L'eseguibile `calvino` DEVE supportare le seguenti modalità di invocazione:
  - `calvino <file.calvino>`: legge, verifica ed esegue il file indicato; termina con codice `0` in
    caso di successo e codice diverso da `0` in caso di errore;
  - `calvino` (senza argomenti): avvia la console interattiva;
  - `calvino --aiuto` / `-h` e `calvino --versione` / `-v`: mostrano rispettivamente la guida
    rapida e la versione in italiano.
- **FR-016**: La console interattiva avviata con `calvino` DEVE offrire un'esperienza visiva moderna
  nello stile di `agy` o `claude-cli`:
  - intestazione iniziale sobria in italiano con versione e suggerimenti essenziali (`/aiuto`,
    `/esci`);
  - prompt distinto (e prompt di continuazione per input multiriga);
  - uso coerente e leggibile dei colori per distinguere prompt, output di `stampa(...)`, risultato
    di un'espressione, messaggi di sistema e pannelli di errore (con degradazione pulita senza
    colori quando il terminale non li supporta o è disattivato il colore);
  - cronologia navigabile dei comandi inseriti nella sessione (frecce su/giù).
- **FR-017**: La console interattiva DEVE supportare i comandi con prefisso `/`:
  - `/aiuto`: mostra l'elenco completo dei comandi `/` e una sintesi d'uso in italiano;
  - `/carica <percorso>`: legge dal disco il file `.calvino` indicato, ne verifica lessico,
    sintassi e tipi in isolamento (senza interferire con le definizioni già presenti nella sessione)
    e, se valido, lo imposta come file corrente della sessione mostrando un messaggio di conferma
    con percorso e numero di righe; in caso di errore di lettura o di analisi mostra le diagnostiche
    formattate senza alterare lo stato della sessione né l'eventuale file attivo precedente;
  - `/esegui [percorso]`: rilegge sempre dal disco il file `.calvino` indicato (aggiornando il file
    attivo) oppure, se omesso, rilegge dal disco il file attivo caricato con `/carica`; azzera lo
    stato precedente della sessione ed esegue il file lasciando nella console tutte le definizioni
    di primo livello pronte per i comandi successivi; in caso di errore (lettura, sintassi, tipi o
    esecuzione) mostra la diagnostica formattata e mantiene intatto lo stato precedente della
    sessione;
  - `/esci`: termina la console in modo ordinato;
  - `/pulisci`: pulisce la schermata mantenendo lo stato della sessione;
  - `/azzera`: ripristina uno stato di sessione pulito eliminando variabili, funzioni e file
    caricato in precedenza.
- **FR-018**: Nella console interattiva, la valutazione di un'espressione con valore DEVE mostrare
  il risultato formattato, mentre le istruzioni che non restituiscono un valore (come dichiarazioni
  o chiamate a `stampa(...)`) NON DEVONO stampare `nullo` come risultato aggiuntivo.

#### E. Separazione e portabilità del nucleo e vincoli di transizione

- **FR-019**: Il nucleo dell'interprete DEVE essere isolato dalla CLI e privo di qualsiasi
  dipendenza da filesystem, terminale, processi o codici di colorazione del terminale, esponendo
  interfacce astratte per l'esecuzione di programmi e sessioni interattive affinché possa girare
  senza modifiche anche nel browser nella Tappa 2.
- **FR-020**: L'intera implementazione della Tappa 1 NON DEVE modificare né rimuovere alcun file del
  sito attuale né `calvino.zip` (Principio VII), e NON DEVE includere alcun brano, citazione,
  parafrasi ravvicinata o immagine legata alle opere di Italo Calvino (Principio VI).
- **FR-021**: Ogni funzionalità del linguaggio, ogni operazione di libreria della Tappa 1 e ogni
  categoria di messaggio di errore DEVE essere accompagnata da test automatici con programmi
  `.calvino` di esempio e output atteso verificato (Principio V).

---

### Specifica Lessicale: Tabella Completa delle Parole Chiave, Tipi e Costrutti

> **Nota sulla continuità con `calvino.pdf` (2015)**: La prima versione di Calvino era costruita
> direttamente sopra Groovy e nel codice sorgente usava parole chiave e metodi inglesi (`println`,
> `true`, `false`, `null`, `each`, `size`, `substring`, `load`, `exit`), mentre il testo del
> manuale presentava i concetti in italiano (`variabile`, `lista`, `mappa`, `intervallo`,
> `se-allora-altrimenti`, `funzione`, `chiusura`, `valore nullo`, operatori `+ - * / % ** == != < >
> <= >= && || !`, commenti `//`, identificatori accentati come `età`). La tabella seguente riprende
> i termini italiani già introdotti nel manuale storico e traduce integralmente in italiano tutte le
> parole chiave della parte procedurale e funzionale di TypeScript.

#### 1. Parole chiave riservate del linguaggio

| Parola chiave Calvino | Equivalente TypeScript | Significato | Continuità con `calvino.pdf` |
|---|---|---|---|
| `costante` | `const` | Dichiara un legame immutabile | Nuova (da TypeScript) |
| `variabile` | `let` | Dichiara una variabile riassegnabile | Riprende il termine "variabile" (cap. 2.2) |
| `funzione` | `function` | Dichiara una funzione nominata o anonima | Riprende il termine "funzione" (cap. 7) |
| `ritorna` | `return` | Restituisce un valore da una funzione | Nuova (da TypeScript) |
| `se` | `if` | Esegue un blocco se la condizione è vera | Riprende "se-allora-altrimenti" (cap. 5.1) |
| `altrimenti` | `else` | Ramo alternativo di una condizione `se` | Riprende "se-allora-altrimenti" (cap. 5.1) |
| `mentre` | `while` | Ripete un blocco finché la condizione è vera | Nuova (da TypeScript) |
| `per` | `for` | Ciclo con contatore o su elementi/chiavi | Nuova (sostituisce `.each` di v1) |
| `di` | `of` | Itera sugli elementi di una lista o testo | Nuova (da TypeScript) |
| `in` | `in` | Itera sulle chiavi di un oggetto semplice | Nuova (da TypeScript) |
| `interrompi` | `break` | Esce dal ciclo o da `scegli` | Nuova (da TypeScript) |
| `continua` | `continue` | Passa all'iterazione successiva del ciclo | Nuova (da TypeScript) |
| `scegli` | `switch` | Selezione multipla su un'espressione | Nuova (da TypeScript) |
| `caso` | `case` | Ramo di confronto in `scegli` | Nuova (da TypeScript) |
| `predefinito` | `default` | Ramo di riserva in `scegli` | Nuova (da TypeScript) |
| `vero` | `true` | Valore booleano vero | Traduce `true` (cap. 2.4) |
| `falso` | `false` | Valore booleano falso | Traduce `false` (cap. 2.4) |
| `e` | `&&` | Operatore logico AND (con cortocircuito) | Sostituisce `&&` (cap. 2.4) in italiano |
| `o` | `\|\|` | Operatore logico OR (con cortocircuito) | Sostituisce `\|\|` (cap. 2.4) in italiano |
| `non` | `!` | Operatore logico NOT (negazione) | Sostituisce `!` (cap. 2.4) in italiano |
| `nullo` | `null` | Assenza esplicita di valore | Traduce `null` ("valore nullo", cap. 2.5) |
| `tipo` | `type` | Dichiara un alias di tipo | Nuova (da TypeScript) |
| `tipoDi` | `typeof` | Restituisce il tipo di un valore come testo | Nuova (da TypeScript) |
| `prova` | `try` | Avvia un blocco con gestione errori | Nuova (da TypeScript) |
| `cattura` | `catch` | Gestisce l'errore lanciato in `prova` | Nuova (da TypeScript) |
| `infine` | `finally` | Blocco eseguito sempre al termine di `prova` | Nuova (da TypeScript) |
| `lancia` | `throw` | Lancia un errore esplicito | Nuova (da TypeScript) |

#### 2. Nomi di tipo predefiniti

| Tipo Calvino | Equivalente TypeScript | Significato |
|---|---|---|
| `numero` | `number` | Numeri interi e decimali |
| `testo` | `string` | Sequenze di caratteri |
| `booleano` | `boolean` | Valori `vero` o `falso` |
| `vuoto` | `void` | Nessun valore restituito da una funzione |
| `nullo` | `null` | Tipo del valore `nullo` |
| `qualsiasi` | `any` | Tipo generico non vincolato |
| `Lista<T>` / `T[]` | `Array<T>` / `T[]` | Lista ordinata di elementi di tipo `T` |
| `{ campo: T }` | `{ field: T }` | Tipo strutturale di oggetto semplice |
| `(p: T) => R` | `(p: T) => R` | Tipo funzione |
| `A \| B` | `A \| B` | Unione di due o più tipi |

#### 3. Parole riservate escluse intenzionalmente (con errore didattico dedicato)

| Parola intercettata | Motivo dell'esclusione | Alternativa suggerita nell'errore |
|---|---|---|
| `class`, `classe` | Esclusa dal Principio II (niente OOP a classi) | Usare oggetti semplici `{ ... }` e funzioni |
| `extends`, `estende`, `implements`, `implementa`, `super` | Escluse dal Principio II (niente ereditarietà) | Comporre funzioni e tipi con `tipo` |
| `this`, `questo` | Escluse dal Principio II | Passare l'oggetto come parametro esplicito a una funzione |
| `new`, `nuovo` | Escluse dal Principio II | Creare direttamente oggetti `{ ... }` o usare una funzione costruttrice |

#### 4. Funzioni globali e comandi console (confronto con `calvino.pdf`)

| Calvino (nuova versione) | `calvino.pdf` (2015) | Ruolo |
|---|---|---|
| `stampa(...)` | `println(...)` | Stampa valori in uscita |
| `.lunghezza` | `.size()` | Lunghezza di testi e liste |
| `.sottotesto(a, b)` | `.substring(a, b)` | Porzione di un testo |
| `.maiuscolo()` / `.minuscolo()` | `.toUpperCase()` / `.toLowerCase()` | Conversione maiuscole/minuscole |
| `.posizioneDi(s)` | `.indexOf(s)` | Indice di una sottostringa |
| `.sostituisci(a, b)` | `.replaceAll(a, b)` | Sostituzione nel testo |
| `.inverti()` | `.reverse()` | Inversione di testo o lista |
| `.perOgni(fn)` | `.each{...}` | Iterazione funzionale su lista |
| `.ordina(fn?)` | `.sort()` | Ordinamento di lista |
| `chiavi(ogg)` / `valori(ogg)` | `.keySet()` / `.values()` | Chiavi e valori di un oggetto semplice |
| `intervallo(a, b, p?)` | `(a..b)` / `.step(p)` | Genera una lista di numeri nell'intervallo |
| `Matematica.divisioneIntera(a, b)` | `a.intdiv(b)` | Divisione intera |
| `/carica <file>` | `load <file>` | Carica un file nella console |
| `/esci` | `exit` | Esce dalla console |

---

### Entità Principali

- **Programma Calvino**: testo sorgente (proveniente da un file `.calvino` o dalla console) composto
  da dichiarazioni, istruzioni ed espressioni, associato a un nome di origine (percorso del file o
  `"console"`) per la segnalazione di riga e colonna.
- **Sessione Interattiva**: contesto di esecuzione persistente che mantiene costanti, variabili,
  tipi e funzioni definiti progressivamente dall'utente, oltre al riferimento all'eventuale file
  caricato con `/carica`, permettendo di valutare nuovi frammenti senza perdere lo stato precedente
  in caso di errore.
- **Valore di Calvino**: rappresentazione a tempo di esecuzione di un dato del linguaggio (`numero`,
  `testo`, `booleano`, `nullo`, lista, oggetto semplice o funzione/chiusura) con una propria
  formattazione leggibile in italiano.
- **Diagnostica**: struttura immutabile di errore prodotta dal nucleo, composta da categoria
  (`Errore lessicale`, `Errore di sintassi`, `Errore di tipo`, `Errore di esecuzione`), posizione
  (`riga`, `colonna`, lunghezza), riga sorgente interessata, spiegazione in italiano semplice e
  suggerimento operativo.
- **Risultato di Esecuzione**: esito restituito dal nucleo dopo aver elaborato un sorgente o un
  input di console, comprendente lo stato (successo o fallimento), l'eventuale valore risultante,
  le righe emesse da `stampa(...)` e l'elenco delle diagnostiche.

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Un principiante può creare ed eseguire il proprio primo file `.calvino` (con
  variabili, condizioni, cicli, liste, oggetti e funzioni) tramite `calvino programma.calvino`
  ottenendo l'output corretto al primo tentativo, senza dover conoscere alcuna parola chiave
  inglese.
- **SC-002**: Il 100% dei costrutti dichiarati nella tabella lessicale della Tappa 1 (dichiarazioni,
  tipi, operatori, controllo di flusso, funzioni, chiusure, operazioni su testi/liste/oggetti e
  `Matematica`) è coperto da programmi `.calvino` di test automatici con output atteso verificato.
- **SC-003**: Il 100% delle categorie di errore previste (lessicali, sintattici, di tipo, semantici,
  a tempo di esecuzione e costrutti OOP esclusi) è verificato da test automatici che controllano
  presenza e correttezza di: numero di riga, numero di colonna, spiegazione in italiano semplice,
  suggerimento di correzione e assenza di gergo inglese non tradotto.
- **SC-004**: Tutti i comandi della console interattiva (`/aiuto`, `/carica`, `/esegui`, `/esci`,
  `/pulisci`, `/azzera`), la valutazione di espressioni singole, l'inserimento multiriga e il
  recupero dopo errore funzionano in modo verificabile e lasciano intatto lo stato precedente in
  caso di input errato.
- **SC-005**: I programmi di test di dimensione didattica tipica (fino a 200 righe) vengono
  verificati ed eseguiti con percezione istantanea dall'utente (sotto 1 secondo dalla riga di
  comando e sotto 100 ms per singolo comando interattivo nella console).
- **SC-006**: Il 100% della suite di test del linguaggio e delle diagnostiche supera l'esecuzione
  direttamente sul nucleo isolato (privo di accesso a disco e terminale), dimostrando la pronta
  riutilizzabilità nella console web della Tappa 2 senza modifiche al nucleo.
- **SC-007**: Nessun file del sito pubblico attuale né `calvino.zip` subisce modifiche, e la
  verifica di conformità al Principio VI (diritto d'autore) registra zero violazioni.

## Assunzioni e Confini di Ambito

- **Ambito escluso dalla Tappa 1**: grafica (`p5.js`), agenti (stile NetLogo), console web (Tappa
  2), raccolta completa di esempi tematici e *Cosmicomiche* (Tappa 5), plugin VS Code (Tappa 6),
  sostituzione del sito web (Tappa 7), calcolo simbolico (`algebra` della versione Groovy 2015) e
  sistema di moduli/import multi-file (che verrà valutato solo se necessario in tappe future).
- **Operatori logici in italiano (`e`, `o`, `non`)**: Calvino usa esclusivamente le parole chiave
  riservate `e`, `o` e `non` per AND, OR e NOT, a vantaggio della leggibilità per i principianti.
  Se un utente scrive `&&`, `||` o `!` per abitudine da JavaScript/TypeScript, l'interprete emette
  un errore didattico che suggerisce `e`, `o` o `non`.
- **Uguaglianza stretta su `==` e `!=`**: per chiarezza didattica (Principio IV), `==` e `!=`
  confrontano valore e tipo senza coercizioni implicite. Se un utente scrive `===` o `!==` per
  abitudine da JavaScript/TypeScript, l'interprete emette un errore chiaro che suggerisce `==` o
  `!=`.
- **Assenza di `undefined`**: per semplicità didattica, Calvino usa `nullo` come unico valore di
  assenza esplicita e `vuoto` come tipo di ritorno delle funzioni che non restituiscono un valore.
  Accessi a proprietà inesistenti o indici fuori intervallo generano un errore esplicito invece di
  propagare `undefined`.
- **Confine di I/O per `/carica` e `/esegui`**: la semantica normativa è definita in `FR-017`; la
  lettura dal disco avviene esclusivamente nella CLI, che passa percorso e testo sorgente al nucleo
  puro (così che nella Tappa 2 la console web possa fornire il testo sorgente letto dal selettore
  file del browser).
- **Protezione da cicli/ricorsioni infinite**: il nucleo impone limiti predefiniti di sicurezza sia
  alla profondità di ricorsione (`500` chiamate) sia ai passi di esecuzione (`1.000.000` passi),
  entrambi configurabili dall'ambiente ospite, così che sia nella CLI sia nella futura console web
  (Tappa 2) un ciclo o una ricorsione infinita si arrestino in modo pulito con una diagnostica in
  italiano.

## Verifica di Conformità Costituzionale

Verifica esplicita della presente specifica rispetto alla [Costituzione](../../.specify/memory/constitution.md) (v1.0.0):

| Principio | Esito | Evidenza nella Specifica |
|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | CONFORME | Tabella lessicale 100% italiana (incl. `e`/`o`/`non`), libreria standard italiana (`FR-007`–`FR-011`), diagnostica strutturata `(riga, colonna, spiegazione, suggerimento)` senza inglese tecnico (`FR-012`–`FR-014`, `SC-003`) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | CONFORME | Costrutti procedurali/funzionali con tipi opzionali e inferenza vincolante (`FR-001`–`FR-003`); esclusione esplicita di `class`/`classe`, `this`/`questo`, `new`/`nuovo`, ereditarietà con errore didattico (`FR-004`) |
| **III. Unico Nucleo dell'Interprete** | CONFORME | Isolamento totale del nucleo da filesystem, terminale e colori per riutilizzo identico in CLI e futura console web (`FR-019`, `SC-006`, Storia Utente 4) |
| **IV. Didattica Prima delle Prestazioni** | CONFORME | Uguaglianza stretta `==`/`!=`, divieto coercizioni implicite (`testo + numero`), `.inverti()`/`.ordina()` non mutanti, assenza di `undefined` e `nullo` spurio in console (`FR-005`, `FR-010`, `FR-018`) |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | CONFORME | Copertura automatica al 100% di costrutti ed errori con programmi `.calvino` dedicati (`FR-021`, `SC-002`, `SC-003`) |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | CONFORME | Zero brani, citazioni, parafrasi ravvicinate o immagini legate alle opere di Italo Calvino (`FR-020`, `SC-007`) |
| **VII. Sostituzione Groovy e Continuità del Sito** | CONFORME | Nessun riuso di `Calvino.groovy`; conservazione integrale del sito legacy e di `calvino.zip` fino alla Tappa 7 (`FR-020`, `SC-007`) |
| **VIII. Artefatti Spec Kit in Italiano** | CONFORME | Intera specifica, chiarimenti, requisiti e tabelle redatti in italiano |
