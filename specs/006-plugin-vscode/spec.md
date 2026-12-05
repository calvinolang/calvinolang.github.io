# Specifica Funzionale: Plugin per Visual Studio Code (Tappa 6)

**Branch Funzionalità**: `006-plugin-vscode`

**Creato**: 2026-12-05

**Stato**: Bozza

**Input**: Descrizione utente: "Tappa 6 di docs/visione.md: plugin ufficiale per Visual Studio Code interamente in italiano per programmare in Calvino, con riconoscimento file .calvino, evidenziazione sintassi, diagnostica in tempo reale basata sull'unico nucleo dell'interprete, completamento automatico, suggerimenti al passaggio del mouse, frammenti pronti, esecuzione diretta dei programmi e accesso integrato alla raccolta di esempi didattici, con test automatici e integrità del sito legacy."

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Scrivere programmi Calvino con evidenziazione della sintassi e comfort di scrittura (Priorità: P1)

Uno studente o un insegnante apre un file con estensione `.calvino` in Visual Studio Code. L'editor riconosce immediatamente il linguaggio Calvino, colora in modo chiaro parole chiave italiane, tipi, funzioni delle librerie, commenti, testi e numeri, e assiste la scrittura chiudendo automaticamente parentesi e virgolette e permettendo di commentare righe o blocchi con le scorciatoie abituali.

**Perché questa priorità**: Il riconoscimento del file e l'evidenziazione sintattica accurata rappresentano il fondamento minimo e immediatamente visibile dell'esperienza in un editor moderno.

**Verifica Indipendente**: Si verifica aprendo file `.calvino` rappresentativi (inclusi programmi della raccolta di serie) e controllando il riconoscimento del linguaggio, la distinzione corretta di tutte le categorie lessicali italiane e la configurazione di parentesi, commenti e indentazione.

**Scenari di Accettazione**:

1. **Dato** l'estensione installata in Visual Studio Code, **Quando** l'utente apre un file con estensione `.calvino`, **Allora** il file viene associato automaticamente al linguaggio `Calvino` senza configurazione manuale.
2. **Dato** un programma Calvino contenente parole chiave italiane (`costante`, `variabile`, `funzione`, `se`, `altrimenti`, `per`, `mentre`, `ritorna`, `vero`, `falso`, `e`, `o`, `non`), tipi (`numero`, `testo`, `booleano`, `Lista`, `Agente`, `Cella`), librerie (`Matematica`, `Grafica`, `Agenti`), stringhe, numeri e commenti, **Quando** viene visualizzato nell'editor, **Allora** ogni categoria lessicale viene evidenziata in modo distinto e coerente.
3. **Dato** un cursore dentro un file `.calvino`, **Quando** l'utente apre una parentesi `{`, `(`, `[` o virgolette `"`, oppure usa il comando dell'editor per commentare una riga, **Allora** l'editor chiude automaticamente il delimitatore o inserisce/rimuove `//` correttamente.

---

### Storia Utente 2 - Ricevere diagnostica didattica in tempo reale dall'unico nucleo (Priorità: P1)

Mentre scrive codice `.calvino`, lo studente commette un errore lessicale, sintattico o di tipo (ad esempio assegna un testo a una variabile di tipo `numero`, riassegna una `costante` o sbaglia il nome di una funzione). Senza dover lanciare il programma da terminale, vede immediatamente la sottolineatura esattamente sul punto interessato e legge la spiegazione completa in italiano con il suggerimento di correzione prodotto dallo stesso nucleo usato da CLI e console web.

**Perché questa priorità**: Portare la diagnostica didattica dell'unico nucleo direttamente nell'editor accelera enormemente l'apprendimento e garantisce comportamento identico in tutte e tre le interfacce (Principio III).

**Verifica Indipendente**: Si verifica analizzando documenti `.calvino` validi e con errori lessicali, sintattici e di tipo tramite il servizio diagnostico dell'estensione, verificando corrispondenza esatta di riga, colonna, lunghezza, spiegazione e suggerimento rispetto al nucleo unico e scomparsa delle segnalazioni una volta corretto il codice.

**Scenari di Accettazione**:

1. **Dato** un file `.calvino` aperto con un errore di sintassi o di tipo (es. `costante eta: numero = "ventidue"`), **Quando** l'utente apre o modifica il file, **Allora** l'editor mostra una segnalazione di errore esattamente sulla riga e colonna indicate dal nucleo, con la spiegazione in italiano (`Cosa è successo`) e il suggerimento (`Suggerimento`).
2. **Dato** un file `.calvino` con un errore segnalato, **Quando** l'utente corregge il codice rendendolo valido, **Allora** la segnalazione scompare automaticamente.
3. **Dato** un file `.calvino` privo di errori (come ciascuno dei 18 esempi di serie), **Quando** viene verificato dall'estensione, **Allora** non viene segnalato alcun falso positivo.
4. **Dato** l'utente che chiude un file `.calvino`, **Quando** la scheda viene chiusa, **Allora** le eventuali segnalazioni diagnostiche di quel documento vengono rimosse ordinatamente.

---

### Storia Utente 3 - Usare completamento automatico, guida al passaggio del mouse e frammenti in italiano (Priorità: P1)

Uno studente alle prime armi non ricorda a memoria il nome esatto di una funzione di `Grafica`, `Agenti` o `Matematica`, oppure la sintassi di un ciclo `per`. Digitando `Grafica.` o `Agenti.` vede subito l'elenco in italiano delle funzioni disponibili con spiegazione breve; passando il cursore sopra una funzione o una parola chiave legge una guida sintetica in italiano; usando i frammenti pronti può inserire in un attimo strutture complete come `funzione`, `per`, una tela grafica o un mondo ad agenti.

**Perché questa priorità**: Elimina la necessità di consultare continuamente manuali esterni e rende esplorabili tutte le librerie italiane direttamente mentre si scrive codice.

**Verifica Indipendente**: Si verifica interrogando i servizi di completamento automatico, guida al passaggio del mouse e catalogo frammenti su posizioni rappresentative di un file `.calvino` (contesto generale, dopo `Matematica.`, `Grafica.`, `Agenti.`, e su parole chiave/funzioni), accertando accuratezza e italianità integrale.

**Scenari di Accettazione**:

1. **Dato** il cursore subito dopo `Grafica.`, `Agenti.` o `Matematica.`, **Quando** viene richiesto il completamento automatico, **Allora** vengono proposti esclusivamente i membri validi di quella libreria, ciascuno con firma e breve descrizione didattica in italiano.
2. **Dato** il cursore in un punto generico del codice, **Quando** viene richiesto il completamento automatico, **Allora** vengono suggeriti parole chiave italiane, tipi predefiniti, funzioni globali (`stampa`, `inTesto`, `intervallo`, ecc.) e nomi delle librerie (`Matematica`, `Grafica`, `Agenti`).
3. **Dato** il puntatore fermo sopra una parola chiave, un tipo o una chiamata come `Agenti.diffondi` o `Grafica.cerchio`, **Quando** l'editor richiede la scheda informativa al passaggio del mouse, **Allora** viene mostrata una spiegazione chiara e concisa in italiano comprensibile a un principiante.
4. **Dato** l'utente che vuole iniziare rapidamente una funzione, un ciclo, una tela grafica o una simulazione ad agenti, **Quando** usa i frammenti pronti dell'estensione, **Allora** viene inserito uno scheletro valido e commentato interamente in italiano.

---

### Storia Utente 4 - Eseguire programmi ed esplorare gli esempi di serie da Visual Studio Code (Priorità: P2)

L'utente vuole eseguire subito il file `.calvino` che sta scrivendo oppure aprire uno degli esempi della raccolta ufficiale (Matematica, Informatica, Fisica, Biologia, Cosmicomiche) direttamente da Visual Studio Code, senza dover cambiare finestra.

**Perché questa priorità**: Chiude il ciclo scrivere → verificare → eseguire → imparare dagli esempi direttamente dentro l'editor.

**Verifica Indipendente**: Si verifica invocando i comandi dell'estensione su documenti validi, su documenti con errori a tempo di esecuzione, su programmi grafici/ad agenti e sul selettore del catalogo esempi, controllando output, messaggi di errore e apertura del sorgente scelto.

**Scenari di Accettazione**:

1. **Dato** un file `.calvino` attivo nell'editor, **Quando** l'utente avvia il comando `Calvino: Esegui file corrente` (dalla palette comandi o dal pulsante dedicato nella barra del titolo dell'editor), **Allora** il programma viene eseguito dal nucleo unico e le stampe (e l'eventuale risultato) appaiono nel pannello di output dedicato `Calvino`.
2. **Dato** un file `.calvino` che contiene un errore a tempo di esecuzione (es. divisione per zero o limite ciclo infinito), **Quando** l'utente lo esegue, **Allora** l'errore didattico completo in italiano viene mostrato chiaramente nel pannello `Calvino` senza far bloccare l'editor.
3. **Dato** un file `.calvino` che utilizza `Grafica` o `Agenti`, **Quando** l'utente lo esegue da Visual Studio Code, **Allora** il programma completa l'esecuzione mostrando il proprio output testuale insieme alla nota in italiano che ricorda di usare la console web di Calvino per la visualizzazione interattiva di tela o simulazione.
4. **Dato** l'utente che avvia il comando `Calvino: Apri un esempio`, **Quando** sceglie un esempio dall'elenco organizzato per categoria (inclusa *Cosmicomiche* con il solo riferimento essenziale e l'idea scientifica originale), **Allora** si apre un nuovo documento `.calvino` precompilato con il codice sorgente completo di quell'esempio, subito pronto per essere modificato o eseguito.

---

### Storia Utente 5 - Condivisione del nucleo unico, verificabilità automatica e integrità del sito legacy (Priorità: P1)

Chi mantiene il progetto vuole che l'estensione riutilizzi direttamente il nucleo unico di Calvino (incluso il catalogo dei 18 esempi), sia coperta da test automatici rapidi e affidabili e rispetti integralmente tutti i vincoli costituzionali (italiano integrale, diritto d'autore e zero modifiche al sito legacy).

**Perché questa priorità**: Garantisce conformità ai Principi I, III, V, VI e VII e assicura che ogni futura evoluzione del nucleo si rifletta automaticamente nell'estensione senza duplicazione.

**Verifica Indipendente**: Si verifica eseguendo la suite automatica del progetto (compilazione, controllo dei tipi, test dell'estensione e tutti i test delle Tappe 1–5) e controllando l'integrità dei file del sito storico.

**Scenari di Accettazione**:

1. **Dato** l'estensione completata, **Quando** viene analizzata la sua architettura, **Allora** tutta la verifica del codice, l'esecuzione, la formattazione diagnostica e il catalogo degli esempi provengono direttamente dal nucleo unico senza duplicazioni.
2. **Dato** la suite di test automatica, **Quando** viene eseguita, **Allora** verifica automaticamente diagnostica, completamento, schede al passaggio del mouse, esecuzione, comandi, grammatica di evidenziazione, frammenti e conformità italiana/diritto d'autore con il 100% di esiti positivi.
3. **Dato** il completamento della Tappa 6, **Quando** si ispezionano i file del sito storico e l'archivio scaricabile, **Allora** nessuno di essi risulta modificato o rimosso.

---

### Casi Limite

- **Comando eseguito senza un file `.calvino` attivo**: se l'utente invoca `Calvino: Esegui file corrente` o `Calvino: Verifica file corrente` su una scheda vuota o su un file di un altro linguaggio, l'estensione mostra un avviso chiaro in italiano spiegando che occorre aprire un file `.calvino`.
- **File `.calvino` non ancora salvato su disco (documento senza titolo)**: l'esecuzione e la diagnostica devono funzionare comunque sul contenuto corrente in memoria nell'editor, senza obbligare l'utente a salvare prima il file.
- **File con ciclo infinito**: l'esecuzione da Visual Studio Code deve rispettare il limite di sicurezza dell'interprete, arrestando l'esecuzione con il messaggio didattico italiano invece di bloccare l'editor.
- **Completamento dentro commenti o stringhe**: digitare `Grafica.` dentro un commento non deve produrre errori; il completamento di libreria deve attivarsi in modo mirato e sicuro senza sollevare eccezioni su documenti parziali o malformati.
- **Etichette e comandi dell'estensione**: tutti i titoli di comandi, descrizioni, categorie, snippet e messaggi informativi esposti nell'interfaccia di Visual Studio Code devono essere in italiano chiaro.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

- **FR-001**: L'estensione DEVE registrare il linguaggio `calvino` associato automaticamente all'estensione file `.calvino`, con configurazione completa dell'editor (commenti `//` e `/* ... */`, coppie automatiche di parentesi e virgolette, chiusura automatica e ripiegamento blocchi).
- **FR-002**: L'estensione DEVE fornire una grammatica di evidenziazione della sintassi completa per tutti i costrutti di Calvino: parole chiave italiane di controllo e dichiarazione, operatori logici testuali (`e`, `o`, `non`), letterali (`vero`, `falso`, `nullo`), tipi predefiniti (`numero`, `testo`, `booleano`, `vuoto`, `qualsiasi`, `Lista`, `Agente`, `Cella`), librerie integrate (`Matematica`, `Grafica`, `Agenti`) e funzioni globali, commenti, stringhe e numeri.
- **FR-003**: L'estensione DEVE analizzare i file `.calvino` aperti e modificati usando direttamente il nucleo unico di Calvino (senza duplicare analisi lessicale, sintattica o controllo dei tipi) e pubblicare diagnostiche con riga, colonna, intervallo esatto, spiegazione (`Cosa è successo`) e suggerimento (`Suggerimento`) interamente in italiano.
- **FR-004**: L'estensione DEVE aggiornare la diagnostica in modo reattivo su apertura, modifica (con breve attesa di digitazione) e salvataggio, e ripulire le segnalazioni alla chiusura del documento.
- **FR-005**: L'estensione DEVE offrire il completamento automatico in italiano per parole chiave, tipi, funzioni globali e per tutti i membri delle librerie `Matematica`, `Grafica` e `Agenti` (attivato automaticamente anche dopo `.`), ciascuno accompagnato da firma e spiegazione didattica in italiano.
- **FR-006**: L'estensione DEVE offrire schede informative al passaggio del mouse (hover) in italiano per parole chiave, tipi, funzioni globali e funzioni di `Matematica`, `Grafica` e `Agenti`.
- **FR-007**: L'estensione DEVE includere almeno 8 frammenti pronti (snippet) in italiano per i costrutti più usati del linguaggio e delle librerie (`funzione`, `se`, `se-altrimenti`, `per`, `per-di`, `mentre`, `tela` grafica, `mondo` ad agenti).
- **FR-008**: L'estensione DEVE esporre almeno tre comandi interamente in italiano:
  - `Calvino: Esegui file corrente` (con pulsante rapido sulla barra del titolo dell'editor per i file `.calvino`),
  - `Calvino: Verifica file corrente`,
  - `Calvino: Apri un esempio` (collegato direttamente al catalogo dei 18 esempi della Tappa 5).
- **FR-009**: L'esecuzione di un programma da Visual Studio Code DEVE avvenire tramite il nucleo unico, mostrare le stampe e l'eventuale valore di ritorno in un pannello di output dedicato `Calvino`, mostrare eventuali errori didattici in italiano (inclusa la protezione contro cicli infiniti) e segnalare in italiano l'uso delle librerie `Grafica` o `Agenti`.
- **FR-010**: L'estensione DEVE essere interamente in italiano in ogni elemento rivolto all'utente (nome, descrizione, comandi, messaggi, completamenti, hover, snippet e documentazione d'uso) e rispettare integralmente il Principio VI (zero citazioni, parafrasi o immagini vietate delle opere di Italo Calvino).
- **FR-011**: Tutte le logiche applicative dell'estensione (mappatura diagnostiche, completamento, hover, esecuzione, selezione esempi, validità di grammatica/snippet/manifesto) DEVONO essere coperte da test automatici eseguiti nella suite del repository.
- **FR-012**: La Tappa 6 NON DEVE introdurre regressioni sulle Tappe 1–5 né modificare o rimuovere alcun file del sito legacy o l'archivio storico scaricabile.

### Entità Chiave

- **Documento Calvino**: Un file `.calvino` aperto nell'editor (salvato su disco o ancora senza titolo in memoria), caratterizzato da identificatore/nome, testo sorgente e versione.
- **Segnalazione Diagnostica Editor**: La proiezione in formato editor di una diagnostica prodotta dal nucleo unico, con intervallo esatto (riga e colonna di inizio/fine), gravità, codice errore, descrizione (`Cosa è successo`) e suggerimento (`Suggerimento`).
- **Voce di Assistenza Linguistica**: Un elemento documentato in italiano del catalogo di assistenza (parola chiave, tipo, funzione globale o membro di `Matematica`, `Grafica`, `Agenti`) contenente nome, categoria, firma, spiegazione per principianti ed eventuale frammento d'uso, condiviso tra completamento automatico e guida al passaggio del mouse.
- **Risultato Esecuzione Editor**: L'esito dell'esecuzione di un documento dal comando dell'editor, comprendente righe stampate, eventuale valore finale, diagnostiche di errore ed eventuali avvisi sull'uso di `Grafica` o `Agenti`.

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Il 100% dei 18 esempi della raccolta ufficiale (Tappa 5) aperto tramite il servizio diagnostico dell'estensione produce **0 segnalazioni di errore** (zero falsi positivi), e il 100% dei casi di errore di prova produce la segnalazione attesa alla riga e colonna esatte con spiegazione e suggerimento in italiano.
- **SC-002**: Il completamento automatico e la guida al passaggio del mouse coprono il 100% delle parole chiave italiane, dei tipi predefiniti, delle funzioni globali e dei membri documentati di `Matematica`, `Grafica` e `Agenti`, tutti descritti interamente in italiano.
- **SC-003**: Un utente può aprire uno qualsiasi dei 18 esempi di serie o eseguire il file `.calvino` corrente in al massimo 2 azioni dall'editor, ricevendo il risultato nel pannello `Calvino` in meno di 1 secondo per i programmi didattici standard.
- **SC-004**: L'audit di italianità e diritto d'autore su manifesto, grammatica, snippet, comandi, descrizioni e documentazione dell'estensione riporta **0 violazioni**.
- **SC-005**: Il 100% dei test automatici del monorepo (nuovi test dell'estensione + tutti i 199 test preesistenti delle Tappe 1–5) supera la verifica senza regressioni, e il sito storico risulta intatto senza alcuna modifica.

## Ipotesi e Confini di Ambito

- **Visualizzazione grafica e simulazioni ad agenti in VS Code**: Come stabilito dalla roadmap del progetto, la resa interattiva completa di `Grafica` e `Agenti` vive nella console web; nella Tappa 6 il comando `Calvino: Esegui file corrente` esegue i programmi in modalità deterministica tramite il nucleo unico (mostrando stampe e riepiloghi nel pannello di output `Calvino` e invitando in italiano ad aprire la console web per la visualizzazione interattiva).
- **Pubblicazione sul Marketplace**: La Tappa 6 produce il pacchetto dell'estensione completo, compilabile, testato e pronto per l'installazione locale o il confezionamento; la pubblicazione effettiva sul Visual Studio Marketplace (che richiede account e credenziali dell'autore) resta fuori ambito di questa tappa.
- **Documentazione di installazione locale**: L'estensione include una breve guida in italiano su come provarla e installarla in Visual Studio Code, mentre il tutorial completo e il sito pubblico restano nella Tappa 7.
- **Testabilità senza finestra grafica**: La logica dell'estensione è progettata in modo modulare e disaccoppiato dall'ambiente grafico di Visual Studio Code così da poter essere verificata interamente nella suite di test automatica standard del repository.
