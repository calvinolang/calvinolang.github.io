# Modello Dati — Tappa 3: Libreria Grafica in Italiano (`p5.js`)

**Directory Specifica**: `specs/003-libreria-grafica`
**Data**: 2026-12-05
**Specifica di riferimento**: [spec.md](spec.md)

Questo documento definisce le entità pure della libreria `Grafica` in `@calvino/nucleo` e lo stato
del pannello tela in `@calvino/web`.

---

## 1. Valori e Tipi Grafici nel Nucleo (`@calvino/nucleo`)

### `ColoreCalvino`
Rappresentazione normalizzata di un colore validato dal nucleo:

| Campo | Tipo | Vincoli |
|---|---|---|
| `r` | `number` | Numero finito nell'intervallo `0..255` |
| `g` | `number` | Numero finito nell'intervallo `0..255` |
| `b` | `number` | Numero finito nell'intervallo `0..255` |
| `a` | `number` | Trasparenza, numero finito nell'intervallo `0..255` (predefinito `255`) |

**Catalogo dei 19 nomi italiani supportati** (confronto case-insensitive; se non trovato, usa
`suggerisciSimile`):
- `"bianco"` `(255, 255, 255, 255)`, `"nero"` `(0, 0, 0, 255)`, `"rosso"` `(229, 57, 53, 255)`,
  `"verde"` `(67, 160, 71, 255)`, `"blu"` `(30, 136, 229, 255)`, `"giallo"` `(253, 216, 53, 255)`,
  `"arancione"` `(251, 140, 0, 255)`, `"viola"` `(142, 36, 170, 255)`, `"rosa"` `(236, 64, 122, 255)`,
  `"azzurro"` `(41, 182, 246, 255)`, `"ciano"` `(0, 188, 212, 255)`, `"magenta"` `(216, 27, 96, 255)`,
  `"grigio"` `(158, 158, 158, 255)`, `"grigioChiaro"` `(224, 224, 224, 255)`,
  `"grigioScuro"` `(97, 97, 97, 255)`, `"marrone"` `(121, 85, 72, 255)`, `"oro"` `(255, 193, 7, 255)`,
  `"argento"` `(192, 192, 192, 255)`, `"trasparente"` `(0, 0, 0, 0)`.

### `UnitaAngoli`
- `"gradi"` (valore predefinito alla creazione della tela) | `"radianti"`.

### `AllineamentoOrizzontale` e `AllineamentoVerticale`
- `AllineamentoOrizzontale`: `"sinistra"` | `"centro"` | `"destra"`.
- `AllineamentoVerticale`: `"alto"` | `"centro"` | `"basso"`.

### `ComandoGrafico` (Unione discriminata di comandi normalizzati)

| `tipo` | Campi | Vincoli validati dal nucleo |
|---|---|---|
| `"creaTela"` | `larghezza: number`, `altezza: number` | Entrambi numeri finiti `> 0` e `<= 2000` |
| `"sfondo"` | `colore: ColoreCalvino` | Richiede tela creata |
| `"punto"` | `x: number`, `y: number` | Richiede tela creata |
| `"linea"` | `x1`, `y1`, `x2`, `y2: number` | Richiede tela creata |
| `"rettangolo"` | `x`, `y`, `larghezza`, `altezza: number`, `raggio?: number` | Richiede tela creata; `raggio >= 0` se presente |
| `"quadrato"` | `x`, `y`, `lato: number`, `raggio?: number` | Richiede tela creata; `raggio >= 0` se presente |
| `"cerchio"` | `x`, `y`, `diametro: number` | Richiede tela creata |
| `"ellisse"` | `x`, `y`, `larghezza`, `altezza: number` | Richiede tela creata |
| `"triangolo"` | `x1`, `y1`, `x2`, `y2`, `x3`, `y3: number` | Richiede tela creata |
| `"arco"` | `x`, `y`, `larghezza`, `altezza`, `inizio`, `fine: number` | Richiede tela creata |
| `"iniziaForma"` | *(nessuno)* | Richiede tela creata e nessuna forma già aperta |
| `"vertice"` | `x: number`, `y: number` | Richiede tela creata e forma aperta con `iniziaForma` |
| `"terminaForma"` | `chiudi: boolean` | Richiede tela creata e forma aperta con `iniziaForma` |
| `"scriviTesto"` | `contenuto: string`, `x: number`, `y: number` | Richiede tela creata |
| `"dimensioneTesto"` | `dimensione: number` | Richiede tela creata; `dimensione > 0` |
| `"allineamentoTesto"` | `orizzontale: AllineamentoOrizzontale`, `verticale: AllineamentoVerticale` | Richiede tela creata; valori ammessi |
| `"riempimento"` | `colore: ColoreCalvino` | Richiede tela creata |
| `"nessunRiempimento"` | *(nessuno)* | Richiede tela creata |
| `"contorno"` | `colore: ColoreCalvino` | Richiede tela creata |
| `"nessunContorno"` | *(nessuno)* | Richiede tela creata |
| `"spessoreContorno"` | `spessore: number` | Richiede tela creata; `spessore >= 0` |
| `"trasla"` | `dx: number`, `dy: number` | Richiede tela creata |
| `"ruota"` | `angolo: number` | Richiede tela creata |
| `"scala"` | `fx: number`, `fy: number` | Richiede tela creata |
| `"modalitaAngoli"` | `unita: UnitaAngoli` | Richiede tela creata; `"gradi"` o `"radianti"` |
| `"salvaStile"` | *(nessuno)* | Richiede tela creata; incrementa `profonditaStili` |
| `"ripristinaStile"` | *(nessuno)* | Richiede tela creata e `profonditaStili > 0` |

### `StatoInterazioneGrafica`

| Campo | Tipo | Descrizione |
|---|---|---|
| `mouseX` | `number` | Coordinata X corrente del puntatore sulla tela (predefinita `0`) |
| `mouseY` | `number` | Coordinata Y corrente del puntatore sulla tela (predefinita `0`) |
| `mousePremuto` | `boolean` | `true` mentre un pulsante del mouse è premuto sulla tela |
| `tastoPremuto` | `boolean` | `true` mentre un tasto è premuto con la tela attiva |
| `tasto` | `string` | Nome dell'ultimo tasto premuto sulla tela (predefinito `""`) |

### `EventoGrafico` (Unione discriminata inoltrata dall'ambiente ospite al nucleo)

- `{ readonly tipo: "clickMouse"; readonly x: number; readonly y: number }`
- `{ readonly tipo: "pressioneMouse"; readonly x: number; readonly y: number }`
- `{ readonly tipo: "rilascioMouse"; readonly x: number; readonly y: number }`
- `{ readonly tipo: "movimentoMouse"; readonly x: number; readonly y: number }`
- `{ readonly tipo: "tastoPremuto"; readonly tasto: string }`
- `{ readonly tipo: "tastoRilasciato"; readonly tasto: string }`

### `StatoTelaNucleo` (Stato interno per sessione/esecuzione)

| Campo | Tipo | Vincoli / Regole |
|---|---|---|
| `telaCreata` | `boolean` | `false` all'inizio; diventa `true` dopo `Grafica.creaTela` |
| `larghezza` | `number` | `0` finché `!telaCreata`, poi `1..2000` |
| `altezza` | `number` | `0` finché `!telaCreata`, poi `1..2000` |
| `fotogramma` | `number` | Intero `>= 0`; incrementato di `1` ad ogni fotogramma eseguito |
| `fotogrammiAlSecondo` | `number` | Intero/numero in `1..120` (predefinito `60`) |
| `unitaAngoli` | `UnitaAngoli` | Predefinito `"gradi"` |
| `profonditaStili` | `number` | Intero `>= 0`; tracciato da `salvaStile()` / `ripristinaStile()` |
| `formaAperta` | `boolean` | `true` tra `iniziaForma()` e `terminaForma()` |
| `animazioneAttiva` | `boolean` | `true` se `fnAnima !== null` e non è stato invocato `fermaCiclo()` |
| `fnAnima` | `ValoreFunzioneUtente \| ValoreFunzioneNativa \| null` | Callback registrato da `Grafica.anima(fn)` |
| `gestoriEventi` | mappa per tipo evento | Callback registrati da `suClickMouse`, `suPressioneMouse`, `suRilascioMouse`, `suMovimentoMouse`, `suTastoPremuto`, `suTastoRilasciato` |

---

## 2. Stato del Pannello Tela in `@calvino/web`

### `StatoPannelloTela` (incluso nello stato osservabile della console web)

| Campo | Tipo | Descrizione |
|---|---|---|
| `visibile` | `boolean` | `false` finché non viene chiamata `Grafica.creaTela`; torna `false` su `/azzera`, `/esci` o click su `Chiudi tela` |
| `larghezza` | `number` | Larghezza corrente della tela in pixel |
| `altezza` | `number` | Altezza corrente della tela in pixel |
| `haAnimazione` | `boolean` | `true` se è stata registrata una funzione con `Grafica.anima` |
| `inPausa` | `boolean` | `true` quando l'animazione è in pausa (da codice `fermaCiclo()` o dal pulsante `Pausa`) |

---

## 3. Transizioni di Stato della Tela e dell'Animazione

```text
[Sessione iniziale / dopo /azzera]
  ├── telaCreata = false, pannelloTela.visibile = false
  └── chiamata di disegno -> Errore di esecuzione GRA001 ("Devi prima creare una tela")

[Grafica.creaTela(w, h)]
  ├── valida 0 < w <= 2000 e 0 < h <= 2000 (altrimenti GRA002)
  ├── telaCreata = true, larghezza = w, altezza = h, profonditaStili = 0, formaAperta = false
  └── pannelloTela.visibile = true (mostra tela w × h nella console web)

[Grafica.anima(fn)]
  ├── richiede telaCreata (altrimenti GRA001)
  ├── fnAnima = fn, animazioneAttiva = true, pannelloTela.haAnimazione = true, inPausa = false
  └── driver avvia ciclo a `fotogrammiAlSecondo` (p5.loop())

[Fotogramma eseguito -> sessione.eseguiFotogramma()]
  ├── fotogramma += 1
  ├── esegue fnAnima con budget passi/ricorsione fresco per fotogramma
  ├── successo -> aggiorna tela
  └── errore / ciclo infinito -> fermaCiclo() automatico + 1 Diagnostica in console (nessun loop di errori)

[Grafica.fermaCiclo() / click "Pausa"]
  └── animazioneAttiva = false, pannelloTela.inPausa = true (p5.noLoop())

[Grafica.riprendiCiclo() / click "Riprendi"]
  └── se fnAnima != null: animazioneAttiva = true, pannelloTela.inPausa = false (p5.loop())

[/azzera | /esci | /esegui nuovo file | click "Chiudi tela"]
  └── ferma ciclo, azzera stato grafico, distrugge istanza p5 e nasconde pannello tela
```
