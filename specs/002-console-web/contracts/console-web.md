# Contratto della Console Web: `@calvino/web`

**Pacchetto**: `@calvino/web` (`packages/web`)
**Dipendenza runtime unica**: `@calvino/nucleo` (riutilizzata direttamente e senza modifiche)
**Specifica**: [../spec.md](../spec.md)
**Modello dati**: [../data-model.md](../data-model.md)

---

## 1. Aspetto Visivo e Modello Conversazionale

La console web riproduce lo stesso aspetto moderno ed essenziale di `@calvino/cli` (nello stile di
`agy` e `claude-cli`), con tema scuro ad alto contrasto e tipografia a larghezza fissa:

### Intestazione iniziale
```text
╭────────────────────────────────────────────────────────╮
│  Calvino 2.0  ·  Console interattiva                   │
│  Digita codice Calvino, /aiuto, /salva, /carica o /esci│
╰────────────────────────────────────────────────────────╯
```
- Il numero di versione viene letto dinamicamente da `VERSIONE_CALVINO` di `@calvino/nucleo`.
- Su schermi stretti il riquadro si adatta in modo responsivo senza tagliare testo né causare
  scorrimenti orizzontali non voluti.

### Prompt, output e colori semantici
- **Prompt principale**: `calvino ❯ ` (ciano grassetto).
- **Prompt di continuazione multiriga**: `      ··· ` (attenuato), attivato automaticamente quando
  `eInputIncompleto(buffer)` di `@calvino/nucleo` restituisce `true`.
- **Output di `stampa(...)`**: una riga per chiamata nel colore del testo principale, sempre reso
  come semplice testo letterale (`textContent`).
- **Valore risultante** (`haValore === true`): `↳ <valore>` (`↳` verde, valore formattato con
  `formattaValore(valore, "console")` in ciano). Le istruzioni che non restituiscono un valore
  (dichiarazioni, `stampa(...)`, cicli) non emettono alcun `↳ nullo`.
- **Pannello errori** (struttura identica a `@calvino/cli`):
  ```text
  ✖ Errore di tipo in console (riga 1, colonna 22)
    1 │ costante x: numero = "ciao"
      │                      ^^^^^^
    Cosa è successo: Non posso assegnare un valore di tipo 'testo' a una costante di tipo 'numero'.
    Suggerimento: Usa un numero (es. 42) oppure cambia il tipo in 'testo'.
  ```
- **Barra discreta inferiore**: mostra l'eventuale indicazione `File attivo: <nome>` e tre
  scorciatoie cliccabili in italiano (`Carica (/carica)`, `Salva (/salva)`, `Aiuto (/aiuto)`),
  oltre al supporto per trascinare un file `.calvino` direttamente sull'area della console.

### Scorciatoie da tastiera
| Scorciatoia | Comportamento |
|---|---|
| `Invio` | Invia l'input corrente (singola riga o blocco multiriga incollato); se incompleto continua su `··· ` |
| `Shift+Invio` | Inserisce una nuova riga nel prompt senza inviare ancora |
| `↑` / `↓` | Naviga la cronologia comandi (quando il cursore è sulla prima/ultima riga del campo) |
| `Ctrl+C` (senza selezione testo) / `Esc` | Annulla la riga o il blocco multiriga corrente senza alterare la sessione |
| `Ctrl+L` | Pulisce la trascrizione mantenendo sessione, file attivo e programma salvabile (come `/pulisci`) |

---

## 2. Protocollo dei Comandi `/`

I comandi `/` vengono riconosciuti sulla prima riga di un nuovo input (quando il buffer multiriga è
vuoto e la riga, tolto l'eventuale spazio iniziale, inizia con `/`):

| Comando | Argomenti | Comportamento |
|---|---|---|
| `/aiuto` | Nessuno | Mostra l'elenco completo dei comandi `/` in italiano con descrizione breve ed esempi rapidi di codice Calvino |
| `/carica [nome]` | Opzionale (nel browser informativo) | Apre il selettore file del disco locale (favorendo `.calvino`). Se `[nome]` è presente, spiega brevemente in italiano che nel browser occorre selezionare il file dalla finestra di dialogo prima di aprirla. Valida dimensione (`<= 1 MB`), testo UTF-8 e analisi isolata tramite `verifica(sorgente, nome)` di `@calvino/nucleo`. Se valido, aggiorna `fileAttivo` e conferma `File caricato: <nome> (<N> righe). Digita /esegui per eseguirlo.`. In caso di errore o annullamento, lascia intatti sessione e file attivo precedente |
| `/esegui [nome]` | Opzionale | Senza `[nome]` (o con `[nome]` uguale al file attivo), chiama `sessione.eseguiFile(fileAttivo.sorgente, { origine: fileAttivo.nome })`: in caso di successo azzera lo stato precedente, lascia attive le definizioni del file e imposta il sorgente come base del programma salvabile; in caso di errore mostra le diagnostiche mantenendo lo stato precedente. Con `[nome]` diverso dal file attivo, spiega brevemente che il browser richiede la selezione dal disco, apre il selettore file ed esegue il file scelto. Senza file attivo e senza argomento, mostra `Nessun file caricato da eseguire.` con suggerimento di usare `/carica` |
| `/salva [nome]` | Opzionale | Compone il sorgente del programma salvabile (`data-model.md §1`). Se vuoto, mostra un avviso in italiano senza scaricare file vuoti. Valida e normalizza il nome (`data-model.md §3`: usa `fileAttivo.nome` o `programma.calvino` se omesso; aggiunge `.calvino` se privo di estensione). Avvia il salvataggio UTF-8 su disco locale e conferma `Programma salvato: <nome> (<N> righe).` |
| `/pulisci` | Nessuno | Svuota la trascrizione visibile mantenendo intatti variabili, funzioni, file attivo, cronologia e programma salvabile |
| `/azzera` | Nessuno | Chiama `sessione.azzera()`, azzera `fileAttivo`, `programmaSalvabile` e buffer multiriga; conferma `Sessione azzerata: variabili, funzioni e file attivo sono stati rimossi.` |
| `/esci` | Nessuno | Mostra `A presto!`, imposta `statoVita = "terminata"`, disattiva il prompt e mostra il pulsante `Nuova sessione` in italiano per ripartire con una sessione pulita |

### Comandi `/` sconosciuti
- Utilizza `suggerisciSimile(comando, COMANDI_WEB_NOTI)` importato da `@calvino/nucleo`:
  - `Comando '<cmd>' non riconosciuto. Forse intendevi '<simile>'? Digita /aiuto per l'elenco completo.`
  - Senza corrispondenza plausibile: `Comando '<cmd>' non riconosciuto. Digita /aiuto per l'elenco completo.`

---

## 3. Contratti TypeScript Pubblici di `@calvino/web`

### Interfaccia `AdattatoreFile` (iniezione I/O file per browser e test)

```ts
export type EsitoSelezioneFile =
  | { readonly stato: "selezionato"; readonly nome: string; readonly sorgente: string }
  | { readonly stato: "annullato" }
  | { readonly stato: "errore"; readonly messaggio: string; readonly suggerimento: string };

export interface AdattatoreFile {
  selezionaFile(): Promise<EsitoSelezioneFile>;
  salvaFile(nomeFile: string, contenuto: string): Promise<void>;
}
```

### Facciata Headless: `creaControlloreConsole`

```ts
export interface OpzioniControllore {
  readonly adattatoreFile: AdattatoreFile;
  readonly opzioniNucleo?: OpzioniEsecuzione;
  readonly suCambioStato?: (stato: StatoConsoleWeb) => void;
}

export interface ControlloreConsoleWeb {
  ottieniStato(): StatoConsoleWeb;
  inviaTesto(testo: string): Promise<void>;
  caricaFileDaOggetto(nome: string, contenuto: string): void;
  avviaCaricamentoInterattivo(): Promise<void>;
  avviaSalvataggioInterattivo(nomeOpzionale?: string): Promise<void>;
  annullaInputCorrente(): void;
  pulisciTrascrizione(): void;
  riavviaSessione(): void;
  cronologiaPrecedente(bozzaAttuale: string): string | null;
  cronologiaSuccessiva(): string | null;
}
```

### Facciata di Montaggio DOM (standalone Tappa 2 e integrazione sito Tappa 7)

```ts
export interface OpzioniMontaggio {
  readonly adattatoreFile?: AdattatoreFile;
  readonly opzioniNucleo?: OpzioniEsecuzione;
  readonly focusAutomatico?: boolean;
}

export interface IstanzaConsoleWeb {
  readonly controllore: ControlloreConsoleWeb;
  distruggi(): void;
}

export function montaConsoleWeb(
  contenitore: HTMLElement,
  opzioni?: OpzioniMontaggio,
): IstanzaConsoleWeb;
```

- `montaConsoleWeb` può essere montata sia sulla pagina autonoma `packages/web/index.html` (Tappa 2)
  sia all'interno di qualsiasi contenitore del futuro sito pubblico (Tappa 7), gestendo pulizia dei
  listener tramite `distruggi()`.
