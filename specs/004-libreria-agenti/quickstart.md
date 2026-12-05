# Guida Rapida di Validazione — Tappa 4: Libreria ad Agenti in Italiano (stile NetLogo)

**Directory Specifica**: `specs/004-libreria-agenti`
**Data**: 2026-12-05
**Riferimenti**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/agenti-api.md](contracts/agenti-api.md)

---

## 1. Build, Controllo Tipi e Suite di Test Automatici

Dalla radice del repository:

```bash
npm run build
npm run typecheck
npm test
```

**Esito atteso**:
- Build e typecheck superati con 0 errori su `@calvino/nucleo`, `@calvino/cli` e `@calvino/web`.
- Tutte le suite delle Tappe 1–3 e i nuovi test della Tappa 4 superati:
  - `packages/nucleo/test/unit/agenti.test.ts`: mondo, celle, diffusione conservativa, evaporazione,
    agenti, penna, vicinati, riproduzione/eliminazione, `chiedi`, determinismo con `semeCasuale`,
    arresto errori in `adOgniPasso`;
  - `packages/nucleo/test/esempi/agenti.test.ts`: 3 simulazioni `.calvino` deterministiche
    (`01_passeggiata_casuale`, `02_diffusione_feromoni`, `03_predatore_preda`) e 12 casi di errore
    `.errore.json` (`AGE001`–`AGE010`, tipo e ciclo infinito in `adOgniPasso`);
  - `packages/cli/test/cli.test.ts`: esecuzione deterministica da CLI + avviso italiano;
  - `packages/web/test/agentiWeb.test.ts`: pannello mondo, `Pausa`/`Avvia`, `Passo singolo`,
    `Salva immagine`, `Chiudi mondo`, arresto errori, `/salva` → `/azzera` → `/carica` → `/esegui`,
    convivenza con `Grafica`;
  - `packages/web/test/integrita.test.ts` e `packages/nucleo/test/unit/portabilitaBrowser.test.ts`:
    zero dipendenze aggiunte in `@calvino/nucleo`, sito legacy intatto.

---

## 2. Validazione Interattiva nel Browser

Avvia la console web locale:

```bash
npm run dev:web
```

Incolla al prompt `calvino ❯ ` una simulazione di passeggiata casuale con penna:

```calvino
Agenti.semeCasuale(42)
Agenti.creaMondo(30, 30, { toroidale: vero, sfondo: "nero" })
Agenti.crea(12, (a) => {
  a.impostaColore(Agenti.scegliCasuale(["ciano", "oro", "rosa", "verde"]))
  a.pennaGiu()
})
Agenti.adOgniPasso(() => {
  Agenti.chiedi(Agenti.tutti(), (a) => {
    a.giraDestra(Agenti.casualeTra(-35, 35))
    a.avanza(0.8)
  })
})
```

Verifica:
1. Comparsa del pannello `Mondo 30 × 30 · Passo ... · Agenti: 12` con le tracce colorate in tempo
   reale.
2. Funzionamento di `Pausa`, `Passo singolo` (avanza esattamente di 1 passo), `Avvia`, `Salva
   immagine` (`simulazione.png`) e `Chiudi mondo`.
3. `/salva passeggiata.calvino` → `/azzera` (pannello chiuso) → `/carica` → `/esegui`.

---

## 3. Verifica Determinismo da CLI e Integrità Sito Legacy

```bash
node packages/cli/dist/bin.js packages/nucleo/test/esempi/agenti/validi/03_predatore_preda.calvino
git status -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip
```

**Esito atteso**: output deterministico identico a ogni lancio, nota italiana sulla console web,
codice di uscita `0` e zero modifiche al sito legacy.
