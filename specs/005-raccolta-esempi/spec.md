# Specifica Funzionale: Raccolta di Esempi Didattici e Cosmicomiche (Tappa 5)

**Branch Funzionalità**: `005-raccolta-esempi`

**Creato**: 2026-12-05

**Stato**: Bozza

**Input**: Descrizione utente: "Tappa 5 di docs/visione.md: raccolta di esempi didattici di serie in italiano per matematica, informatica, fisica, biologia e simulazioni ispirate alle idee scientifiche di *Tutte le cosmicomiche* di Italo Calvino, esplorabili ed eseguibili dalla console da riga di comando e dalla console web, verificati integralmente dai test automatici e conformi ai vincoli sul diritto d'autore e all'integrità del sito legacy."

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Esplorare ed eseguire esempi di matematica, informatica, fisica e biologia (Priorità: P1)

Uno studente o un insegnante alle prime armi apre Calvino (da riga di comando o nella console web) e vuole vedere programmi già pronti per imparare a programmare collegando il codice alle materie scolastiche. Chiede l'elenco degli esempi disponibili, può filtrarli per materia (Matematica, Informatica, Fisica, Biologia) e avvia un esempio con un solo comando o clic, vedendone subito la scheda introduttiva in italiano, il risultato testuale e — quando previsto — il disegno grafico o la simulazione ad agenti.

**Perché questa priorità**: Offrire esempi pronti all'uso nelle quattro discipline scientifiche fondamentali trasforma Calvino da semplice interprete vuoto in un ambiente educativo immediato e utilizzabile fin dalla prima lezione in classe.

**Verifica Indipendente**: Si verifica elencando il catalogo completo, filtrando ciascuna delle quattro discipline scientifiche e caricando/eseguendo gli esempi di matematica, informatica, fisica e biologia sia da riga di comando sia nella console web, controllando che ogni esempio produca risultati corretti e leggibili in italiano.

**Scenari di Accettazione**:

1. **Dato** una sessione aperta nella console da riga di comando o nella console web, **Quando** l'utente digita `/esempi`, **Allora** riceve l'elenco completo degli esempi raggruppati per categoria in italiano (Matematica, Informatica, Fisica, Biologia, Cosmicomiche) con identificatore, titolo, livello di difficoltà e modalità (testo, grafica o agenti).
2. **Dato** il catalogo degli esempi, **Quando** l'utente digita `/esempi matematica` (o `informatica`, `fisica`, `biologia`), **Allora** vede esclusivamente gli esempi di quella materia, ordinati dal livello più semplice al più avanzato.
3. **Dato** un identificatore valido di esempio (ad esempio di fisica o biologia), **Quando** l'utente digita `/esempio <identificatore>`, **Allora** il sistema mostra una breve introduzione didattica in italiano, carica il programma come file attivo della sessione, lo esegue immediatamente e mostra il risultato (testuale, grafico o di simulazione ad agenti).
4. **Dato** un esempio appena caricato nella console web, **Quando** l'utente esegue `/salva`, **Allora** può salvare una copia locale del programma sul proprio computer per modificarla e ricaricarla successivamente.

---

### Storia Utente 2 - Scoprire e sperimentare gli esempi ispirati a *Tutte le cosmicomiche* nel pieno rispetto del diritto d'autore (Priorità: P1)

Un curioso o uno studente esplora la sezione dedicata alle *Cosmicomiche* per scoprire come le idee scientifiche e matematiche che ispirano celebri racconti di Italo Calvino (come l'attrazione lunare, l'espansione cosmica da un punto, le spirali di crescita naturale, la divisione cellulare o l'accrescimento dei cristalli) possano diventare programmi e simulazioni interattive in italiano.

**Perché questa priorità**: Il legame culturale tra letteratura scientifica e programmazione è il tratto identitario distintivo di Calvino; al contempo, il rispetto rigoroso del diritto d'autore è un vincolo costituzionale non negoziabile.

**Verifica Indipendente**: Si verifica filtrando `/esempi cosmicomiche`, eseguendo ciascun esempio della sezione e controllando che ogni scheda e sorgente citi esclusivamente il titolo del racconto e del libro, spieghi l'idea scientifica interamente con parole proprie e non contenga alcuna citazione testuale, parafrasi ravvicinata, immagine dell'autore o copertina.

**Scenari di Accettazione**:

1. **Dato** una sessione attiva, **Quando** l'utente digita `/esempi cosmicomiche`, **Allora** visualizza almeno cinque esempi ispirati a idee scientifiche di *Tutte le cosmicomiche*, ciascuno accompagnato dal solo riferimento bibliografico essenziale (titolo del racconto e raccolta) e da una descrizione originale del modello scientifico.
2. **Dato** un esempio della sezione *Cosmicomiche* (sia grafico sia ad agenti), **Quando** l'utente lo avvia con `/esempio <identificatore>`, **Allora** la simulazione o il disegno parte correttamente nella console web e produce un riepilogo numerico deterministico anche da riga di comando.
3. **Dato** l'intero contenuto della sezione *Cosmicomiche* (schede descrittive, commenti nel codice e testi mostrati a schermo), **Quando** viene ispezionato, **Allora** non contiene alcun brano o citazione delle opere di Italo Calvino, nessuna parafrasi ravvicinata e nessun riferimento che implichi approvazione o affiliazione da parte degli eredi o dell'editore.

---

### Storia Utente 3 - Esperienza visuale e conversazionale coerente nella console web e da riga di comando (Priorità: P2)

Un utente della console web vuole sfogliare e avviare gli esempi senza dover ricordare a memoria gli identificatori, cliccando un'azione rapida integrata nell'interfaccia oppure usando gli stessi comandi con barra iniziale disponibili da riga di comando.

**Perché questa priorità**: Rende la scoperta degli esempi immediata anche per principianti assoluti nella console web, mantenendo la perfetta coerenza di comandi e risultati tra riga di comando e web.

**Verifica Indipendente**: Si verifica aprendo la console web, interagendo con l'azione rapida per consultare gli esempi e selezionandone uno di testo, uno grafico e uno ad agenti, confermando inoltre che gli stessi comandi `/esempi` e `/esempio <identificatore>` producano esiti coerenti nella console da riga di comando.

**Scenari di Accettazione**:

1. **Dato** la console web aperta, **Quando** l'utente clicca l'azione rapida dedicata agli esempi nella barra inferiore, **Allora** viene mostrato il catalogo in italiano con possibilità di avviare un esempio direttamente oppure tramite il comando `/esempio <identificatore>`.
2. **Dato** un esempio grafico avviato dalla console web, **Quando** l'utente avvia successivamente un esempio ad agenti (o viceversa), **Allora** la transizione tra pannello grafico e pannello simulazione avviene in modo pulito e senza interferenze, azzerando lo stato precedente prima di eseguire il nuovo esempio.
3. **Dato** un esempio avviato da riga di comando che utilizza grafica o agenti, **Quando** termina l'esecuzione, **Allora** stampa comunque il proprio risultato numerico/descrittivo deterministico insieme alla nota italiana che invita ad aprire la console web per la visualizzazione interattiva.

---

### Storia Utente 4 - Gestire errori di selezione in italiano e proteggere lo stato della sessione (Priorità: P2)

Un principiante sbaglia a digitare il nome di una categoria o di un esempio (ad esempio `/esempio spirlae` invece di `/esempio spirale` oppure `/esempi astronomia`). Il sistema lo guida con un messaggio chiaro in italiano, suggerendogli il nome più vicino, senza cancellare le variabili o il lavoro già presenti nella sua sessione.

**Perché questa priorità**: La qualità didattica dei messaggi di errore e la protezione del lavoro in corso sono pilastri del linguaggio e impediscono frustrazione nei principianti.

**Verifica Indipendente**: Si verifica inviando comandi `/esempi` e `/esempio` con argomenti mancanti, categorie inesistenti o identificatori con errori di battitura, controllando che i messaggi siano interamente in italiano con suggerimento pertinente e che lo stato della sessione precedente resti intatto.

**Scenari di Accettazione**:

1. **Dato** una sessione con variabili già definite, **Quando** l'utente digita `/esempio` senza specificare un nome, **Allora** riceve un messaggio in italiano che spiega come scegliere un esempio e invita a digitare `/esempi`, lasciando intatte le variabili della sessione.
2. **Dato** un errore di battitura nell'identificatore (es. `/esempio spirlae`), **Quando** l'utente invia il comando, **Allora** riceve un errore in italiano che propone l'identificatore più simile (es. `Forse intendevi 'spirale'?`) senza alterare lo stato della sessione.
3. **Dato** una categoria non riconosciuta (es. `/esempi astronomia`), **Quando** l'utente invia il comando, **Allora** riceve un messaggio in italiano che elenca le cinque categorie valide (`matematica`, `informatica`, `fisica`, `biologia`, `cosmicomiche`).

---

### Storia Utente 5 - Verifica automatica di tutti gli esempi e continuità del sito legacy (Priorità: P1)

Chi mantiene il progetto o evolve l'interprete vuole la garanzia automatica che ogni singolo esempio della raccolta continui a compilare, superare il controllo dei tipi, produrre l'output atteso e rispettare le regole editoriali senza mai alterare i file del sito storico della versione Groovy.

**Perché questa priorità**: È un obbligo diretto del Principio V (ogni esempio deve essere eseguito automaticamente nella suite di test) e del Principio VII (integrità del sito legacy fino alla Tappa 7).

**Verifica Indipendente**: Si verifica eseguendo la suite di test automatica sull'intera raccolta di esempi e controllando l'integrità dei file del sito storico.

**Scenari di Accettazione**:

1. **Dato** l'intera raccolta di esempi di serie, **Quando** viene eseguita la verifica automatica, **Allora** ogni singolo programma viene analizzato, controllato nei tipi ed eseguito con successo, confrontando il risultato prodotto con l'output atteso registrato.
2. **Dato** tutti gli esempi che usano casualità o simulazioni ad agenti, **Quando** vengono eseguiti ripetutamente in modalità automatica, **Allora** producono ogni volta lo stesso identico output deterministico.
3. **Dato** il completamento della Tappa 5, **Quando** si ispezionano i file del sito attuale e l'archivio storico scaricabile, **Allora** nessuno di essi risulta modificato o rimosso.

---

### Casi Limite

- **Comando con maiuscole, spazi extra o accenti**: `/esempi Matematica`, `/esempi  COSMICOMICHE ` o `/esempio   Spirale  ` devono essere normalizzati in modo tollerante senza fallire inutilmente.
- **Passaggio rapido tra esempi consecutivi**: avviare `/esempio A` e subito dopo `/esempio B` deve ripartire da una sessione pulita (nessun conflitto di ridichiarazione di costanti o funzioni con lo stesso nome, e arresto pulito di eventuali animazioni o simulazioni dell'esempio precedente).
- **Esempi con animazione o ciclo a passi in modalità automatica/CLI**: un esempio pensato per animarsi dal vivo nella console web deve comunque produrre un risultato osservabile, finito e deterministico anche quando eseguito senza interfaccia grafica, senza mai entrare in attese infinite.
- **Consultazione del codice sorgente di un esempio**: l'utente deve poter ispezionare o salvare il codice sorgente completo e commentato in italiano dell'esempio appena caricato (ad esempio con `/salva` o con un'opzione di visualizzazione/stampa del codice).
- **Aiuto aggiornato**: il comando `/aiuto` deve documentare in modo chiaro e in italiano i nuovi comandi `/esempi` e `/esempio <nome>` sia da riga di comando sia nella console web.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

- **FR-001**: Il sistema DEVE fornire una raccolta di serie composta da almeno **17 esempi completi in italiano**, distribuiti in modo equilibrato nelle cinque categorie obbligatorie:
  - **Matematica** (almeno 3 esempi, comprendenti programmi testuali e almeno un esempio grafico);
  - **Informatica** (almeno 3 esempi, comprendenti algoritmi classici e almeno un esempio grafico o ad agenti);
  - **Fisica** (almeno 3 esempi, comprendenti modelli numerici/grafici e almeno una simulazione ad agenti);
  - **Biologia** (almeno 3 esempi, comprendenti crescita di popolazioni e simulazioni ecologiche/cellulari ad agenti);
  - **Cosmicomiche** (almeno 5 esempi ispirati alle idee scientifiche di racconti di *Tutte le cosmicomiche*, coprendo sia la grafica sia le simulazioni ad agenti).
- **FR-002**: Ogni esempio della raccolta DEVE essere corredato da metadati completi in italiano: identificatore univoco breve in minuscolo, titolo, categoria, livello di difficoltà (`base`, `intermedio`, `avanzato`), modalità principale (`testo`, `grafica`, `agenti`), breve descrizione didattica in italiano e, per la categoria *Cosmicomiche*, riferimento bibliografico essenziale (solo titolo del racconto e raccolta) più spiegazione originale dell'idea scientifica.
- **FR-003**: Ogni programma della raccolta DEVE essere scritto esclusivamente nella sintassi italiana di Calvino (sottoinsieme procedurale/funzionale senza classi), con commenti chiari in italiano pensati per principianti e privi di gergo inglese tecnico.
- **FR-004**: Gli esempi della categoria *Cosmicomiche* e l'intera documentazione della raccolta DEVONO rispettare integralmente il diritto d'autore: nessun brano, nessuna citazione testuale, nessuna parafrasi ravvicinata delle opere di Italo Calvino, nessuna immagine legata all'autore o alle opere e nessuna formulazione che suggerisca approvazione o affiliazione da parte degli eredi o dell'editore.
- **FR-005**: La raccolta di esempi e i suoi metadati DEVONO avere una sola fonte autorevole condivisa da riga di comando, console web e test automatici (e riutilizzabile direttamente dal futuro sito web della Tappa 7), senza duplicazione dei sorgenti.
- **FR-006**: Entrambe le console (riga di comando e web) DEVONO supportare il comando `/esempi` (elenco completo per categoria) e `/esempi <categoria>` (elenco filtrato per una delle cinque categorie, insensibile a maiuscole/minuscole).
- **FR-007**: Entrambe le console (riga di comando e web) DEVONO supportare il comando `/esempio <identificatore>` che:
  - ripristina in modo pulito la sessione (fermando eventuali animazioni o simulazioni precedenti),
  - mostra una scheda introduttiva sintetica in italiano (titolo, categoria, descrizione e, se applicabile, riferimento scientifico *Cosmicomiche*),
  - imposta l'esempio come file attivo della sessione (così da poterlo rieseguire con `/esegui` o salvare su disco con `/salva`),
  - esegue immediatamente il programma mostrando l'output testuale e, nella console web, attivando la relativa tela grafica o simulazione ad agenti.
- **FR-008**: La console web DEVE offrire anche un'azione rapida cliccabile `Esempi (/esempi)` nella barra inferiore e consentire di avviare qualsiasi esempio elencato con un solo clic oltre che digitando il comando dal prompt.
- **FR-009**: Il comando `/aiuto` di entrambe le console DEVE documentare in italiano i comandi `/esempi`, `/esempi <categoria>` e `/esempio <nome>`.
- **FR-010**: Gli errori nell'uso di `/esempi` e `/esempio` (identificatore mancante, identificatore sconosciuto con suggerimento del nome più simile, categoria non valida con elenco delle cinque categorie) DEVONO produrre messaggi didattici in italiano e preservare intatto lo stato precedente della sessione.
- **FR-011**: Ogni singolo esempio della raccolta DEVE produrre un output deterministico e verificabile automaticamente (anche quando include grafica, animazioni o simulazioni ad agenti con generatore pseudo-casuale a seme fissato) ed essere eseguito integralmente nella suite di test automatica confrontandone l'output con quello atteso.
- **FR-012**: La Tappa 5 NON DEVE introdurre regressioni sulle Tappe 1–4 né modificare o rimuovere alcun file del sito attuale o l'archivio storico scaricabile.

### Entità Chiave

- **Categoria di Esempio**: Una delle cinque aree tematiche fisse della raccolta (`matematica`, `informatica`, `fisica`, `biologia`, `cosmicomiche`), ciascuna dotata di etichetta leggibile in italiano e breve descrizione del tema.
- **Esempio Didattico**: Un programma Calvino completo e verificato composto da identificatore univoco, titolo, categoria, livello di difficoltà, modalità (`testo`, `grafica`, `agenti`), descrizione didattica in italiano, eventuale riferimento essenziale *Cosmicomiche* (titolo del racconto, titolo del libro, spiegazione scientifica originale), codice sorgente commentato e output deterministico atteso.
- **Catalogo degli Esempi**: L'insieme ordinato e condiviso di tutti gli esempi di serie, interrogabile per categoria, per identificatore esatto o per ricerca del nome più vicino in caso di errore di battitura.

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Il 100% degli esempi della raccolta (almeno 17 programmi ripartiti tra le 5 categorie, di cui almeno 5 dedicati alle *Cosmicomiche*) viene analizzato, controllato nei tipi ed eseguito automaticamente senza errori, producendo esattamente l'output deterministico atteso.
- **SC-002**: Ogni categoria scientifica (Matematica, Informatica, Fisica, Biologia) contiene almeno 3 esempi e la categoria *Cosmicomiche* contiene almeno 5 esempi; la raccolta complessiva include esempi per tutte e tre le modalità di Calvino (`testo`, `grafica`, `agenti`) e per tutti e tre i livelli (`base`, `intermedio`, `avanzato`).
- **SC-003**: Un principiante può scoprire un esempio dal catalogo e vederlo in esecuzione in meno di 30 secondi sia da riga di comando sia nella console web, usando un massimo di 2 interazioni (`/esempi` e `/esempio <nome>`, oppure due clic nella console web).
- **SC-004**: Il 100% dei test di errore sui comandi `/esempi` e `/esempio` produce diagnostiche in italiano con suggerimento pertinente preservando integralmente lo stato della sessione attiva.
- **SC-005**: L'audit di italianità e di conformità al diritto d'autore sull'intera raccolta di esempi e sui relativi metadati riporta **0 violazioni** (nessun gergo inglese esposto, nessuna citazione o parafrasi delle opere di Italo Calvino, nessuna immagine vietata).
- **SC-006**: Il 100% dei test preesistenti delle Tappe 1–4 continua a superare la verifica senza regressioni e lo stato del sito storico risulta privo di modifiche o rimozioni.

## Ipotesi e Confini di Ambito

- **Avvio immediato con `/esempio <nome>`**: Per offrire la migliore esperienza didattica ai principianti, `/esempio <nome>` carica ed esegue subito l'esempio in una sessione pulita, impostandolo anche come file attivo così che `/salva` permetta di scaricarne il sorgente sul disco locale e `/esegui` consenta di rilanciarlo.
- **Modalità duale deterministica e interattiva**: Gli esempi grafici animati o ad agenti utilizzano un seme pseudo-casuale esplicito e stampano una breve sintesi iniziale (o dopo un numero definito di passi) in modo da essere contemporaneamente vivi e interattivi nella console web e 100% deterministici e verificabili da riga di comando e nei test automatici.
- **Ambito della Tappa 5 vs Tappa 7**: La pubblicazione delle pagine tutorial, della galleria web completa del sito pubblico e la sostituzione del sito storico restano di competenza della Tappa 7; la Tappa 5 fornisce il catalogo autorevole degli esempi, i test automatici e la loro fruizione completa in entrambe le console.
- **Compatibilità con l'ecosistema esistente**: Tutti gli esempi devono funzionare esclusivamente con le funzionalità del linguaggio e delle librerie già realizzate nelle Tappe 1–4, senza estendere la grammatica del linguaggio salvo eventuali correzioni minime di difetti che emergessero durante la scrittura degli esempi.
