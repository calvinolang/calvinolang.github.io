# Costituzione del progetto Calvino

## Principi Fondamentali

### I. Italiano Integrale e Diagnostica Didattica

Ogni elemento esposto a chi usa Calvino DEVE essere interamente in italiano: parole chiave, tipi,
nomi e funzioni delle librerie, messaggi di errore, interfaccia della console (riga di comando e
web), esempi, documentazione, sito web e plugin per Visual Studio Code. Chi programma in Calvino
NON DEVE avere bisogno di conoscere l'inglese tecnico.

Ogni messaggio di errore (lessicale, sintattico, di tipo o a tempo di esecuzione, incluse le
librerie integrate) DEVE sempre indicare tre informazioni in un italiano semplice e adatto ai
principianti:

- **dove** si è verificato il problema (riga e colonna esatte);
- **cosa** è successo;
- **come** correggerlo, con un suggerimento concreto e comprensibile.

*Razionale*: Calvino è pensato per studenti, insegnanti e curiosi alle prime armi. Eliminare la
barriera linguistica e offrire errori chiari e azionabili rende la programmazione accessibile fin
dal primo programma.

### II. Sottoinsieme Procedurale e Funzionale di TypeScript

Calvino DEVE corrispondere alla parte procedurale e funzionale di TypeScript, con parole chiave e
tipi espressi in italiano.

La programmazione orientata agli oggetti basata su classi — in particolare classi (`class`),
ereditarietà, `this` e `new` — DEVE essere esclusa dal linguaggio.

*Razionale*: Aderire a un sottoinsieme coerente e tipizzato di TypeScript offre una semantica
moderna, chiara e trasferibile ad altri linguaggi, evitando la complessità didattica iniziale del
modello a classi ed ereditarietà.

### III. Unico Nucleo dell'Interprete

DEVE esistere un unico nucleo dell'interprete (analisi lessicale, parsing, controllo dei tipi,
valutazione, diagnostica e runtime condiviso) utilizzato senza duplicazione dalla riga di comando,
dalla console web e dal plugin per Visual Studio Code.

Nessuna funzionalità del linguaggio, regola semantica o messaggio di errore PUÒ esistere in una
sola delle tre interfacce.

*Razionale*: Condividere un solo nucleo garantisce comportamento identico in ogni ambiente d'uso,
previene divergenze tra CLI, web e IDE e semplifica manutenzione e verifica.

### IV. Didattica Prima delle Prestazioni

In ogni scelta di progettazione e implementazione, la chiarezza concettuale, la leggibilità dei
risultati e la prevedibilità del comportamento DEVONO prevalere sulla velocità di esecuzione.

Ottimizzazioni che rendono il comportamento meno trasparente, complicano il codice dell'interprete
o degradano la qualità della diagnostica NON DEVONO essere introdotte.

*Razionale*: Lo scopo primario di Calvino è l'apprendimento della programmazione; un interprete
semplice, trasparente e deterministico ha più valore didattico di uno più rapido ma opaco.

### V. Verifica Basata su Esempi e Messaggi di Errore

Ogni funzionalità del linguaggio e delle librerie DEVE essere coperta da test automatici basati su
programmi Calvino di esempio e relativo output atteso. La suite di test DEVE includere
esplicitamente casi di errore e verificare i messaggi prodotti (riga, colonna, descrizione e
suggerimento di correzione).

Tutti i programmi di esempio inclusi nel progetto (matematica, informatica, fisica, biologia e
*Cosmicomiche*) DEVONO essere eseguiti automaticamente all'interno della suite di test.

*Razionale*: Gli esempi e i messaggi di errore costituiscono il cuore dell'esperienza didattica.
Eseguirli sistematicamente nei test previene regressioni e garantisce che esempi e documentazione
restino sempre coerenti con l'interprete.

### VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)

Le opere di Italo Calvino sono protette dal diritto d'autore. Il progetto le omaggia e ne trae
ispirazione rispettando integralmente i seguenti vincoli:

- NON DEVE comparire alcun brano delle opere di Italo Calvino — né citazioni testuali né parafrasi
  ravvicinate — nel codice sorgente, nei commenti, nei test, negli esempi, nella documentazione o
  nel sito;
- sono consentiti esclusivamente titoli dei racconti e dei libri, riferimenti bibliografici
  essenziali e descrizioni scritte interamente con parole nostre delle idee scientifiche o
  matematiche che ispirano i programmi di esempio;
- NON DEVE essere inclusa alcuna copertina, illustrazione o fotografia legata alle opere o
  all'autore;
- nessun testo nel repository, nel sito o nei plugin DEVE suggerire o implicare approvazione,
  affiliazione o patrocinio da parte degli eredi di Italo Calvino o dell'editore.

*Razionale*: Rispettare rigorosamente il diritto d'autore tutela il progetto sotto il profilo
legale ed etico e mantiene l'omaggio intellettualmente onesto.

### VII. Sostituzione della Versione Groovy e Continuità del Sito

La nuova versione di Calvino SOSTITUISCE integralmente la prima versione in Groovy del 2015
(`Calvino.groovy` e relativi artefatti JVM). Il codice della versione Groovy NON DEVE essere
riusato né costituire dipendenza della nuova implementazione.

Fino al completamento della Tappa 7 (pubblicazione del nuovo sito), tutti i file del sito attuale
(`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`,
`mail/`, `calvino.pdf`) e l'archivio scaricabile `calvino.zip` DEVONO restare intatti e funzionanti
su `calvinolang.github.io`.

*Razionale*: Consente di costruire la nuova architettura senza debito tecnico ereditato dalla
versione Groovy, garantendo allo stesso tempo che il sito pubblico attuale continui a funzionare
senza interruzioni fino al rilascio completo.

### VIII. Artefatti Spec Kit in Italiano

Tutte le specifiche (`spec.md`), i piani tecnici (`plan.md`), gli elenchi di attività (`tasks.md`),
le checklist e gli altri artefatti Spec Kit prodotti nel progetto DEVONO essere scritti in
italiano.

*Razionale*: Mantiene piena coerenza linguistica tra la visione del progetto, la governance, la
progettazione e l'identità interamente italiana di Calvino.

## Vincoli Tecnici e Ambito del Progetto

- **Repository unico**: Lo sviluppo avviene nel repository `calvinolang/calvinolang.github.io`, che
  ospita sia il codice del linguaggio sia il sito web pubblico.
- **Esperienza conversazionale coerente**: La riga di comando e la console web DEVONO condividere
  lo stesso aspetto e modello di interazione conversazionale (nello stile di console moderne come
  `claude-cli` o `agy`). La console web DEVE permettere di salvare un programma Calvino sul disco
  locale dell'utente e di ricaricarlo in seguito.
- **Librerie didattiche integrate**: Il linguaggio DEVE includere librerie con comandi, funzioni ed
  errori interamente in italiano per:
  - la grafica bidimensionale/interattiva basata su `p5.js` (stile Processing);
  - la programmazione e simulazione ad agenti nello stile di NetLogo.
- **Esempi di serie**: Il progetto DEVE fornire programmi di esempio pronti all'uso di matematica,
  informatica, fisica, biologia e simulazioni ispirate alle idee scientifiche di *Tutte le
  cosmicomiche* (nel pieno rispetto del Principio VI).
- **Ecosistema di distribuzione**: L'ambito comprende il nucleo interprete, la CLI, la console web,
  il plugin per Visual Studio Code e il nuovo sito web con tutorial, sintassi, esempi e console web
  integrata.

## Flusso di Sviluppo e Criteri di Qualità

Lo sviluppo DEVE seguire in sequenza le 7 tappe definite in `docs/visione.md`. Ogni tappa
corrisponde a una specifica Spec Kit separata e DEVE essere completata e verificata prima di
avviare la tappa successiva:

1. **Nucleo del linguaggio e interprete da riga di comando**: sintassi, interprete, errori in
   italiano, console interattiva.
2. **Console web**: stesso aspetto della riga di comando, salvataggio e caricamento file da disco.
3. **Grafica**: libreria in italiano basata su `p5.js`.
4. **Agenti**: libreria in italiano nello stile di NetLogo.
5. **Esempi**: raccolta di matematica, informatica, fisica, biologia e *Cosmicomiche*.
6. **Plugin per Visual Studio Code**.
7. **Sito**: tutorial, esempi, sintassi e console web, in sostituzione del sito della versione
   Groovy.

Prima di dichiarare completata qualsiasi tappa o modifica DEVONO essere superati i seguenti
controlli di qualità:

- **Suite di test completa**: esecuzione con successo di tutti i test automatici, inclusi i
  programmi di esempio con output atteso e i casi di errore con verifica di riga, colonna,
  descrizione e suggerimento.
- **Verifica di italianità e chiarezza**: ogni nuova parola chiave, funzione di libreria, testo di
  interfaccia o messaggio di errore DEVE risultare chiaro per un principiante e privo di inglese
  tecnico esposto all'utente finale.
- **Verifica del diritto d'autore**: ogni nuovo esempio, commento, documentazione o risorsa grafica
  DEVE essere controllato rispetto al Principio VI.
- **Integrità del sito legacy (Tappe 1–6)**: nessun file del sito attuale né `calvino.zip` DEVE
  essere modificato o rimosso prima della Tappa 7.

## Governance

Questa Costituzione prevale su qualsiasi altra prassi, convenzione locale o decisione tecnica del
progetto. Il documento [docs/visione.md](../../docs/visione.md) rappresenta la visione di
riferimento del progetto; in caso di conflitto normativo prevale questa Costituzione.

- **Procedura di emendamento**: Ogni modifica alla Costituzione DEVE essere esplicita, documentata
  con la motivazione del cambiamento e accompagnata da un aggiornamento della versione e della data
  di modifica, valutando gli effetti sulle specifiche, sui piani e sui task attivi.
- **Politica di versionamento (Semantic Versioning)**:
  - **MAJOR (`X.0.0`)**: rimozione o ridefinizione incompatibile di principi o vincoli non
    negoziabili;
  - **MINOR (`0.X.0`)**: aggiunta di un nuovo principio o sezione, oppure estensione sostanziale
    delle regole esistenti;
  - **PATCH (`0.0.X`)**: chiarimenti redazionali, correzioni linguistiche o affinamenti non
    semantici.
- **Verifica di conformità**: Ogni specifica, piano tecnico, elenco di attività e revisione del
  codice DEVE includere una verifica esplicita di conformità ai principi di questa Costituzione.
  Eventuali deroghe temporanee DEVONO essere documentate e giustificate per iscritto nel piano;
  nessuna deroga è ammessa per il Principio VI (Rispetto del Diritto d'Autore).

**Versione**: 1.0.0 | **Ratificata**: 2026-11-29 | **Ultima modifica**: 2026-11-29
