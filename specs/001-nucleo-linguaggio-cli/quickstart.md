# Guida Rapida di Validazione: Tappa 1 (Nucleo Calvino e CLI)

**Specifica**: [spec.md](spec.md)
**Piano**: [plan.md](plan.md)
**Contratti**: [nucleo-api.md](contracts/nucleo-api.md) · [cli-console.md](contracts/cli-console.md) · [grammatica-calvino.md](contracts/grammatica-calvino.md)

Questa guida descrive gli scenari verificabili end-to-end da eseguire al termine
dell'implementazione della Tappa 1 per dimostrare che tutti i criteri di successo (`SC-001`–`SC-007`)
sono soddisfatti.

---

## Prerequisiti

- **Node.js LTS** (`>= 22.0.0`) e **npm** (`>= 10.0.0`).
- Verificare con:
  ```bash
  node -v
  npm -v
  ```

---

## 1. Installazione, compilazione e suite di test

Dalla radice del repository:

```bash
npm install
npm run build
npm test
```

**Esito atteso**:
- Compilazione TypeScript strict senza errori per `@calvino/nucleo` (con `types: []` senza
  `@types/node`) e `@calvino/cli`.
- Superamento al 100% della suite Vitest:
  - test unitari di `@calvino/nucleo`;
  - tutti i programmi `.calvino` di esempio con output atteso (`SC-002`);
  - tutti i programmi `.calvino` di errore con verifica di riga, colonna, spiegazione e
    suggerimento in italiano (`SC-003`);
  - verifica automatica che `@calvino/nucleo` non importi moduli `node:*` né globali Node-only
    (`SC-006`);
  - test di integrazione della CLI e della console interattiva (`SC-004`).

---

## 2. Validazione esecuzione file `.calvino` (Storia Utente 1)

Creare un file di prova (ad esempio `prova.calvino`):

```text
costante saluto: testo = "Ciao"
variabile numeri = [1, 2, 3, 4]
costante doppi = numeri.mappa((n) => n * 2)

funzione descrivi(valore: numero): testo {
  se (valore > 4 e non (valore == 8)) {
    ritorna `grande: ${valore}`
  } altrimenti se (valore == 8) {
    ritorna `massimo: ${valore}`
  } altrimenti {
    ritorna `piccolo: ${valore}`
  }
}

stampa(saluto)
per (costante d di doppi) {
  stampa(descrivi(d))
}
```

Eseguire tramite la CLI del workspace:

```bash
npx calvino prova.calvino
```

**Esito atteso**:
- Codice di uscita `0`;
- Output:
  ```text
  Ciao
  piccolo: 2
  piccolo: 4
  grande: 6
  massimo: 8
  ```

---

## 3. Validazione diagnostica in italiano (Storia Utente 2)

Eseguire file `.calvino` con errori intenzionali:
1. Riassegnazione di una `costante` o cambio tipo su `variabile` inferita (`variabile x = 10; x = "ciao"`);
2. Errore di tipo (`costante x: numero = "ciao"` oppure `"Punteggio: " + 10`);
3. Costrutto escluso (`class Persona {}` o `nuovo Persona()`) e operatore logico JS (`vero && falso`);
4. Divisione per zero (`10 / 0`).

**Esito atteso**:
- Codice di uscita `1`;
- Ogni errore riporta categoria in italiano, `riga`, `colonna`, estratto della riga con `^`,
  spiegazione comprensibile a un principiante e suggerimento concreto;
- Nessun testo in inglese non tradotto né tracce interne dell'ambiente ospite.

---

## 4. Validazione console interattiva (Storia Utente 3)

Avviare la console:

```bash
npx calvino
```

Eseguire la sequenza interattiva:
1. Verificare intestazione di benvenuto in italiano e prompt `calvino ❯ `.
2. Digitare `2 + 2` → risposta `↳ 4`.
3. Digitare `costante x = 10` → nessuna riga `↳ nullo`.
4. Digitare `stampa(x * 2)` → stampa `20` senza `↳ nullo`.
5. Inserire una funzione su più righe aprendo `{` → prompt di continuazione `      ··· ` fino a `}`.
6. Provocare un errore (es. `x = 20`) → errore formattato in italiano e verifica che `x` valga
   ancora `10`.
7. Provare `/aiuto`, `/carica prova.calvino`, `/esegui`, modificare `prova.calvino` sul disco e
   rilanciare `/esegui` (verificando che rilegga dal disco senza errori di ridichiarazione delle
   `costante`), poi `/pulisci`, `/azzera`, `/esci`.

**Esito atteso**:
- Tutti i comandi `/` rispondono secondo [contracts/cli-console.md](contracts/cli-console.md);
- Con `NO_COLOR=1 npx calvino prova.calvino` l'output non contiene codici di colorazione;
- `/esci` chiude con codice di uscita `0`.

---

## 5. Validazione integrità del sito legacy e diritto d'autore (SC-007)

```bash
git status
git diff -- index.html Webviewer-1.html calvino.zip calvino.pdf Calvino.groovy css js less img fonts font-awesome mail
```

**Esito atteso**:
- Nessuna modifica ai file del sito attuale né a `calvino.zip`;
- Nessun brano, citazione o immagine legata alle opere di Italo Calvino nei nuovi file.
