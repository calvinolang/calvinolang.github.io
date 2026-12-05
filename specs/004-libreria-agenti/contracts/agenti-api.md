# Contratto Libreria `Agenti`, `DriverAgenti` e Pannello Simulazione

**Pacchetti coinvolti**:
- `@calvino/nucleo` (`packages/nucleo/src/agenti/`): mondo, celle, agenti, diffusione, PRNG deterministico, firme statiche, diagnostiche `AGE001`–`AGE010`, interfaccia `DriverAgenti` e `creaDriverAgentiRegistratore()` (zero dipendenze runtime)
- `@calvino/web` (`packages/web/src/agenti/`): `driverAgentiP5.ts` (lazy `p5.js` instance mode) e `pannelloMondo.ts`
- `@calvino/cli` (`packages/cli/src/`): driver registratore headless + esecuzione deterministica + avviso chiaro in italiano

**Specifica**: [../spec.md](../spec.md)
**Modello dati**: [../data-model.md](../data-model.md)

---

## 1. Firme Tipizzate di `Agenti`, `Agente` e `Cella`

### Oggetto globale `Agenti`
- `Agenti.creaMondo(larghezza: numero, altezza: numero, opzioni?: { toroidale?: booleano, dimensioneCella?: numero, sfondo?: testo }): vuoto`
- `Agenti.larghezzaMondo(): numero`
- `Agenti.altezzaMondo(): numero`
- `Agenti.passo(): numero`
- `Agenti.pulisciTracce(): vuoto`
- `Agenti.azzeraMondo(): vuoto`
- `Agenti.crea(quantita: numero, specieOInit?: qualsiasi, init?: (a: Agente) => vuoto): Lista<Agente>`
- `Agenti.tutti(): Lista<Agente>`
- `Agenti.specie(nome: testo): Lista<Agente>`
- `Agenti.conta(specie?: testo): numero`
- `Agenti.chiedi(insieme: Lista<qualsiasi>, azione: (elemento: qualsiasi) => vuoto): vuoto`
- `Agenti.celle(): Lista<Cella>`
- `Agenti.cella(x: numero, y: numero): Cella`
- `Agenti.diffondi(chiave: testo, tasso: numero): vuoto`
- `Agenti.evapora(chiave: testo, fattore: numero): vuoto`
- `Agenti.adOgniPasso(azione: () => vuoto): vuoto`
- `Agenti.eseguiPasso(): vuoto`
- `Agenti.eseguiPassi(numeroPassi: numero): vuoto`
- `Agenti.passiAlSecondo(pps: numero): vuoto`
- `Agenti.ferma(): vuoto`
- `Agenti.riprendi(): vuoto`
- `Agenti.semeCasuale(seme: numero): vuoto`
- `Agenti.casualeTra(minimo: numero, massimo: numero): numero`
- `Agenti.interoCasuale(minimo: numero, massimo: numero): numero`
- `Agenti.scegliCasuale(lista: Lista<qualsiasi>): qualsiasi`

### Oggetto `Agente`
- Proprietà: `id: numero`, `specie: testo`
- Metodi lettura: `x(): numero`, `y(): numero`, `direzione(): numero`, `colore(): testo`, `dimensione(): numero`, `forma(): testo`, `vivo(): booleano`, `leggi(chiave: testo, predefinito?: qualsiasi): qualsiasi`
- Metodi movimento: `avanza(distanza: numero): vuoto`, `indietro(distanza: numero): vuoto`, `giraDestra(gradi: numero): vuoto`, `giraSinistra(gradi: numero): vuoto`, `impostaDirezione(gradi: numero): vuoto`, `orientaVerso(bersaglio: qualsiasi): vuoto`, `vaiA(x: numero, y: numero): vuoto`
- Metodi aspetto e penna: `impostaColore(...colore: qualsiasi): vuoto`, `impostaDimensione(fattore: numero): vuoto`, `impostaForma(forma: testo): vuoto`, `pennaGiu(): vuoto`, `pennaSu(): vuoto`
- Metodi percezione e vita: `cellaSotto(): Cella`, `cellaDavanti(distanza?: numero): Cella`, `vicini(raggio: numero, specie?: testo): Lista<Agente>`, `distanzaDa(bersaglio: qualsiasi): numero`, `riproduci(init?: (figlio: Agente) => vuoto): Agente`, `elimina(): vuoto`, `imposta(chiave: testo, valore: qualsiasi): vuoto`

### Oggetto `Cella`
- Proprietà: `x: numero`, `y: numero`
- Metodi: `colore(): testo`, `impostaColore(...colore: qualsiasi): vuoto`, `leggi(chiave: testo, predefinito?: qualsiasi): qualsiasi`, `imposta(chiave: testo, valore: qualsiasi): vuoto`, `vicini(includiDiagonali?: booleano): Lista<Cella>`, `agentiQui(specie?: testo): Lista<Agente>`

---

## 2. Catalogo Diagnostiche `AGE001`–`AGE010` (`@calvino/nucleo`)

| Codice | Categoria | Situazione | Esempio di messaggio e suggerimento |
|---|---|---|---|
| `AGE001` | `Errore di esecuzione` | Chiamata a comando `Agenti.*` prima di `Agenti.creaMondo` | *"Non puoi usare 'Agenti.crea' prima di aver creato un mondo."* / *"Chiama prima Agenti.creaMondo(30, 30)."* |
| `AGE002` | `Errore di esecuzione` | Dimensioni mondo fuori `1..100` (o non intere) oppure `dimensioneCella` fuori `4..40` | *"Le dimensioni del mondo (0 × 30) non sono valide."* / *"Usa numeri interi tra 1 e 100 per larghezza e altezza del mondo."* |
| `AGE003` | `Errore di esecuzione` | Superamento limite `2000` agenti vivi contemporanei | *"Il numero massimo di 2000 agenti vivi nel mondo è stato raggiunto."* / *"Limita la riproduzione oppure elimina gli agenti non più necessari con .elimina()."* |
| `AGE004` | `Errore di esecuzione` | Operazione su agente già eliminato (`vivo() == falso`) | *"Questo agente (id 4) è già stato eliminato e non può più eseguire 'avanza'."* / *"Controlla prima con a.vivo() se l'agente è ancora presente nel mondo."* |
| `AGE005` | `Errore di esecuzione` | Coordinate cella fuori dai confini in mondo non toroidale | *"Le coordinate cella (35, 10) sono fuori dal mondo 30 × 30."* / *"Usa coordinate tra 0 e 29 (x) e tra 0 e 29 (y), oppure attiva toroidale: vero."* |
| `AGE006` | `Errore di esecuzione` | Forma agente sconosciuta (con suggerimento tramite `suggerisciSimile`) | *"La forma 'frecia' non è riconosciuta. Forse intendevi 'freccia'?"* / *"Usa una delle forme disponibili: \"freccia\", \"cerchio\", \"quadrato\" o \"triangolo\"."* |
| `AGE007` | `Errore di esecuzione` | `Agenti.scegliCasuale` su lista vuota | *"Non posso scegliere un elemento casuale da una lista vuota."* / *"Controlla prima che la lista abbia almeno un elemento (lista.lunghezza > 0)."* |
| `AGE008` | `Errore di esecuzione` | Tasso `diffondi`/`evapora` fuori `0..1`, `passiAlSecondo` fuori `1..60` o `eseguiPassi` non valido | *"Il tasso di diffusione (1.5) deve essere compreso tra 0 e 1."* / *"Usa un valore tra 0 e 1, ad esempio 0.5."* |
| `AGE009` | `Errore di esecuzione` | Parametro numerico fuori vincolo (`quantita < 0`, `raggio < 0`, `dimensione <= 0`, `min > max`) | *"Il raggio di 'vicini' non può essere negativo."* / *"Passa un numero maggiore o uguale a 0."* |
| `AGE010` | `Errore di esecuzione` | Bersaglio o insieme non valido in `chiedi`, `orientaVerso`, `distanzaDa` | *"Il bersaglio passato a 'orientaVerso' deve essere un agente o una cella."* / *"Passa un agente (es. vicino) oppure una cella (es. Agenti.cella(10, 10))."* |

*(Gli errori sui colori in `impostaColore` o `sfondo` riutilizzano direttamente `GRA003`/`GRA004` da `packages/nucleo/src/grafica/colori.ts`.)*

---

## 3. Interfaccia Astratta `DriverAgenti` ed Estensioni di `SessioneCalvino`

```ts
export interface DriverAgenti {
  aggiornaMondo(istantanea: IstantaneaMondoAgenti): void;
  impostaCiclo(attiva: boolean, passiAlSecondo: number): void;
  impostaPassiAlSecondo(pps: number): void;
  ferma(): void;
  riprendi(): void;
  azzera(): void;
}

export interface DriverAgentiRegistratore extends DriverAgenti {
  haCreatoMondo(): boolean;
  readonly ultimaIstantanea: IstantaneaMondoAgenti | null;
  readonly conteggioAggiornamenti: number;
  readonly simulazioneAttiva: boolean;
  readonly passiAlSecondo: number;
}
```

### Estensioni retrocompatibili
- `OpzioniEsecuzione` aggiunge: `driverAgenti?: DriverAgenti`, `suErroreAgenti?: (diagnostica: Diagnostica) => void`.
- `SessioneCalvino` aggiunge:
  - `eseguiPassoAgenti(): RisultatoEsecuzione`
  - `statoAgenti(): IstantaneaStatoAgenti`
  - `fermaSimulazioneAgenti(): void`
  - `riprendiSimulazioneAgenti(): void`
  - `chiudiMondoAgenti(): void`

---

## 4. Contratto Pannello Mondo (`@calvino/web`) e Avviso (`@calvino/cli`)

### Console Web (`@calvino/web`)
- Nascosto finché `!stato.pannelloMondo.visibile`; compare automaticamente alla chiamata
  `Agenti.creaMondo(...)`.
- Barra superiore in italiano: `Mondo <L> × <A> · Passo <P> · Agenti: <N>`.
- Pulsanti in italiano: `Pausa` / `Avvia` (quando `haPassoAutomatico === true`), `Passo singolo`
  (quando `haPassoAutomatico === true`), `Salva immagine` (`simulazione.png`) e `Chiudi mondo`.
- Pulizia automatica su `/azzera`, `/esci`, nuovo `/esegui` e `distruggi()`.

### Riga di Comando (`@calvino/cli`)
- Usa `creaDriverAgentiRegistratore()`. Se `registratoreAgenti.haCreatoMondo()` è `true`, stampa:
  `Nota: questo programma usa la libreria Agenti. Apri la console web di Calvino per visualizzare la simulazione.`
