# Contratto Libreria `Grafica`, `DriverGrafico` e Pannello Tela

**Pacchetti coinvolti**:
- `@calvino/nucleo` (`packages/nucleo/src/grafica/`): semantica, controllo tipi, validazione, diagnostiche `GRA001`–`GRA010`, interfaccia `DriverGrafico` e `creaDriverGraficoRegistratore()` (zero dipendenze)
- `@calvino/web` (`packages/web/src/grafica/`): implementazione `DriverGrafico` su `p5.js` in modalità istanza e pannello tela interattivo
- `@calvino/cli` (`packages/cli/src/`): driver registratore headless + avviso chiaro in italiano per programmi grafici

**Specifica**: [../spec.md](../spec.md)
**Modello dati**: [../data-model.md](../data-model.md)

---

## 1. Firme Tipizzate dell'Oggetto Globale `Grafica`

Tutte le firme sono registrate in `creaAmbienteTipiBase()` (controllo statico) e in
`creaAmbienteValoriBase()` (valutazione runtime) di `@calvino/nucleo`:

### Tela e stato
- `Grafica.creaTela(larghezza: numero, altezza: numero): vuoto`
- `Grafica.sfondo(...colore: qualsiasi): vuoto` *(accetta 1–4 argomenti: testo italiano/hex, grigio, grigio+alpha, R+G+B, R+G+B+alpha)*
- `Grafica.larghezza(): numero`
- `Grafica.altezza(): numero`
- `Grafica.fotogramma(): numero`

### Forme 2D e testo
- `Grafica.punto(x: numero, y: numero): vuoto`
- `Grafica.linea(x1: numero, y1: numero, x2: numero, y2: numero): vuoto`
- `Grafica.rettangolo(x: numero, y: numero, larghezza: numero, altezza: numero, raggio?: numero): vuoto`
- `Grafica.quadrato(x: numero, y: numero, lato: numero, raggio?: numero): vuoto`
- `Grafica.cerchio(x: numero, y: numero, diametro: numero): vuoto`
- `Grafica.ellisse(x: numero, y: numero, larghezza: numero, altezza: numero): vuoto`
- `Grafica.triangolo(x1: numero, y1: numero, x2: numero, y2: numero, x3: numero, y3: numero): vuoto`
- `Grafica.arco(x: numero, y: numero, larghezza: numero, altezza: numero, inizio: numero, fine: numero): vuoto`
- `Grafica.iniziaForma(): vuoto`
- `Grafica.vertice(x: numero, y: numero): vuoto`
- `Grafica.terminaForma(chiudi?: booleano): vuoto` *(predefinito `chiudi = vero`)*
- `Grafica.scriviTesto(contenuto: qualsiasi, x: numero, y: numero): vuoto` *(formatta il contenuto in italiano come `inTesto`)*
- `Grafica.dimensioneTesto(px: numero): vuoto`
- `Grafica.allineamentoTesto(orizzontale: testo, verticale?: testo): vuoto`

### Stile e colori
- `Grafica.riempimento(...colore: qualsiasi): vuoto`
- `Grafica.nessunRiempimento(): vuoto`
- `Grafica.contorno(...colore: qualsiasi): vuoto`
- `Grafica.nessunContorno(): vuoto`
- `Grafica.spessoreContorno(spessore: numero): vuoto`

### Trasformazioni e stato grafico
- `Grafica.trasla(dx: numero, dy: numero): vuoto`
- `Grafica.ruota(angolo: numero): vuoto`
- `Grafica.scala(fattoreX: numero, fattoreY?: numero): vuoto`
- `Grafica.modalitaAngoli(unita: testo): vuoto` *(`"gradi"` o `"radianti"`)*
- `Grafica.salvaStile(): vuoto`
- `Grafica.ripristinaStile(): vuoto`

### Animazione e interazione
- `Grafica.anima(fn: () => vuoto): vuoto`
- `Grafica.fotogrammiAlSecondo(fps: numero): vuoto` *(`1..120`)*
- `Grafica.fermaCiclo(): vuoto`
- `Grafica.riprendiCiclo(): vuoto`
- `Grafica.ridisegna(): vuoto`
- `Grafica.mouseX(): numero`
- `Grafica.mouseY(): numero`
- `Grafica.mousePremuto(): booleano`
- `Grafica.tastoPremuto(): booleano`
- `Grafica.tasto(): testo`
- `Grafica.suClickMouse(fn: () => vuoto): vuoto`
- `Grafica.suPressioneMouse(fn: () => vuoto): vuoto`
- `Grafica.suRilascioMouse(fn: () => vuoto): vuoto`
- `Grafica.suMovimentoMouse(fn: () => vuoto): vuoto`
- `Grafica.suTastoPremuto(fn: (tasto: testo) => vuoto): vuoto`
- `Grafica.suTastoRilasciato(fn: (tasto: testo) => vuoto): vuoto`

### Utilità matematico-grafiche
- `Grafica.mappa(valore: numero, inizio1: numero, fine1: numero, inizio2: numero, fine2: numero): numero`
- `Grafica.limita(valore: numero, minimo: numero, massimo: numero): numero`
- `Grafica.distanza(x1: numero, y1: numero, x2: numero, y2: numero): numero`
- `Grafica.interpola(inizio: numero, fine: numero, frazione: numero): numero`

---

## 2. Catalogo Diagnostiche Grafiche (`@calvino/nucleo`)

| Codice | Categoria | Situazione | Esempio di messaggio e suggerimento |
|---|---|---|---|
| `GRA001` | `Errore di esecuzione` | Chiamata di disegno/stile/trasformazione/animazione prima di `Grafica.creaTela` | *"Non puoi usare 'Grafica.cerchio' prima di aver creato una tela."* / *"Chiama prima Grafica.creaTela(400, 300)."* |
| `GRA002` | `Errore di esecuzione` | Dimensioni tela `<= 0`, non finite o `> 2000` | *"Le dimensioni della tela (0 × 300) non sono valide."* / *"Usa larghezza e altezza comprese tra 1 e 2000 pixel."* |
| `GRA003` | `Errore di esecuzione` | Nome colore italiano sconosciuto o esadecimale non valido | *"Il colore 'rossso' non è riconosciuto. Forse intendevi 'rosso'?"* / *"Usa un nome colore italiano (es. 'rosso', 'blu', 'verde'), un codice '#RRGGBB' oppure valori RGB 0–255."* |
| `GRA004` | `Errore di esecuzione` | Canale colore numerico fuori `0..255` o numero/tipo argomenti colore errato | *"I valori numerici del colore devono essere compresi tra 0 e 255."* / *"Passa un numero di grigio (0–255), tre numeri RGB o un nome colore italiano."* |
| `GRA005` | `Errore di esecuzione` | `Grafica.ripristinaStile()` chiamato senza un precedente `Grafica.salvaStile()` | *"Non c'è nessuno stato grafico salvato da ripristinare."* / *"Chiama Grafica.salvaStile() prima di usare Grafica.ripristinaStile()."* |
| `GRA006` | `Errore di esecuzione` | `iniziaForma`/`vertice`/`terminaForma` sbilanciati | *"Non puoi chiamare 'Grafica.vertice' prima di iniziare una forma."* / *"Apri prima il poligono con Grafica.iniziaForma() e chiudilo con Grafica.terminaForma()."* |
| `GRA007` | `Errore di esecuzione` | `Grafica.fotogrammiAlSecondo` fuori `1..120` | *"La velocità di animazione deve essere compresa tra 1 e 120 fotogrammi al secondo."* / *"Usa ad esempio Grafica.fotogrammiAlSecondo(30) o 60."* |
| `GRA008` | `Errore di esecuzione` | Unità angoli o allineamento testo non validi | *"L'unità angolare 'grado' non è valida."* / *"Usa \"gradi\" oppure \"radianti\"."* |
| `GRA009` | `Errore di esecuzione` | Parametro numerico fuori vincolo (es. `dimensioneTesto <= 0`, `spessoreContorno < 0`, `raggio < 0`, `mappa` con `inizio1 == fine1`) | *"La dimensione del testo deve essere maggiore di 0."* / *"Passa un valore positivo, ad esempio Grafica.dimensioneTesto(16)."* |

---

## 3. Interfaccia Astratta `DriverGrafico` ed Estensioni di `@calvino/nucleo`

```ts
export interface DriverGrafico {
  eseguiComando(comando: ComandoGrafico): void;
  impostaAnimazione(attiva: boolean, fotogrammiAlSecondo: number): void;
  impostaFotogrammiAlSecondo(fps: number): void;
  fermaCiclo(): void;
  riprendiCiclo(): void;
  ridisegna(): void;
  azzera(): void;
}

export interface DriverGraficoRegistratore extends DriverGrafico {
  readonly comandi: readonly ComandoGrafico[];
  haCreatoTela(): boolean;
  readonly animazioneAttiva: boolean;
  readonly fotogrammiAlSecondo: number;
  pulisciRegistrazione(): void;
}
```

### Estensioni retrocompatibili di `OpzioniEsecuzione` e `SessioneCalvino`
- `OpzioniEsecuzione` aggiunge due campi opzionali:
  - `driverGrafico?: DriverGrafico`
  - `suErroreGrafico?: (diagnostica: Diagnostica) => void`
- `SessioneCalvino` aggiunge metodi per l'esecuzione guidata da `p5.js` o dai test:
  - `eseguiFotogramma(): RisultatoEsecuzione`
  - `notificaEventoGrafico(evento: EventoGrafico): RisultatoEsecuzione`
  - `statoGrafico(): Readonly<{ telaCreata: boolean; larghezza: number; altezza: number; haAnimazione: boolean; animazioneAttiva: boolean; fotogramma: number }>`
  - `fermaAnimazioneGrafica(): void`
  - `riprendiAnimazioneGrafica(): void`
  - `chiudiTelaGrafica(): void`

---

## 4. Contratto del Pannello Tela in `@calvino/web` e Avviso in `@calvino/cli`

### Console Web (`@calvino/web`)
- **Visibilità**: nascosto di default; compare automaticamente alla chiamata `Grafica.creaTela(w, h)`.
- **Controlli in italiano**:
  - Indicazione dimensioni: `Tela <w> × <h>`
  - `Pausa` / `Riprendi` (visibile quando `haAnimazione === true`)
  - `Salva immagine` (esporta la tela in `disegno.png`)
  - `Chiudi tela` (ferma ciclo, distrugge istanza `p5.js` e nasconde il pannello)
- **Ciclo di vita**: `/azzera`, `/esci`, nuovo `/esegui` e `distruggi()` fermano il ciclo `p5.js` e
  rimuovono pulitamente la tela precedente.
- **Errori in animazione**: alla prima diagnostica durante un fotogramma o evento, `SessioneCalvino`
  arresta il ciclo e la console web mostra un singolo pannello di errore in italiano.

### Riga di Comando (`@calvino/cli`)
- Usa `creaDriverGraficoRegistratore()` per eseguire e validare i programmi grafici senza display.
- Se `driver.haCreatoTela()` è `true` al termine di un'esecuzione valida, emette una sola volta:
  `Nota: questo programma usa la libreria Grafica. Apri la console web di Calvino per visualizzare la tela.`
