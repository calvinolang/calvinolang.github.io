# Calvino — visione della nuova versione

Calvino è un linguaggio di programmazione didattico e interpretato che rende omaggio allo scrittore Italo Calvino. La prima versione (2015) era scritta in Groovy e girava sulla Java Virtual Machine. La nuova versione la sostituisce completamente, nello stesso repository GitHub (`calvinolang/calvinolang.github.io`), che è anche il sito del linguaggio.

Calvino è pensato per chi muove i primi passi nella programmazione: studenti, insegnanti, curiosi. Chi lo usa non deve conoscere l'inglese tecnico.

## Obiettivi

1. **Tutto in italiano.** La sintassi di Calvino è interamente in italiano: parole chiave, tipi, nomi delle librerie, messaggi di errore, console, esempi e documentazione.
2. **Un sottoinsieme di TypeScript.** Calvino corrisponde alla parte procedurale e funzionale di TypeScript, con le parole in italiano. La parte orientata agli oggetti (classi, ereditarietà, `this`, `new`) è esclusa.
3. **Educativo.** Calvino incorpora una libreria grafica basata su p5.js (Processing) e una libreria per programmare agenti nello stile di NetLogo. Le librerie espongono comandi, funzioni ed errori in italiano.
4. **Riga di comando e web, con lo stesso aspetto.** Calvino si usa come interprete da riga di comando oppure da una console web. Le due hanno lo stesso aspetto, simile a strumenti come claude-cli o agy. La console web permette di salvare un programma Calvino sul proprio disco e di ricaricarlo in seguito.
5. **Esempi inclusi.** Calvino offre di serie esempi di matematica, informatica, fisica e biologia. Una parte degli esempi è ispirata ai racconti di *Tutte le cosmicomiche* di Italo Calvino.
6. **Plugin per Visual Studio Code.**
7. **Sito.** La pagina GitHub di Calvino offre un tutorial, gli esempi e la descrizione della sintassi del linguaggio.

## Italo Calvino e il diritto d'autore

Le opere di Italo Calvino sono protette dal diritto d'autore. Il progetto le cita e ne trae ispirazione con rispetto:

- nessun brano dei testi di Calvino nel codice, nei commenti, negli esempi, nella documentazione o nel sito;
- gli esempi ispirati alle *Cosmicomiche* citano titolo del racconto e libro, e descrivono con parole nostre l'idea scientifica da cui partono;
- nessuna copertina, illustrazione o fotografia legata alle opere o all'autore;
- il progetto non lascia intendere un'approvazione da parte degli eredi o dell'editore.

## Tappe

Ogni tappa è una specifica Spec Kit separata, da completare e verificare prima della successiva.

1. **Nucleo del linguaggio e interprete da riga di comando**: sintassi, interprete, errori in italiano, console interattiva.
2. **Console web**: stesso aspetto della riga di comando, salvataggio e caricamento di file dal disco.
3. **Grafica**: libreria in italiano basata su p5.js.
4. **Agenti**: libreria in italiano nello stile di NetLogo.
5. **Esempi**: raccolta di matematica, informatica, fisica, biologia e *Cosmicomiche*.
6. **Plugin per VS Code**.
7. **Sito**: tutorial, esempi, sintassi e console web, al posto del sito della versione Groovy.

Fino alla tappa 7 i file del sito attuale e il vecchio download restano intatti, così il sito continua a funzionare.
