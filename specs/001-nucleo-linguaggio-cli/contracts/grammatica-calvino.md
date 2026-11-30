# Contratto Grammaticale: Linguaggio Calvino (Tappa 1)

**Specifica**: [../spec.md](../spec.md)
**Modello dati**: [../data-model.md](../data-model.md)

Questo documento definisce la grammatica di riferimento (in notazione EBNF) e la tabella delle
precedenze per il parser scritto a mano di `@calvino/nucleo`.

---

## 1. Regole Lessicali Principali

- **Spazi e separatori**: spazi, tabulazioni e ritorni a capo; il punto e virgola `;` è **opzionale**
  a fine istruzione (come in TypeScript: un ritorno a capo chiude l'istruzione quando la sintassi lo
  consente).
- **Commenti**:
  - Singola riga: `// ...` fino a fine riga;
  - Multiriga: `/* ... */` (non annidato).
- **Numeri**: interi (`0`, `42`) e decimali (`3.14`, `0.5`).
- **Testi**:
  - Virgolette doppie `"..."` e singole `'...'` (monoriga: un ritorno a capo non escapato produce errore lessicale di stringa non chiusa) con sequenze di escape `\n`, `\t`, `\r`, `\\`, `\"`,
    `\'`;
  - Template interpolati `` `testo ${espressione} altro` `` (supportano più righe) con escape `` \` `` e `\$`.
- **Identificatori**: iniziano con lettera Unicode (comprese le accentate italiane) o `_`, seguiti da
  lettere Unicode, cifre `0-9` o `_`.

---

## 2. Grammatica Sintattica (EBNF)

```ebnf
Programma          = { Istruzione } EOF ;

Istruzione         = DichiarazioneVariabile
                   | DichiarazioneFunzione
                   | DichiarazioneTipo
                   | IstruzioneSe
                   | IstruzioneScegli
                   | IstruzioneMentre
                   | IstruzionePer
                   | IstruzioneRitorna
                   | IstruzioneInterrompi
                   | IstruzioneContinua
                   | IstruzioneProva
                   | IstruzioneLancia
                   | Blocco
                   | IstruzioneEspressione ;

DichiarazioneVariabile
                   = ( "costante" | "variabile" ) Identificatore [ ":" Tipo ] [ "=" Espressione ] [ ";" ] ;

DichiarazioneFunzione
                   = "funzione" Identificatore "(" [ ElencoParametri ] ")" [ ":" Tipo ] Blocco ;

ElencoParametri    = Parametro { "," Parametro } [ "," ] ;
Parametro          = Identificatore [ ":" Tipo ] ;

DichiarazioneTipo  = "tipo" Identificatore "=" Tipo [ ";" ] ;

Blocco             = "{" { Istruzione } "}" ;

IstruzioneSe       = "se" "(" Espressione ")" Blocco
                     [ "altrimenti" ( IstruzioneSe | Blocco ) ] ;

IstruzioneScegli   = "scegli" "(" Espressione ")" "{"
                     { "caso" Espressione ":" { Istruzione } }
                     [ "predefinito" ":" { Istruzione } ]
                     "}" ;

IstruzioneMentre   = "mentre" "(" Espressione ")" Blocco ;

IstruzionePer      = "per" "(" ( "costante" | "variabile" ) Identificatore ( "di" | "in" ) Espressione ")" Blocco
                   | "per" "(" [ DichiarazioneVariabile | Espressione ] ";" [ Espressione ] ";" [ Espressione ] ")" Blocco ;

IstruzioneRitorna  = "ritorna" [ Espressione ] [ ";" ] ;
IstruzioneInterrompi = "interrompi" [ ";" ] ;
IstruzioneContinua = "continua" [ ";" ] ;

IstruzioneProva    = "prova" Blocco
                     [ "cattura" [ "(" Identificatore ")" ] Blocco ]
                     [ "infine" Blocco ] ;

IstruzioneLancia   = "lancia" Espressione [ ";" ] ;

IstruzioneEspressione
                   = Espressione [ ";" ] ;

Tipo               = TipoUnione ;
TipoUnione         = TipoPostfisso { "|" TipoPostfisso } ;
TipoPostfisso      = TipoPrimario { "[" "]" } ;
TipoPrimario       = "numero" | "testo" | "booleano" | "vuoto" | "nullo" | "qualsiasi"
                   | "Lista" "<" Tipo ">"
                   | Identificatore
                   | "{" [ CampoTipo { ( "," | ";" ) CampoTipo } [ "," | ";" ] ] "}"
                   | "(" [ ElencoParametriTipo ] ")" "=>" Tipo
                   | "(" Tipo ")" ;

CampoTipo          = Identificatore [ "?" ] ":" Tipo ;
ElencoParametriTipo = ParametroTipo { "," ParametroTipo } ;
ParametroTipo      = Identificatore ":" Tipo | Tipo ;
```

---

## 3. Precedenza e Associatività delle Espressioni (Pratt Parser)

Dal livello più basso (legame più debole) al più alto (legame più forte):

| Livello | Operatori / Costrutti | Associatività |
|---|---|---|
| 1 | Assegnazione: `=`, `+=`, `-=`, `*=`, `/=` | Destra |
| 2 | Funzione freccia: `(p1, p2) => expr` / `p => expr` | Destra |
| 3 | Operatore ternario: `cond ? vero : falso` | Destra |
| 4 | OR logico: `o` (cortocircuito) | Sinistra |
| 5 | AND logico: `e` (cortocircuito) | Sinistra |
| 6 | Uguaglianza stretta: `==`, `!=` | Sinistra |
| 7 | Relazionali: `<`, `<=`, `>`, `>=` | Sinistra |
| 8 | Additivi: `+`, `-` | Sinistra |
| 9 | Moltiplicativi: `*`, `/`, `%` | Sinistra |
| 10 | Potenza: `**` | Destra |
| 11 | Unari prefissi: `-`, `+`, `non`, `tipoDi` | Destra |
| 12 | Postfissi: chiamata `f(a, b)`, proprietà `o.p`, indice `a[i]` | Sinistra |
| 13 | Primari: letterali (`numero`, `testo`, template, `vero`, `falso`, `nullo`), identificatori, `(expr)`, `[...]`, `{ k: v }`, `funzione (...) { ... }` | — |

---

## 4. Disambiguazioni Sintattiche Esplicite

1. **Funzione freccia vs espressione tra parentesi**: il parser esegue un breve lookahead (o
   parsing speculativo senza effetti collaterali) su `(...)` seguito da `=>` oppure `(...): Tipo =>`
   e su `Identificatore =>` per riconoscere le funzioni freccia senza ambiguità.
2. **Blocco `{ ... }` vs oggetto letterale `{ k: v }`**:
   - in posizione di **istruzione**, `{ ... }` è un blocco di istruzioni;
   - in posizione di **espressione**, `{ ... }` è un oggetto letterale (`{}` = oggetto vuoto;
     `{ chiave: valore, ... }` e forma abbreviata `{ chiave }` dove `chiave` è un identificatore in
     ambito);
   - nel corpo di una funzione freccia, `x => ({ a: x })` restituisce un oggetto letterale mentre
     `x => { ritorna x + 1 }` è un blocco di istruzioni.
3. **Parole vietate OOP, `===`/`!==` e operatori logici JS (`&&`, `||`, `!`)**: intercettati
   direttamente durante il lessico/parsing per produrre i messaggi didattici dedicati in italiano
   (suggerendo rispettivamente funzioni/oggetti semplici, `==`/`!=` e `e`/`o`/`non`) invece di
   errori generici di sintassi.
