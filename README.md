# Calvino

**Calvino** è un linguaggio di programmazione didattico e interpretato interamente in italiano, progettato per studenti, insegnanti e curiosi che muovono i primi passi nel calcolo, nella grafica bidimensionale e nelle simulazioni ad agenti, senza dover conoscere l'inglese tecnico.

La nuova versione sostituisce integralmente l'edizione in Groovy del 2015 con un unico nucleo interprete moderno (sottoinsieme procedurale e funzionale di TypeScript con parole chiave e tipi in italiano) condiviso da:

- **Sito web pubblico e console interattiva**: pubblicato su [calvinolang.github.io](https://calvinolang.github.io/) con tutorial progressivo, mappa della sintassi, galleria dei 18 esempi e console web con salvataggio/caricamento file `.calvino` (`packages/web/`, pubblicato in `index.html` + `assets/`).
- **Console da riga di comando (CLI)**: esecuzione di file `.calvino` e console conversazionale interattiva (`packages/cli/`).
- **Libreria `Grafica.*`**: disegno 2D, animazioni e interazione mouse/tastiera in italiano basata su `p5.js` (caricata su richiesta).
- **Libreria `Agenti.*`**: simulazioni ad agenti autonomi e mondi a celle nello stile di NetLogo, deterministiche da CLI e visualizzate dal vivo nella console web.
- **Raccolta di 18 esempi didattici (`esempi/`)**: matematica, informatica, fisica, biologia e simulazioni ispirate alle idee scientifiche di *Tutte le cosmicomiche*, tutti verificati automaticamente dai test.
- **Plugin per Visual Studio Code (`packages/vscode/`)**: evidenziazione della sintassi, diagnostica in tempo reale dal nucleo unico, completamento automatico, hover, 10 frammenti pronti, esecuzione e apertura esempi in italiano.

## Avvio rapido in locale

Prerequisiti: Node.js `>= 22.0.0`.

```bash
npm install
npm run build
npm test
```

### Console da riga di comando

```bash
# Avvia la console interattiva
node packages/cli/dist/bin.js

# Esegui un programma di esempio
node packages/cli/dist/bin.js esempi/matematica/fibonacci.calvino
```

### Sito web e console nel browser

```bash
# Anteprima di sviluppo del sito completo
npm run dev:web

# Ricompila e aggiorna index.html + assets/ alla radice per GitHub Pages
npm run pubblica:sito
```

### Plugin per Visual Studio Code

```bash
code --extensionDevelopmentPath="$PWD/packages/vscode" esempi/cosmicomiche/spirale_logaritmica.calvino
```

## Struttura del repository

- `packages/nucleo/`: unico nucleo interprete (lexer, parser, controllo tipi, esecutore, `Grafica`, `Agenti`, catalogo dei 18 esempi; zero dipendenze runtime).
- `packages/cli/`: interprete e console conversazionale da riga di comando.
- `packages/web/`: console web interattiva e nuovo sito pubblico di `calvinolang.github.io`.
- `packages/vscode/`: estensione ufficiale per Visual Studio Code.
- `esempi/`: raccolta dei 18 file `.calvino` commentati in italiano con i relativi output attesi `.atteso.txt`.
- `index.html` e `assets/`: build statica pronta per GitHub Pages.

## Diritto d'autore e licenza

Il codice del progetto è distribuito con licenza MIT (vedi [LICENSE](LICENSE)).

Calvino è un progetto educativo indipendente che rende omaggio allo scrittore Italo Calvino e alle idee scientifiche che animano le sue opere. Nel repository, nel sito, negli esempi e nei plugin non sono inclusi brani, citazioni testuali, parafrasi ravvicinate né copertine o fotografie delle opere o dell'autore, e nulla intende suggerire approvazione, affiliazione o patrocinio da parte degli eredi o degli editori.
