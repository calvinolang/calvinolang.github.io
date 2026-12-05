# Specifica Funzionale: Nuovo Sito Web di Calvino — `calvinolang.github.io` (Tappa 7)

**Branch Funzionalità**: `007-nuovo-sito-web`

**Creato**: 2026-12-05

**Stato**: Bozza

**Input**: Descrizione utente: "Tappa 7 di docs/visione.md: nuovo sito web pubblico di Calvino su calvinolang.github.io con tutorial progressivo, riferimento della sintassi e delle librerie, galleria interattiva dei 18 esempi (matematica, informatica, fisica, biologia e Cosmicomiche) e console web interattiva integrata, in sostituzione completa del sito della versione Groovy del 2015; sostituzione del vecchio logo con la nuova icona trasparente ricavata da ~/Downloads/calvino.jpeg; prosa interamente originale in italiano ispirata allo stile limpido, leggero, rapido ed esatto di Italo Calvino nel pieno rispetto del diritto d'autore."

## Scenari Utente e Verifica *(obbligatorio)*

### Storia Utente 1 - Scoprire Calvino sul nuovo sito con il nuovo logo e prosa italiana chiara ed elegante (Priorità: P1)

Un visitatore — studente, insegnante o curioso — apre `calvinolang.github.io`. Viene accolto da una pagina nitida e leggera con il nuovo logo trasparente del progetto, un'introduzione scritta in un italiano originale, esatto e vivace (ispirato a leggerezza, precisione e curiosità scientifica, senza citare né parafrasare opere protette) e una navigazione immediata verso Console, Tutorial, Sintassi, Esempi e Strumenti.

**Perché questa priorità**: La pagina iniziale è il volto pubblico definitivo di Calvino 2.0 su GitHub Pages e sostituisce il vecchio sito del 2015.

**Verifica Indipendente**: Si verifica aprendo il sito compilato su schermi desktop e mobili, controllando la presenza del nuovo logo trasparente, la navigazione completa tra tutte le sezioni, l'assenza del vecchio logo e dei vecchi contenuti Groovy e la qualità linguistica interamente italiana.

**Scenari di Accettazione**:

1. **Dato** un utente che apre la pagina principale di `calvinolang.github.io`, **Quando** la pagina viene caricata, **Allora** visualizza il nuovo logo a sfondo trasparente (derivato dall'immagine fornita dall'utente), una presentazione originale in italiano dallo stile limpido e geometrico e una barra di navigazione con collegamenti funzionanti a `Console`, `Tutorial`, `Sintassi`, `Esempi` e `Strumenti`.
2. **Dato** un utente su smartphone, tablet o monitor desktop, **Quando** consulta il sito, **Allora** l'impaginazione si adatta senza tagli orizzontali né sovrapposizioni e mantiene piena leggibilità.
3. **Dato** il piè di pagina del sito, **Quando** viene letto dall'utente, **Allora** chiarisce con sobrietà che Calvino è un progetto educativo indipendente che rende omaggio allo scrittore senza affiliazione né patrocinio da parte degli eredi o degli editori.

---

### Storia Utente 2 - Programmare subito nella console web integrata e provare gli esempi con un clic (Priorità: P1)

Il visitatore vuole provare il linguaggio immediatamente, senza installare nulla. Scorre alla sezione della console web integrata (oppure clicca «Prova in console» da una lezione del tutorial o da una scheda della galleria esempi) e vede il codice eseguirsi dal vivo nel browser con lo stesso interprete, la stessa grafica 2D e le stesse simulazioni ad agenti della console standalone.

**Perché questa priorità**: Provare Calvino dal vivo nel browser in meno di 10 secondi è la promessa centrale del progetto educativo.

**Verifica Indipendente**: Si verifica interagendo con la console montata nella pagina, eseguendo codice libero, cliccando «Prova in console» da un esempio del tutorial e da esempi testuali, grafici e ad agenti della galleria, e verificando il funzionamento di `/salva`, `/carica`, `/esempi` e dei pannelli grafico e simulazione.

**Scenari di Accettazione**:

1. **Dato** la pagina del sito aperta, **Quando** l'utente digita codice Calvino nella console web integrata (es. `2 + 2` o un programma con `Grafica` o `Agenti`), **Allora** ottiene immediatamente il risultato, il disegno sulla tela o la simulazione ad agenti animata.
2. **Dato** una lezione del tutorial o una scheda della galleria esempi, **Quando** l'utente clicca il pulsante `Prova in console`, **Allora** il codice viene caricato ed eseguito subito nella console web integrata, azzerando ordinatamente l'eventuale stato precedente e portando la console in vista.
3. **Dato** un programma eseguito nella console del sito, **Quando** l'utente esegue `/salva`, **Allora** può scaricare il file `.calvino` sul proprio computer e ricaricarlo in seguito con `/carica` o trascinandolo sulla console.

---

### Storia Utente 3 - Imparare con il tutorial progressivo e consultare la guida completa alla sintassi (Priorità: P1)

Un principiante assoluto vuole imparare Calvino passo dopo passo; uno studente più esperto vuole consultare rapidamente una parola chiave, un tipo o una funzione di `Matematica`, `Grafica` o `Agenti`. Entrambi trovano nella pagina un tutorial guidato in brevi tappe eseguibili e un riferimento ordinato e chiaro della sintassi e delle librerie in italiano.

**Perché questa priorità**: Tutorial e descrizione completa della sintassi sono esplicitamente richiesti dagli obiettivi del sito (Obiettivo 7 di `docs/visione.md`).

**Verifica Indipendente**: Si verifica ispezionando tutte le lezioni del tutorial (ciascuna con codice valido eseguibile senza errori dal nucleo unico) e verificando che la sezione Sintassi documenti tutte le parole chiave italiane, i tipi, gli operatori, l'esclusione delle classi e le tre librerie integrate (`Matematica`, `Grafica`, `Agenti`).

**Scenari di Accettazione**:

1. **Dato** la sezione `Tutorial`, **Quando** l'utente legge le tappe progressive (almeno 7 lezioni: primi passi, nomi e tipi, decisioni, cicli, funzioni, liste e oggetti, disegni con `Grafica`, mondi con `Agenti`), **Allora** ogni lezione presenta una spiegazione concisa in italiano e un blocco di codice valido con pulsante `Prova in console`.
2. **Dato** la sezione `Sintassi`, **Quando** l'utente consulta le schede di riferimento, **Allora** trova in italiano tutte le parole chiave, i tipi (`numero`, `testo`, `booleano`, `vuoto`, `qualsiasi`, `Lista`, `Agente`, `Cella`), gli operatori (`e`, `o`, `non`), le funzioni globali, le librerie `Matematica`, `Grafica` (con la tavolozza dei colori italiani) e `Agenti`, oltre alla nota chiara sul perché le classi non fanno parte del linguaggio.
3. **Dato** tutti i blocchi di codice di esempio presenti nel tutorial, **Quando** vengono verificati automaticamente dal nucleo di Calvino, **Allora** il 100% risulta sintatticamente e tipologicamente valido ed eseguibile senza errori.

---

### Storia Utente 4 - Esplorare e filtrare la galleria interattiva dei 18 esempi e la sezione *Cosmicomiche* (Priorità: P1)

Uno studente o un insegnante esplora la galleria completa degli esempi di serie, filtrandoli per materia (`Tutti`, `Matematica`, `Informatica`, `Fisica`, `Biologia`, `Cosmicomiche`), leggendo descrizione e codice commentato in italiano, e avviando qualunque esempio nella console con un clic.

**Perché questa priorità**: Valorizza visivamente l'intera raccolta della Tappa 5 e dimostra in modo immediato la ricchezza interdisciplinare di Calvino.

**Verifica Indipendente**: Si verifica filtrando tutte e 5 le categorie nella galleria, ispezionando le schede (incluso il riferimento essenziale e l'idea scientifica originale nelle *Cosmicomiche*), espandendo il codice sorgente e cliccando `Prova in console` su esempi di testo, grafica e agenti.

**Scenari di Accettazione**:

1. **Dato** la sezione `Esempi`, **Quando** l'utente seleziona un filtro di categoria (`Tutti`, `Matematica`, `Informatica`, `Fisica`, `Biologia`, `Cosmicomiche`), **Allora** vengono mostrate esattamente le schede corrispondenti, con titolo, livello, modalità (`testo`, `grafica`, `agenti`), descrizione didattica e pulsante `Prova in console`.
2. **Dato** il filtro `Cosmicomiche`, **Quando** l'utente esamina le 5 schede, **Allora** ciascuna cita solo il titolo del racconto e del libro e spiega con parole originali l'idea scientifica alla base del programma, senza alcuna citazione testuale né immagine vietata.
3. **Dato** una scheda qualsiasi della galleria, **Quando** l'utente apre l'anteprima del codice, **Allora** può leggere il sorgente `.calvino` completo esattamente identico a quello del catalogo condiviso.

---

### Storia Utente 5 - Sostituire definitivamente il sito Groovy del 2015, documentare CLI/VS Code e verificare tutto automaticamente (Priorità: P1)

Con il completamento della Tappa 7, il nuovo sito web sostituisce in modo pulito e definitivo la vecchia pagina del 2015 e gli artefatti Groovy obsoleti alla radice del repository `calvinolang.github.io`, offrendo anche istruzioni chiare per la riga di comando e il plugin Visual Studio Code e garantendo che ogni pagina, esempio del tutorial e test del progetto superi la verifica automatica.

**Perché questa priorità**: Completa la transizione definita dal Principio VII ("fino al completamento della Tappa 7") e rende il repository immediatamente pronto per la pubblicazione su GitHub Pages.

**Verifica Indipendente**: Si verifica che il sito costruito sia presente alla radice pronto per GitHub Pages (`index.html` e risorse generate), che i file obsoleti del sito 2015 e della versione Groovy siano rimossi, che `README.md` rifletta la nuova versione e che l'intera suite di test del monorepo passi al 100%.

**Scenari di Accettazione**:

1. **Dato** la sezione `Strumenti` del sito, **Quando** l'utente la consulta, **Allora** trova istruzioni chiare in italiano per eseguire Calvino da riga di comando (`calvino`) e per installare/provare il plugin di Visual Studio Code.
2. **Dato** la radice del repository al termine della Tappa 7, **Quando** viene ispezionata per la pubblicazione su GitHub Pages, **Allora** contiene il nuovo `index.html` e le sole risorse statiche necessarie del nuovo sito (senza i vecchi file del sito Groovy 2015 né `Calvino.groovy` né `calvino.zip` né `calvino.pdf`).
3. **Dato** la suite di test automatici del progetto, **Quando** viene eseguita, **Allora** verifica il nuovo sito (struttura, logo, filtri galleria, tutti i 18 esempi, validità di tutti gli esempi del tutorial, interazione «Prova in console», italianità e diritto d'autore) insieme a tutti i test delle Tappe 1–6 con 0 fallimenti.

---

### Casi Limite

- **Percorsi relativi su GitHub Pages**: tutte le risorse statiche del sito pubblicato alla radice (fogli di stile, script, chunk asincrono della grafica, icona/logo PNG) devono usare percorsi relativi validi così da funzionare sia su `https://calvinolang.github.io/` sia in anteprima locale da qualunque sottocartella.
- **Caricamento leggero iniziale**: la libreria grafica per la resa su tela deve restare caricata su richiesta solo quando l'utente esegue un programma con `Grafica` o `Agenti`, mantenendo rapido il primo caricamento della pagina.
- **Sicurezza del rendering**: tutti i testi dinamici della galleria, del tutorial e della console devono essere inseriti nel documento come puro testo senza mai interpretare codice HTML arbitrario proveniente dai sorgenti.
- **Accessibilità da tastiera**: menu di navigazione, filtri della galleria, schede codice espandibili e pulsanti `Prova in console` devono essere utilizzabili anche solo da tastiera con etichette accessibili in italiano.
- **Coerenza dello stile letterario**: la prosa del sito può ispirarsi alla limpidezza, esattezza, leggerezza e curiosità combinatoria tipiche della tradizione letteraria calviniana, ma deve rimanere al 100% scrittura originale senza mai imitare o parafrasare passi di racconti specifici.

## Requisiti *(obbligatorio)*

### Requisiti Funzionali

- **FR-001**: Il sito web pubblico alla radice di `calvinolang.github.io` DEVE sostituire integralmente il vecchio sito del 2015, presentando il nuovo logo trasparente (generato dall'immagine fornita dall'utente) nell'intestazione, nell'apertura principale e come icona della scheda del browser.
- **FR-002**: Tutti i testi del sito (titoli, introduzione, tutorial, guida sintassi, galleria, strumenti, pulsanti, etichette di accessibilità e piè di pagina) DEVONO essere scritti interamente in italiano originale, con tono limpido, preciso, leggero e adatto a studenti e curiosi, privo di gergo inglese non necessario.
- **FR-003**: Il sito DEVE rispettare integralmente il diritto d'autore (Principio VI): zero brani, citazioni testuali o parafrasi ravvicinate delle opere di Italo Calvino, nessuna copertina o fotografia dell'autore o delle opere, e una nota chiara nel piè di pagina che dichiara la natura indipendente dell'omaggio.
- **FR-004**: Il sito DEVE integrare direttamente la console web completa di Calvino (condividendo senza duplicazioni lo stesso nucleo interprete, la stessa libreria `Grafica` con caricamento su richiesta e la stessa libreria `Agenti`).
- **FR-005**: Il sito DEVE includere una sezione **Tutorial** composta da almeno 7 lezioni progressive in italiano (primi passi, nomi e tipi, condizioni, cicli, funzioni, liste e oggetti, grafica 2D, simulazioni ad agenti), ciascuna dotata di codice sorgente valido e di un pulsante `Prova in console` che esegue subito quel codice nella console integrata.
- **FR-006**: Il sito DEVE includere una sezione **Sintassi e Librerie** completa in italiano che documenta parole chiave, tipi, operatori, funzioni globali, `Matematica`, `Grafica` (con elenco dei colori italiani), `Agenti` e la scelta didattica di escludere le classi.
- **FR-007**: Il sito DEVE includere una sezione **Esempi** alimentata direttamente dal catalogo condiviso dei 18 esempi (Tappa 5, zero duplicazioni), con filtri funzionanti per categoria (`Tutti`, `Matematica`, `Informatica`, `Fisica`, `Biologia`, `Cosmicomiche`), codice sorgente ispezionabile, riferimento essenziale per le *Cosmicomiche* e pulsante `Prova in console` su ogni scheda.
- **FR-008**: Il sito DEVE includere una sezione **Strumenti** in italiano dedicata all'uso da riga di comando (`calvino`) e all'estensione per Visual Studio Code (Tappa 6).
- **FR-009**: Il sito DEVE essere completamente responsivo (desktop, tablet, smartphone) e navigabile anche da tastiera.
- **FR-010**: Al completamento della Tappa 7 DEVONO essere rimossi i file obsoleti del sito del 2015 e della versione Groovy (`Webviewer-1.html`, `Calvino.groovy`, `calvino.zip`, `calvino.pdf`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`), pubblicando alla radice il nuovo `index.html` e le risorse statiche compilate pronte per GitHub Pages, e aggiornando `README.md` alla nuova versione di Calvino.
- **FR-011**: La suite di test automatici del repository DEVE verificare: la validità di tutti gli snippet del tutorial tramite il nucleo unico, il montaggio e le interazioni del sito (filtri galleria, clic su `Prova in console`, presenza del nuovo logo e di tutte le sezioni), la presenza del sito pubblicato pronto per GitHub Pages e la conformità ai Principi I e VI.
- **FR-012**: La Tappa 7 NON DEVE introdurre regressioni sulle Tappe 1–6 (nucleo, CLI, console web, grafica, agenti, 18 esempi, plugin VS Code).

### Entità Chiave

- **Lezione del Tutorial**: Tappa didattica ordinata composta da numero, titolo, breve spiegazione in stile limpido e concreto, codice Calvino verificato e nota su cosa osservare provandolo in console.
- **Voce di Riferimento Sintassi**: Riga strutturata della guida rapida (costrutto/funzione, firma o forma in italiano, breve descrizione ed esempio sintetico).
- **Scheda Galleria Esempio**: Proiezione visuale nella pagina di un `EsempioDidattico` del catalogo condiviso (titolo, categoria, livello, modalità, descrizione, eventuale riferimento *Cosmicomiche*, sorgente espandibile e azione `Prova in console`).
- **Sito Pubblicato (`calvinolang.github.io`)**: L'insieme statico compilato alla radice del repository (`index.html` e relative risorse statiche) servito direttamente da GitHub Pages.

## Criteri di Successo *(obbligatorio)*

### Risultati Misurabili

- **SC-001**: Il 100% delle lezioni del tutorial (almeno 7) e il 100% dei 18 esempi della galleria è valido e si esegue senza errori nel nucleo unico di Calvino, avviandosi nella console integrata del sito con 1 solo clic (`Prova in console`).
- **SC-002**: Tutte le 5 categorie di esempi (`Matematica`, `Informatica`, `Fisica`, `Biologia`, `Cosmicomiche`) sono filtrabili nella galleria e mostrano complessivamente tutti i 18 esempi provenienti dall'unica fonte condivisa.
- **SC-003**: Il nuovo logo trasparente è visibile sul sito e nella console web, mentre il vecchio sito Groovy del 2015 e i suoi artefatti (`Calvino.groovy`, `calvino.zip`, `calvino.pdf`, ecc.) risultano integralmente sostituiti dalla build statica pronta per GitHub Pages.
- **SC-004**: L'audit di italianità (Principio I) e di conformità al diritto d'autore (Principio VI) su tutti i testi del sito e del `README.md` riporta **0 violazioni**.
- **SC-005**: Il 100% della suite di test automatici del monorepo (nuovi test del sito + tutti i test delle Tappe 1–6) passa senza errori né regressioni.

## Ipotesi e Confini di Ambito

- **Pubblicazione GitHub Pages dalla radice del branch**: Poiché `calvinolang.github.io` è un sito utente/organizzazione GitHub Pages servito tradizionalmente dalla radice del repository (`index.html`), il comando di build del sito produce gli artefatti statici puliti pronti alla radice (`index.html` + `assets/`), mantenendo i sorgenti puliti dentro il workspace dedicato del monorepo.
- **Logo/mascotte originale**: Il nuovo logo trasparente ricavato dall'immagine fornita direttamente dall'utente sostituisce il vecchio logo del 2015 come mascotte originale del progetto.
- **Stile letterario senza citazioni**: La prosa del sito richiama per tono chiarezza, leggerezza, esattezza e gusto per le mappe e le geometrie, ma ogni frase è scritta ex novo senza mai citare o parafrasare opere di Italo Calvino.
- **Eseguibilità offline/statica**: Il sito è 100% statico lato client (nessun server backend richiesto): l'intero interprete, la grafica e le simulazioni ad agenti girano localmente nel browser del visitatore.
