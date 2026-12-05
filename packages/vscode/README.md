# Calvino per Visual Studio Code

Estensione ufficiale in italiano per scrivere, verificare ed eseguire programmi **Calvino** (`.calvino`) direttamente in Visual Studio Code.

## Funzionalità incluse

- **Riconoscimento del linguaggio ed evidenziazione sintassi**: supporto completo per tutte le parole chiave italiane (`costante`, `variabile`, `funzione`, `se`, `altrimenti`, `per`, `di`, `mentre`, `ritorna`, `scegli`, `e`, `o`, `non`, `vero`, `falso`, `nullo`), tipi (`numero`, `testo`, `booleano`, `vuoto`, `Lista`, `Agente`, `Cella`) e librerie (`Matematica`, `Grafica`, `Agenti`).
- **Diagnostica didattica in tempo reale**: usa lo stesso nucleo interprete della riga di comando e della console web, segnalando riga, colonna, spiegazione (`Cosa è successo`) e suggerimento (`Suggerimento`) in italiano mentre scrivi.
- **Completamento automatico e guida al passaggio del mouse (hover)**: suggerimenti in italiano per parole chiave, tipi, funzioni globali, tutti i membri di `Matematica.`, `Grafica.` e `Agenti.` e nomi dei colori italiani.
- **Frammenti pronti (snippet)**: scorciatoie rapide per `funzione`, `se`, `sealtrimenti`, `per`, `perdi`, `mentre`, `scegli`, `stampa`, `tela` grafica e `mondo` ad agenti.
- **Comandi integrati**:
  - `Calvino: Esegui file corrente` (anche tramite il pulsante `▶` nella barra del titolo dei file `.calvino`): esegue il programma nel pannello di output `Calvino`.
  - `Calvino: Verifica file corrente`: esegue una verifica immediata del documento attivo.
  - `Calvino: Apri un esempio`: apre in un nuovo editor uno dei 18 esempi didattici di serie (Matematica, Informatica, Fisica, Biologia e idee scientifiche ispirate a *Tutte le cosmicomiche*).

## Come provarla in locale

Dalla radice del repository:

```bash
npm run build
code --extensionDevelopmentPath="$PWD/packages/vscode" esempi/matematica/fibonacci.calvino
```

Per i programmi che utilizzano `Grafica` o `Agenti`, l'estensione esegue la simulazione in modalità deterministica mostrando il riepilogo nel pannello `Calvino`; per la resa grafica e interattiva dal vivo è possibile aprire lo stesso file nella console web di Calvino.

## Nota sul diritto d'autore

Questo plugin è parte del progetto educativo indipendente Calvino, che rende omaggio allo scrittore Italo Calvino senza includere brani, citazioni o immagini delle sue opere e senza alcuna affiliazione con gli eredi o gli editori.
