# Specifica della Funzionalità: Console Web di Calvino

**Directory Specifica**: `specs/002-console-web`
**Creata**: 2026-12-05
**Stato**: Bozza
**Riferimento Visione**: Tappa 2 di [docs/visione.md](../../docs/visione.md)
**Input**: Descrizione utente: "scrivere la specifica della Tappa 2: stesso aspetto e modello conversazionale della CLI (intestazione, prompt calvino ❯, multiriga, pannello errori in italiano, stessi comandi /aiuto, /carica, /esegui, /pulisci, /azzera, /esci + salvataggio); riutilizzo diretto e senza modifiche di @calvino/nucleo (già pronto e verificato browser-safe); salvataggio di un programma .calvino sul disco locale e caricamento da disco; piena integrità del sito legacy fino alla Tappa 7."

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Programmare nella console web con lo stesso aspetto e modello conversazionale della CLI (Priorità: P1)

Un principiante apre la console web di Calvino nel proprio browser senza dover installare nulla sul
computer. Trova immediatamente lo stesso aspetto essenziale e moderno della console da riga di
comando della Tappa 1 (riquadro di intestazione in italiano con nome, versione e guida rapida, tema
scuro ad alto contrasto con tipografia a larghezza fissa, prompt `calvino ❯ `), scrive espressioni,
dichiarazioni di costanti, variabili e funzioni su una o più righe (con prompt di continuazione
`··· ` automatico quando l'istruzione è incompleta) e vede stampe e risultati formattati esattamente
come nella CLI, con cronologia navigabile tramite frecce Su e Giù.

**Perché questa priorità**: È il cuore della Tappa 2: portare l'intera esperienza conversazionale di
Calvino nel browser garantendo continuità visiva e comportamentale immediata rispetto alla riga di
comando.

**Verifica indipendente**: Si può verificare aprendo la console web in un browser, inserendo
espressioni singole, dichiarazioni persistenti, blocchi multiriga, chiamate a `stampa(...)` e
navigando la cronologia, e confrontando aspetto, flusso di interazione e risultati con la console
CLI della Tappa 1.

**Scenari di accettazione**:

1. **Dato** che l'utente apre la console web nel browser, **Quando** l'interfaccia è pronta,
   **Allora** mostra l'intestazione riquadrata in italiano (`Calvino <versione>  ·  Console
   interattiva` con l'indicazione di digitare codice Calvino o i comandi `/aiuto`, `/salva`,
   `/carica`, `/esci`), il prompt `calvino ❯ ` attivo e pronto a ricevere input da tastiera e nessun
   testo o etichetta in inglese.
2. **Dato** una sessione attiva nella console web, **Quando** l'utente digita `2 + 2` e preme Invio,
   **Allora** la console visualizza l'input inviato e il risultato `↳ 4`; **Quando** digita
   `costante x = 10` seguito da `stampa(x * 2)`, **Allora** la sessione conserva `x`, stampa `20` e
   non aggiunge alcun `nullo` residuo dopo la dichiarazione o dopo `stampa(...)`.
3. **Dato** una sessione attiva nella console web, **Quando** l'utente inserisce un blocco incompleto
   (es. `funzione raddoppia(n: numero): numero {` seguito da Invio), **Allora** la console riconosce
   che l'istruzione è incompleta, mostra il prompt di continuazione `··· ` e valuta il blocco solo
   quando tutte le parentesi e i delimitatori sono chiusi.
4. **Dato** un input in corso (su singola riga o multiriga), **Quando** l'utente preme `Shift+Invio`,
   **Allora** inserisce una nuova riga senza inviare ancora il codice; **Quando** preme `Ctrl+C` o
   `Esc`, **Allora** annulla l'input corrente con un messaggio di sistema in italiano senza perdere
   le variabili o le funzioni già definite nella sessione.
5. **Dato** che l'utente ha inviato più istruzioni o comandi nella sessione, **Quando** preme le
   frecce Su e Giù dal prompt, **Allora** richiama le voci precedenti e successive della cronologia
   per modificarle o rieseguirle.

---

### Storia Utente 2 - Ricevere pannelli di errore didattici in italiano identici alla CLI (Priorità: P1)

Un principiante commette un errore lessicale, sintattico, di tipo, semantico o a tempo di esecuzione
nella console web (oppure prova a usare costrutti esclusi come `class`/`classe`, `this` o `new`). La
console web visualizza il pannello di errore in italiano con la stessa struttura chiara della CLI:
intestazione con categoria, origine, riga e colonna; estratto numerato della riga sorgente con
indicatori `^^^` allineati; spiegazione (`Cosa è successo:`) e suggerimento concreto
(`Suggerimento:`), preservando intatto lo stato precedente della sessione.

**Perché questa priorità**: La diagnostica didattica in italiano (Principio I) e l'identità assoluta
di comportamento con la CLI grazie al nucleo condiviso (Principio III) costituiscono l'identità
fondamentale di Calvino.

**Verifica indipendente**: Si può verificare eseguendo nella console web gli stessi casi di errore
verificati nella Tappa 1 (lessicali, sintattici, di tipo, a tempo di esecuzione, costrutti esclusi,
cicli e ricorsioni infinite) e controllando che categoria, riga, colonna, estratto, spiegazione,
suggerimento e conservazione dello stato coincidano integralmente con la CLI.

**Scenari di accettazione**:

1. **Dato** una sessione attiva in cui è definita `costante saluto = "Ciao"`, **Quando** l'utente
   invia un'istruzione errata (es. riassegnazione di `saluto`, divisione per zero o errore di
   sintassi), **Allora** la console mostra il pannello di errore in italiano con categoria, origine,
   riga e colonna esatte, estratto della riga di codice con indicatori `^^^`, `Cosa è successo:` e
   `Suggerimento:`, e mantiene intatta `saluto` nei comandi successivi.
2. **Dato** qualsiasi programma Calvino valido o errato già verificato nella Tappa 1, **Quando**
   viene eseguito nella console web tramite il nucleo condiviso senza modifiche, **Allora** produce
   esattamente gli stessi risultati, le stesse stampe e le stesse diagnostiche della CLI, senza
   esporre mai eccezioni tecniche o messaggi in inglese del browser.

---

### Storia Utente 3 - Usare tutti i comandi `/` della CLI nella console web (Priorità: P1)

Un utente che passa dalla riga di comando alla console web (o viceversa) utilizza gli stessi comandi
con prefisso `/`: `/aiuto`, `/carica`, `/esegui`, `/pulisci`, `/azzera` e `/esci`, oltre al comando
di salvataggio `/salva`. Ogni comando risponde in italiano con semantica e messaggi coerenti con la
CLI, gestendo in modo naturale le specificità del browser per selezione file e chiusura sessione.

**Perché questa priorità**: Mantenere gli stessi comandi `/` tra CLI e console web azzera il costo di
passaggio tra i due ambienti per studenti e insegnanti.

**Verifica indipendente**: Si può verificare eseguendo in sequenza ogni comando `/` (inclusi comandi
non riconosciuti o invocati senza prerequisiti) in una sessione web e accertando risposta, stato
della trascrizione e stato della sessione.

**Scenari di accettazione**:

1. **Dato** una sessione attiva, **Quando** l'utente digita `/aiuto`, **Allora** la console mostra
   l'elenco completo dei comandi disponibili (`/aiuto`, `/carica`, `/esegui`, `/salva`, `/pulisci`,
   `/azzera`, `/esci`) con brevi descrizioni in italiano ed esempi rapidi di codice Calvino.
2. **Dato** una sessione con variabili definite e più righe nella trascrizione, **Quando** l'utente
   digita `/pulisci` (oppure preme `Ctrl+L`), **Allora** la trascrizione a schermo viene ripulita
   mantenendo intatti variabili, funzioni, file attivo e programma salvabile della sessione.
3. **Dato** una sessione con variabili, funzioni e un file attivo, **Quando** l'utente digita
   `/azzera`, **Allora** vengono eliminati variabili, funzioni, file attivo e programma salvabile
   della sessione, con conferma in italiano.
4. **Dato** una sessione attiva, **Quando** l'utente digita `/esci`, **Allora** la console saluta in
   italiano (`A presto!`), termina la sessione corrente disattivando il prompt e offre un'azione
   chiara in italiano per avviare una nuova sessione pulita.
5. **Dato** una sessione attiva, **Quando** l'utente digita un comando `/` sconosciuto (es.
   `/esci2` o `/aiutoo`), **Allora** la console segnala il comando non riconosciuto in italiano,
   propone il comando valido più simile quando plausibile e ricorda `/aiuto` per l'elenco completo.

---

### Storia Utente 4 - Salvare un programma `.calvino` sul disco locale e caricarlo da disco (Priorità: P1)

Uno studente costruisce un programma Calvino nella console web digitando costanti, variabili,
funzioni e istruzioni, poi esegue `/salva mio_programma.calvino` (o `/salva`) per salvare il
programma sul proprio computer. In una sessione successiva (o dopo `/azzera`), digita `/carica` (o
trascina il file sulla console), sceglie il file `.calvino` dal proprio disco, riceve la conferma di
verifica riuscita con nome e numero di righe, e digita `/esegui` per eseguirlo e continuare a
lavorare con le sue definizioni.

**Perché questa priorità**: Salvataggio su disco locale e caricamento da disco sono requisiti
espliciti della Tappa 2 e della Costituzione, indispensabili per conservare e condividere il lavoro
degli studenti.

**Verifica indipendente**: Si può verificare eseguendo il ciclo completo nella console web: scrivere
un programma valido (includendo anche un errore intermedio per verificarne l'esclusione), salvarlo
con `/salva`, azzerare la sessione con `/azzera`, caricare il file salvato con `/carica`, eseguirlo
con `/esegui`, e verificare inoltre che lo stesso file funzioni con `calvino <file.calvino>` da CLI.

**Scenari di accettazione**:

1. **Dato** una sessione in cui l'utente ha eseguito istruzioni Calvino valide (eventualmente
   inframmezzate da comandi `/` o da input che hanno prodotto errori), **Quando** l'utente digita
   `/salva saluto.calvino`, **Allora** la console salva sul disco locale un file di testo UTF-8
   chiamato `saluto.calvino` contenente esclusivamente il codice Calvino valido della sessione in
   ordine cronologico (senza comandi `/` né input errati) e mostra una conferma in italiano con nome
   file e numero di righe salvate.
2. **Dato** una sessione con codice Calvino valido, **Quando** l'utente digita `/salva` senza nome,
   **Allora** la console utilizza come nome file quello dell'eventuale file attivo oppure
   `programma.calvino`; **Quando** digita `/salva esercizio` senza estensione, **Allora** aggiunge
   automaticamente l'estensione `.calvino` (`esercizio.calvino`).
3. **Dato** un file `.calvino` valido sul disco locale, **Quando** l'utente digita `/carica` e
   seleziona il file dalla finestra del browser (oppure lo trascina sull'area della console),
   **Allora** la console verifica lessico, sintassi e tipi del file in isolamento (senza interferire
   con le definizioni già presenti nella sessione), lo imposta come file attivo e mostra la conferma
   `File caricato: <nome> (<N> righe). Digita /esegui per eseguirlo.`.
4. **Dato** un file `.calvino` caricato come file attivo, **Quando** l'utente digita `/esegui`,
   **Allora** la console azzera lo stato precedente della sessione, esegue il programma attivo
   mostrando le stampe ed eventuale valore risultante, e lascia disponibili nella sessione tutte le
   definizioni di primo livello per i comandi successivi.
5. **Dato** un file `.calvino` contenente errori lessicali, sintattici o di tipo selezionato tramite
   `/carica`, **Quando** la console lo verifica, **Allora** mostra i pannelli di errore in italiano
   indicando nome file, riga e colonna senza alterare lo stato della sessione né sostituire
   l'eventuale file attivo precedente.

---

### Storia Utente 5 - Riutilizzo invariato del nucleo e piena integrità del sito legacy (Priorità: P2)

Un manutentore verifica al termine della Tappa 2 che la console web utilizzi direttamente il nucleo
dell'interprete (`@calvino/nucleo`) senza alcuna modifica al codice della Tappa 1, e che tutti i
file del sito pubblico legacy e l'archivio `calvino.zip` restino completamente intatti fino alla
Tappa 7.

**Perché questa priorità**: Tutela due vincoli costituzionali espliciti della roadmap (Principio III
e Principio VII), prevenendo divergenze nell'interprete e interruzioni del sito pubblico attuale.

**Verifica indipendente**: Si può verificare confrontando i file di `@calvino/nucleo` e tutti i file
del sito legacy rispetto allo stato precedente alla Tappa 2, ed eseguendo l'intera suite di test
automatici del progetto.

**Scenari di accettazione**:

1. **Dato** il repository completato per la Tappa 2, **Quando** si verifica lo stato del pacchetto
   `@calvino/nucleo`, **Allora** nessuno dei suoi file risulta modificato rispetto alla Tappa 1 e la
   console web lo consuma direttamente per tutte le operazioni linguistiche.
2. **Dato** il repository completato per la Tappa 2, **Quando** si verifica lo stato di `index.html`,
   `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`,
   `calvino.pdf` e `calvino.zip`, **Allora** tutti risultano intatti, non modificati e non rimossi,
   mentre la console web è fruibile autonomamente nel browser e pronta per l'integrazione nella
   Tappa 7.

---

### Casi Limite

- **Annullamento della selezione file in `/carica`**: se l'utente chiude la finestra di selezione
  file senza scegliere alcun file, la console mostra un messaggio discreto in italiano
  (`Caricamento annullato.`), mantiene intatti la sessione e l'eventuale file attivo precedente e
  torna pronta al prompt.
- **`/carica` invocato con un nome o percorso testuale (es. `/carica esempio.calvino`)**: poiché il
  browser non può leggere percorsi arbitrari dal disco senza selezione esplicita, la console avvisa
  brevemente in italiano che nel browser occorre scegliere il file dalla finestra di dialogo e apre
  comunque il selettore file locale.
- **`/esegui` senza file attivo o con argomento testuale**: se invocato senza file attivo mostra un
  messaggio di errore in italiano (`Nessun file caricato da eseguire.`) con suggerimento di usare
  `/carica` per scegliere un file `.calvino`; se invocato con un argomento testuale (es.
  `/esegui esempio.calvino`) che coincide con il nome del file attivo lo esegue direttamente,
  altrimenti spiega brevemente in italiano che il browser richiede la selezione dal disco e apre il
  selettore file per caricarlo ed eseguirlo.
- **`/esegui` con errore a tempo di esecuzione**: se il file attivo fallisce durante l'esecuzione
  (es. divisione per zero o indice fuori intervallo), la console mostra il pannello di errore in
  italiano e preserva intatto lo stato precedente della sessione (costanti, variabili e funzioni già
  definite prima di `/esegui`), esattamente come nella CLI.
- **`/salva` su sessione vuota**: se non è stato ancora eseguito alcun codice Calvino valido né
  caricato un file, la console non scarica un file vuoto ma mostra un avviso chiaro in italiano
  spiegando che non c'è ancora alcun programma da salvare e suggerendo di scrivere codice o caricare
  un file.
- **Nome file non valido in `/salva`**: se l'utente fornisce caratteri non ammessi nei nomi di file
  (es. barre di percorso come `../prova.calvino`), la console segnala il problema in italiano con un
  suggerimento concreto e non tenta un salvataggio ambiguo.
- **File vuoto o contenente solo commenti caricato con `/carica`**: viene accettato come file
  valido (indicando `0 righe` o il numero effettivo di righe) ed eseguito con `/esegui` senza errori
  né output.
- **File con estensione diversa da `.calvino`**: il selettore file favorisce l'estensione
  `.calvino`, ma se l'utente seleziona un altro file di testo con codice Calvino valido, viene
  verificato ed eseguito normalmente come nella CLI.
- **File illeggibile, binario o troppo grande**: se il file selezionato contiene dati binari non
  testuali o supera il limite di sicurezza di 1 MB, la console rifiuta il caricamento con un
  messaggio comprensibile in italiano senza bloccare la pagina né alterare la sessione.
- **Cicli infiniti o ricorsioni infinite**: grazie ai limiti di sicurezza del nucleo (profondità di
  ricorsione e limite di passi), un ciclo o una ricorsione infinita si arresta in modo pulito
  mostrando la diagnostica didattica in italiano e restituendo il controllo al prompt senza bloccare
  la scheda del browser.
- **Codice multiriga incollato dagli appunti**: se l'utente incolla una funzione o un intero blocco
  su più righe al prompt, la console mantiene insieme tutte le righe incollate consentendone la
  revisione e la valutazione unitaria come un unico blocco.
- **Caratteri speciali nell'output**: testi stampati da `stampa(...)`, valori risultanti o codice
  sorgente nei pannelli di errore contenenti simboli come `<`, `>`, `&` o tag vengono sempre
  visualizzati come semplice testo letterale, mai interpretati come elementi grafici o comandi della
  pagina.
- **Finestra stretta o ridimensionata**: l'intestazione, la trascrizione, i pannelli di errore e il
  prompt restano leggibili e scorrevoli anche su schermi ridotti, senza sovrapposizioni e mantenendo
  il prompt pronto alla scrittura.
- **Riavvio dopo `/esci`**: una volta terminata la sessione con `/esci`, l'utente può avviare una
  nuova sessione pulita con un'azione esplicita in italiano senza dover ricaricare manualmente la
  pagina.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

#### A. Aspetto visivo e modello conversazionale (parità con la CLI)

- **FR-001**: La console web DEVE replicare fedelmente l'aspetto visivo e il modello conversazionale
  della console CLI della Tappa 1 (nello stile di console moderne come `agy` o `claude-cli`),
  comprendendo:
  - intestazione iniziale riquadrata in italiano con nome, versione del linguaggio (ottenuta dal
    nucleo) e guida essenziale ai comandi principali;
  - trascrizione cronologica a flusso continuo con tipografia a larghezza fissa, tema scuro ad alto
    contrasto e distinzione cromatica coerente con la CLI per prompt principale, prompt di
    continuazione, output di `stampa(...)`, valore risultato (`↳ <valore>`), messaggi di sistema,
    conferme di successo e pannelli di errore;
  - prompt principale `calvino ❯ ` per ogni nuova istruzione e prompt di continuazione `··· ` per
    input multiriga incompleto.
- **FR-002**: Ogni testo visibile o udibile esposto all'utente nella console web (titolo della
  pagina, intestazione, etichette, messaggi di stato, conferme, errori, aiuto e etichette di
  accessibilità) DEVE essere interamente in italiano chiaro e adatto ai principianti, privo di gergo
  inglese tecnico (Principio I).
- **FR-003**: La console web DEVE valutare espressioni e istruzioni Calvino in una sessione
  persistente, mostrando il risultato formattato (`↳ <valore>`) solo quando l'espressione produce un
  valore e NON mostrando `nullo` come risultato aggiuntivo per dichiarazioni o chiamate a
  `stampa(...)`.
- **FR-004**: La console web DEVE supportare l'inserimento multiriga con rilevamento automatico di
  input incompleto tramite il nucleo (passando al prompt di continuazione `··· ` fino al
  completamento del blocco), l'inserimento manuale di una nuova riga con `Shift+Invio`, l'incolla
  unitario di blocchi multiriga dagli appunti e l'annullamento dell'input corrente con `Ctrl+C` o
  `Esc` senza alterare lo stato della sessione.
- **FR-005**: La console web DEVE mantenere una cronologia navigabile delle istruzioni e dei comandi
  inviati nella sessione tramite le frecce Su e Giù (con capacità minima di 200 voci, in linea con la
  CLI) e scorrere automaticamente per mantenere visibili l'ultimo risultato e il prompt attivo.
- **FR-006**: Tutti i contenuti generati dai programmi Calvino o provenienti dai file caricati
  (`stampa(...)`, valori formattati, nomi file, estratti di codice nei pannelli di errore) DEVONO
  essere visualizzati sempre come semplice testo letterale, impedendo qualsiasi interpretazione come
  elementi o comandi della pagina.

#### B. Riutilizzo invariato del nucleo e diagnostica in italiano

- **FR-007**: La console web DEVE utilizzare direttamente e **senza alcuna modifica** il pacchetto
  `@calvino/nucleo` realizzato nella Tappa 1 per analisi, verifica, valutazione di sessione,
  esecuzione di file, rilevamento di input incompleto, formattazione dei valori, suggerimenti di
  nomi simili e produzione delle diagnostiche (Principio III).
- **FR-008**: Ogni errore restituito dal nucleo (lessicale, sintattico, di tipo, semantico, costrutto
  escluso o a tempo di esecuzione) DEVE essere mostrato in un pannello di errore in italiano con la
  stessa struttura della CLI: intestazione `✖ <categoria> in <origine> (riga R, colonna C)`, riga
  sorgente numerata con indicatori `^^^` allineati a colonna e lunghezza dell'errore, spiegazione
  (`Cosa è successo:`) e suggerimento evidenziato (`Suggerimento:`).
- **FR-009**: Qualsiasi errore durante la valutazione interattiva, durante `/carica` o durante
  `/esegui` NON DEVE alterare né azzerare le costanti, variabili, funzioni o il file attivo già
  presenti nella sessione.

#### C. Comandi `/` della console web

- **FR-010**: La console web DEVE supportare tutti i comandi con prefisso `/` della CLI più il
  salvataggio su disco:
  - `/aiuto`: mostra in italiano l'elenco completo dei comandi `/` con descrizione breve ed esempi
    rapidi di codice Calvino;
  - `/carica [nome]`: apre la finestra di selezione file del disco locale (favorendo `.calvino`; se
    l'utente indica un nome testuale, spiega brevemente in italiano che nel browser il file va scelto
    dalla finestra di dialogo), legge il file selezionato, lo verifica in isolamento tramite il
    nucleo (senza interferire con lo stato corrente) e, se valido, lo imposta come file attivo
    mostrando nome e numero di righe; in caso di errore mostra i pannelli di errore in italiano senza
    alterare sessione o file attivo precedente; se l'utente annulla la selezione informa sobriamente
    in italiano;
  - `/esegui [nome]`: se invocato senza argomento (o con il nome del file attivo), azzera lo stato
    precedente della sessione ed esegue il file attivo caricato con `/carica`, lasciando nella
    console tutte le definizioni di primo livello per i comandi successivi (e preservando lo stato
    precedente in caso di errore); se invocato con un nome diverso dal file attivo spiega brevemente
    che nel browser occorre selezionare il file dal disco e apre il selettore per verificarlo ed
    eseguirlo; se non esiste un file attivo e non è indicato alcun argomento mostra un errore in
    italiano con suggerimento di usare `/carica`;
  - `/salva [nome.calvino]`: salva sul disco locale un file `.calvino` in codifica UTF-8 contenente
    il programma valido della sessione corrente (secondo `FR-012` e `FR-013`), mostrando una conferma
    in italiano con nome file e numero di righe;
  - `/pulisci`: pulisce la trascrizione visibile mantenendo intatti stato della sessione, file attivo
    e programma salvabile (attivabile anche con `Ctrl+L`);
  - `/azzera`: ripristina una sessione completamente pulita eliminando variabili, funzioni, file
    attivo e programma salvabile, con conferma in italiano;
  - `/esci`: saluta in italiano (`A presto!`), termina la sessione interattiva corrente disattivando
    il prompt e offre un'azione esplicita in italiano per avviare una nuova sessione pulita.
- **FR-011**: Se l'utente inserisce un comando `/` non riconosciuto, la console web DEVE segnalarlo
  in italiano, proporre il comando valido più simile quando esiste una corrispondenza plausibile
  (tramite la funzione di suggerimento del nucleo) e ricordare `/aiuto` per l'elenco completo.

#### D. Salvataggio e caricamento di programmi `.calvino` su disco locale

- **FR-012**: La console web DEVE mantenere aggiornato il sorgente del programma salvabile della
  sessione secondo le seguenti regole deterministiche:
  - ogni istruzione o blocco Calvino valutato con successo al prompt viene accodato in ordine
    cronologico al programma salvabile;
  - i comandi `/` e gli input che generano errori NON vengono mai aggiunti al programma salvabile;
  - un `/esegui` riuscito sostituisce il programma salvabile con il sorgente del file appena eseguito
    (a cui si accoderanno eventuali istruzioni valide inserite successivamente);
  - se un file valido è stato caricato con `/carica` e nella sessione non è stato eseguito altro
    codice, `/salva` esporta il sorgente del file caricato;
  - `/azzera` svuota il programma salvabile insieme allo stato della sessione;
  - se il programma salvabile è vuoto, `/salva` non avvia lo scaricamento di un file vuoto ma mostra
    un messaggio informativo in italiano con suggerimento.
- **FR-013**: Nel salvataggio tramite `/salva [nome]`, la console web DEVE:
  - utilizzare il nome specificato dall'utente, aggiungendo automaticamente `.calvino` se privo di
    estensione;
  - utilizzare il nome del file attivo (se presente) oppure `programma.calvino` quando il nome è
    omesso;
  - rifiutare nomi contenenti separatori di percorso o caratteri non validi con un messaggio chiaro
    in italiano;
  - esportare il file in formato testo UTF-8 compatibile senza modifiche sia con `/carica` nella
    console web sia con `calvino <file.calvino>` da riga di comando.
- **FR-014**: Oltre ai comandi testuali `/carica` e `/salva`, la console web DEVE consentire il
  caricamento di un file `.calvino` tramite trascinamento del file sull'area della console (con la
  medesima verifica e conferma di `/carica`) e fornire nella barra discreta dei suggerimenti
  inferiori (coerente con l'estetica di `agy` e `claude-cli`) scorciatoie cliccabili in italiano per
  caricare e salvare file senza alterare il modello conversazionale.

#### E. Integrità del sito legacy, autonomia locale e verifica

- **FR-015**: L'implementazione della Tappa 2 NON DEVE modificare né rimuovere alcun file del sito
  pubblico legacy (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`,
  `font-awesome/`, `mail/`, `calvino.pdf`) né `calvino.zip` (Principio VII), e NON DEVE modificare
  alcun file del pacchetto `@calvino/nucleo` (Principio III).
- **FR-016**: La console web DEVE eseguire interamente i programmi Calvino in locale nel browser
  dell'utente, senza dipendere da alcun servizio remoto di esecuzione, risultando avviabile in modo
  autonomo nella Tappa 2 e pronta per essere integrata nel nuovo sito nella Tappa 7.
- **FR-017**: Nessun testo, esempio, commento o risorsa grafica della Tappa 2 DEVE includere brani,
  citazioni, parafrasi ravvicinate o immagini protette relative alle opere o alla figura di Italo
  Calvino, né suggerire approvazione o affiliazione con gli eredi o l'editore (Principio VI).
- **FR-018**: Tutte le funzionalità della console web (valutazione interattiva, multiriga, pannelli
  di errore in italiano, tutti i comandi `/`, suggerimento per comandi sconosciuti, caricamento da
  disco, salvataggio su disco e ciclo completo salva → azzera → carica → esegui) DEVONO essere
  coperte da test automatici, includendo la verifica di coerenza con programmi `.calvino` di esempio
  e casi di errore del nucleo (Principio V).

---

### Entità Principali

- **Sessione Web di Calvino**: contesto interattivo della console nel browser composto dall'istanza
  attiva della sessione del nucleo (costanti, variabili, tipi e funzioni), dallo stato di vita
  (`attiva` o `terminata`), dall'eventuale file attivo, dalla cronologia navigabile dei comandi e dal
  programma salvabile accumulato.
- **Voce di Trascrizione**: elemento cronologico visualizzato nel flusso della console, che può
  rappresentare un input dell'utente con il relativo prompt, una riga stampata da `stampa(...)`, un
  valore risultante formattato (`↳ ...`), un messaggio di sistema, una conferma di successo o un
  pannello di errore diagnostico in italiano.
- **File Attivo**: programma `.calvino` caricato dal disco locale tramite `/carica` o trascinamento,
  composto da nome file, sorgente testuale UTF-8 e numero di righe, già verificato dal nucleo in
  isolamento.
- **Programma Salvabile della Sessione**: raccolta ordinata dei frammenti di codice Calvino validi
  che rappresentano il programma costruito o eseguito nella sessione corrente (esclusi comandi `/` e
  input errati), pronta per l'esportazione in un file `.calvino` tramite `/salva`.

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Un principiante che apre la console web nel browser può scrivere ed eseguire
  espressioni, dichiarazioni e blocchi multiriga in Calvino e leggere risultati, aiuto ed errori
  interamente in italiano al primo tentativo, senza dover installare software locale né conoscere
  termini inglesi.
- **SC-002**: Il 100% di un insieme rappresentativo di programmi `.calvino` validi e casi di errore
  della Tappa 1 (che coprono errori lessicali, sintattici, di tipo, a tempo di esecuzione e costrutti
  esclusi) produce nella console web le medesime stampe, i medesimi valori formattati e le medesime
  diagnostiche (categoria, riga, colonna, spiegazione e suggerimento) della CLI, con zero modifiche a
  `@calvino/nucleo`.
- **SC-003**: Il 100% dei comandi della console web (`/aiuto`, `/carica`, `/esegui`, `/salva`,
  `/pulisci`, `/azzera`, `/esci`), il suggerimento di comandi sconosciuti, l'inserimento multiriga e
  il recupero dopo errore senza perdita di stato superano la suite di test automatici.
- **SC-004**: Un utente può completare l'intero ciclo "scrivi un programma in console → salva su
  disco con `/salva` → azzera con `/azzera` → ricarica con `/carica` → esegui con `/esegui`" in meno
  di 1 minuto, ottenendo un file `.calvino` valido che produce lo stesso identico output anche se
  eseguito da riga di comando con `calvino <file.calvino>`.
- **SC-005**: La valutazione di singoli comandi interattivi e di programmi didattici tipici (fino a
  200 righe) nella console web risponde con percezione istantanea (sotto 100 ms per singolo comando),
  e cicli o ricorsioni infinite si arrestano in modo controllato mostrando la diagnostica in italiano
  senza bloccare il browser.
- **SC-006**: Il 100% dei file del sito pubblico legacy (`index.html`, `Webviewer-1.html`, `css/`,
  `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`, `calvino.pdf`) e `calvino.zip` rimane
  completamente intatto (zero modifiche o rimozioni), e la verifica di conformità al Principio VI
  (diritto d'autore) registra zero violazioni.

## Assunzioni e Confini di Ambito

- **Ambito escluso dalla Tappa 2**: libreria grafica (`p5.js`, Tappa 3), libreria ad agenti (stile
  NetLogo, Tappa 4), raccolta completa degli esempi tematici e *Cosmicomiche* (Tappa 5), plugin per
  Visual Studio Code (Tappa 6), sostituzione del sito web pubblico con tutorial e documentazione
  (Tappa 7), sincronizzazione o salvataggio su server remoto, gestione di account utente e modifiche
  al codice di `@calvino/nucleo`.
- **Semantica di `/carica` e `/esegui` nel browser**: a differenza della CLI, i browser impediscono
  per sicurezza di leggere silenziosamente percorsi arbitrari dal disco locale senza selezione
  dell'utente. Pertanto `/carica` apre sempre il selettore file del browser e carica in memoria il
  file validato come file attivo, mentre `/esegui` azzera la sessione ed esegue il file attivo
  lasciandone le definizioni disponibili nella console. Se il file viene modificato esternamente sul
  disco, l'utente lo ricarica con `/carica` prima di eseguire nuovamente `/esegui`.
- **Semantica di `/esci` nel browser**: poiché i browser non permettono a una pagina di chiudere
  autonomamente una scheda aperta dall'utente, `/esci` chiude la sessione attiva (salutando con
  `A presto!` e disattivando il prompt) e mostra un'azione chiara in italiano per avviare una nuova
  sessione pulita.
- **Modello puramente conversazionale per il salvataggio**: nella Tappa 2 non viene introdotto un
  editor di codice separato a pannelli multipli; il salvataggio con `/salva` esporta in modo
  trasparente il codice Calvino valido costruito o eseguito nella conversazione con la console,
  preservando l'identità condivisa con la CLI.
- **Fruibilità fino alla Tappa 7**: fino alla sostituzione del sito pubblico nella Tappa 7, la
  console web viene avviata e distribuita in modo autonomo dal proprio spazio nel repository senza
  toccare `index.html` o altri asset del sito attuale, ed è progettata per essere integrata senza
  frizioni nel futuro sito.
- **Ambiente utente previsto**: browser desktop e mobili moderni aggiornati, con esecuzione
  completamente locale dopo il caricamento iniziale della pagina e nessuna necessità di connessione
  di rete per interpretare codice Calvino.

## Verifica di Conformità Costituzionale

Verifica esplicita della presente specifica rispetto alla [Costituzione](../../.specify/memory/constitution.md) (v1.0.0):

| Principio | Esito | Evidenza nella Specifica |
|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | CONFORME | Interfaccia, comandi `/`, messaggi di stato, aiuto, accessibilità e pannelli di errore `(riga, colonna, Cosa è successo, Suggerimento)` interamente in italiano senza gergo inglese (`FR-001`, `FR-002`, `FR-008`, `SC-001`) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | CONFORME | La console web delega integralmente la semantica del linguaggio al nucleo invariato della Tappa 1, mantenendo l'esclusione di classi/`this`/`new` con errori didattici dedicati (`FR-007`, `SC-002`) |
| **III. Unico Nucleo dell'Interprete** | CONFORME | Riutilizzo diretto e senza alcuna modifica di `@calvino/nucleo`, con comportamento e diagnostiche identici alla CLI (`FR-007`, `FR-015`, Storia Utente 5, `SC-002`) |
| **IV. Didattica Prima delle Prestazioni** | CONFORME | Nessun `nullo` spurio in console, annullamento gentile dell'input, protezione da cicli/ricorsioni infinite senza bloccare il browser, preservazione dello stato dopo errore (`FR-003`, `FR-004`, `FR-009`, `SC-005`) |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | CONFORME | Suite di test automatici su tutte le funzionalità della console web, programmi `.calvino` di esempio, casi di errore e ciclo completo salva/carica/esegui (`FR-018`, `SC-002`, `SC-003`, `SC-004`) |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | CONFORME | Divieto esplicito di brani, citazioni, parafrasi ravvicinate, immagini protette o riferimenti ad approvazione degli eredi/editore (`FR-017`, `SC-006`) |
| **VII. Sostituzione Groovy e Continuità del Sito** | CONFORME | Nessun riuso della versione Groovy; conservazione integrale del sito legacy e di `calvino.zip` fino alla Tappa 7 (`FR-015`, Storia Utente 5, `SC-006`) |
| **VIII. Artefatti Spec Kit in Italiano** | CONFORME | Intera specifica, scenari, requisiti, casi limite e checklist redatti in italiano |
