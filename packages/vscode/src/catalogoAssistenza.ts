export type TipoVoceAssistenza =
  | "parolaChiave"
  | "tipo"
  | "funzioneGlobale"
  | "libreria"
  | "membro"
  | "costante"
  | "colore";

export type SpazioNomiAssistenza = "Matematica" | "Grafica" | "Agenti";

export interface VoceAssistenza {
  readonly nome: string;
  readonly spazioNomi?: SpazioNomiAssistenza;
  readonly tipo: TipoVoceAssistenza;
  readonly firma: string;
  readonly descrizione: string;
  readonly inserimento?: string;
}

export const VOCI_PAROLE_CHIAVE: readonly VoceAssistenza[] = [
  { nome: "costante", tipo: "parolaChiave", firma: "costante nome = valore", descrizione: "Dichiara un valore immutabile che non può essere riassegnato." },
  { nome: "variabile", tipo: "parolaChiave", firma: "variabile nome = valore", descrizione: "Dichiara una variabile il cui valore può cambiare nel tempo." },
  { nome: "funzione", tipo: "parolaChiave", firma: "funzione nome(param: tipo): tipo { ... }", descrizione: "Definisce una funzione riutilizzabile con parametri e tipo di ritorno." },
  { nome: "se", tipo: "parolaChiave", firma: "se (condizione) { ... }", descrizione: "Esegue un blocco di istruzioni solo se la condizione è vera." },
  { nome: "altrimenti", tipo: "parolaChiave", firma: "altrimenti { ... }", descrizione: "Specifica il blocco alternativo quando la condizione del 'se' è falsa." },
  { nome: "mentre", tipo: "parolaChiave", firma: "mentre (condizione) { ... }", descrizione: "Ripete un blocco di istruzioni finché la condizione resta vera." },
  { nome: "per", tipo: "parolaChiave", firma: "per (variabile i = 0; i < n; i = i + 1) { ... }", descrizione: "Esegue un ciclo con contatore oppure scorre una lista con 'per (costante x di lista)'." },
  { nome: "di", tipo: "parolaChiave", firma: "per (costante elemento di lista)", descrizione: "Collega la variabile del ciclo 'per' alla lista da scorrere." },
  { nome: "ritorna", tipo: "parolaChiave", firma: "ritorna espressione", descrizione: "Restituisce un valore dalla funzione corrente e ne termina l'esecuzione." },
  { nome: "interrompi", tipo: "parolaChiave", firma: "interrompi", descrizione: "Esce immediatamente dal ciclo o dal costrutto 'scegli' corrente." },
  { nome: "continua", tipo: "parolaChiave", firma: "continua", descrizione: "Salta al passo successivo del ciclo corrente." },
  { nome: "scegli", tipo: "parolaChiave", firma: "scegli (valore) { caso ...: ... }", descrizione: "Confronta un valore con più casi alternativi." },
  { nome: "caso", tipo: "parolaChiave", firma: "caso valore:", descrizione: "Introduce un ramo dentro un costrutto 'scegli'." },
  { nome: "predefinito", tipo: "parolaChiave", firma: "predefinito:", descrizione: "Introduce il ramo predefinito di un costrutto 'scegli' se nessun caso corrisponde." },
  { nome: "tipo", tipo: "parolaChiave", firma: "tipo Nome = ...", descrizione: "Definisce un alias di tipo personalizzato per rendere il codice più leggibile." },
  { nome: "vero", tipo: "costante", firma: "vero: booleano", descrizione: "Valore booleano vero." },
  { nome: "falso", tipo: "costante", firma: "falso: booleano", descrizione: "Valore booleano falso." },
  { nome: "nullo", tipo: "costante", firma: "nullo", descrizione: "Rappresenta l'assenza intenzionale di un valore." },
  { nome: "e", tipo: "parolaChiave", firma: "condizione1 e condizione2", descrizione: "Operatore logico E: vero solo se entrambe le condizioni sono vere." },
  { nome: "o", tipo: "parolaChiave", firma: "condizione1 o condizione2", descrizione: "Operatore logico O: vero se almeno una delle due condizioni è vera." },
  { nome: "non", tipo: "parolaChiave", firma: "non condizione", descrizione: "Operatore logico di negazione: inverte vero in falso e viceversa." },
];

export const VOCI_TIPI: readonly VoceAssistenza[] = [
  { nome: "numero", tipo: "tipo", firma: "numero", descrizione: "Tipo numerico (interi e decimali)." },
  { nome: "testo", tipo: "tipo", firma: "testo", descrizione: "Tipo per sequenze di caratteri tra virgolette." },
  { nome: "booleano", tipo: "tipo", firma: "booleano", descrizione: "Tipo logico che ammette solo vero o falso." },
  { nome: "vuoto", tipo: "tipo", firma: "vuoto", descrizione: "Indica che una funzione non restituisce alcun valore." },
  { nome: "qualsiasi", tipo: "tipo", firma: "qualsiasi", descrizione: "Accetta qualsiasi tipo di valore Calvino." },
  { nome: "Lista", tipo: "tipo", firma: "Lista<TipoElemento>", descrizione: "Collezione ordinata di elementi dello stesso tipo.", inserimento: "Lista<${1:numero}>" },
  { nome: "Agente", tipo: "tipo", firma: "Agente", descrizione: "Tipo di un agente autonomo creato dalla libreria Agenti." },
  { nome: "Cella", tipo: "tipo", firma: "Cella", descrizione: "Tipo di una cella della griglia del mondo di Agenti." },
];

export const VOCI_GLOBALI: readonly VoceAssistenza[] = [
  { nome: "stampa", tipo: "funzioneGlobale", firma: "stampa(...valori): vuoto", descrizione: "Stampa uno o più valori nella console.", inserimento: "stampa(${1:valore})" },
  { nome: "inTesto", tipo: "funzioneGlobale", firma: "inTesto(valore): testo", descrizione: "Converte qualsiasi valore in testo.", inserimento: "inTesto(${1:valore})" },
  { nome: "inNumero", tipo: "funzioneGlobale", firma: "inNumero(valore): numero", descrizione: "Converte un testo o booleano in numero.", inserimento: "inNumero(${1:valore})" },
  { nome: "inBooleano", tipo: "funzioneGlobale", firma: "inBooleano(valore): booleano", descrizione: "Converte un valore in booleano (vero o falso).", inserimento: "inBooleano(${1:valore})" },
  { nome: "intervallo", tipo: "funzioneGlobale", firma: "intervallo(inizio, fine, passo?): Lista<numero>", descrizione: "Crea una lista di numeri da inizio fino a fine (escluso).", inserimento: "intervallo(${1:0}, ${2:10})" },
  { nome: "chiavi", tipo: "funzioneGlobale", firma: "chiavi(oggetto): Lista<testo>", descrizione: "Restituisce la lista dei nomi delle proprietà di un oggetto.", inserimento: "chiavi(${1:oggetto})" },
  { nome: "valori", tipo: "funzioneGlobale", firma: "valori(oggetto): Lista<qualsiasi>", descrizione: "Restituisce la lista dei valori contenuti in un oggetto.", inserimento: "valori(${1:oggetto})" },
];

export const VOCI_LIBRERIE: readonly VoceAssistenza[] = [
  { nome: "Matematica", tipo: "libreria", firma: "Matematica", descrizione: "Libreria matematica standard con costanti (PI, E) e funzioni numeriche in italiano." },
  { nome: "Grafica", tipo: "libreria", firma: "Grafica", descrizione: "Libreria per disegni 2D, animazioni e interazione mouse/tastiera in italiano." },
  { nome: "Agenti", tipo: "libreria", firma: "Agenti", descrizione: "Libreria per simulazioni ad agenti autonomi e mondi a celle nello stile di NetLogo." },
];

export const VOCI_MEMBRI_MATEMATICA: readonly VoceAssistenza[] = [
  { nome: "PI", spazioNomi: "Matematica", tipo: "costante", firma: "Matematica.PI: numero", descrizione: "Costante pi greco (circa 3.14159265)." },
  { nome: "E", spazioNomi: "Matematica", tipo: "costante", firma: "Matematica.E: numero", descrizione: "Costante di Eulero (circa 2.71828182)." },
  { nome: "radice", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.radice(x: numero): numero", descrizione: "Calcola la radice quadrata di x.", inserimento: "radice(${1:x})" },
  { nome: "potenza", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.potenza(base: numero, esponente: numero): numero", descrizione: "Eleva la base all'esponente indicato.", inserimento: "potenza(${1:base}, ${2:esponente})" },
  { nome: "assoluto", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.assoluto(x: numero): numero", descrizione: "Restituisce il valore assoluto (non negativo) di x.", inserimento: "assoluto(${1:x})" },
  { nome: "arrotonda", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.arrotonda(x: numero): numero", descrizione: "Arrotonda x all'intero più vicino.", inserimento: "arrotonda(${1:x})" },
  { nome: "pavimento", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.pavimento(x: numero): numero", descrizione: "Arrotonda x per difetto all'intero inferiore.", inserimento: "pavimento(${1:x})" },
  { nome: "soffitto", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.soffitto(x: numero): numero", descrizione: "Arrotonda x per eccesso all'intero superiore.", inserimento: "soffitto(${1:x})" },
  { nome: "minimo", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.minimo(a, b, ...): numero", descrizione: "Restituisce il valore più piccolo tra i numeri passati.", inserimento: "minimo(${1:a}, ${2:b})" },
  { nome: "massimo", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.massimo(a, b, ...): numero", descrizione: "Restituisce il valore più grande tra i numeri passati.", inserimento: "massimo(${1:a}, ${2:b})" },
  { nome: "seno", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.seno(radianti: numero): numero", descrizione: "Calcola il seno di un angolo espresso in radianti.", inserimento: "seno(${1:angolo})" },
  { nome: "coseno", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.coseno(radianti: numero): numero", descrizione: "Calcola il coseno di un angolo espresso in radianti.", inserimento: "coseno(${1:angolo})" },
  { nome: "tangente", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.tangente(radianti: numero): numero", descrizione: "Calcola la tangente di un angolo espresso in radianti.", inserimento: "tangente(${1:angolo})" },
  { nome: "logaritmo", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.logaritmo(x: numero): numero", descrizione: "Calcola il logaritmo naturale (in base E) di x.", inserimento: "logaritmo(${1:x})" },
  { nome: "casuale", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.casuale(): numero", descrizione: "Restituisce un numero casuale decimale tra 0 (incluso) e 1 (escluso).", inserimento: "casuale()" },
  { nome: "divisioneIntera", spazioNomi: "Matematica", tipo: "membro", firma: "Matematica.divisioneIntera(a: numero, b: numero): numero", descrizione: "Restituisce il quoziente intero della divisione tra a e b.", inserimento: "divisioneIntera(${1:a}, ${2:b})" },
];

export const VOCI_MEMBRI_GRAFICA: readonly VoceAssistenza[] = [
  { nome: "creaTela", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.creaTela(larghezza, altezza): vuoto", descrizione: "Crea la tela di disegno con larghezza e altezza in pixel.", inserimento: "creaTela(${1:400}, ${2:300})" },
  { nome: "sfondo", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.sfondo(colore): vuoto", descrizione: "Colora l'intero sfondo della tela con un colore italiano, esadecimale o RGB.", inserimento: "sfondo(\"${1:nero}\")" },
  { nome: "larghezza", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.larghezza(): numero", descrizione: "Restituisce la larghezza attuale della tela in pixel.", inserimento: "larghezza()" },
  { nome: "altezza", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.altezza(): numero", descrizione: "Restituisce l'altezza attuale della tela in pixel.", inserimento: "altezza()" },
  { nome: "fotogramma", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.fotogramma(): numero", descrizione: "Restituisce il numero di fotogrammi disegnati finora.", inserimento: "fotogramma()" },
  { nome: "punto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.punto(x, y): vuoto", descrizione: "Disegna un singolo punto alle coordinate (x, y).", inserimento: "punto(${1:x}, ${2:y})" },
  { nome: "linea", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.linea(x1, y1, x2, y2): vuoto", descrizione: "Disegna un segmento da (x1, y1) a (x2, y2).", inserimento: "linea(${1:x1}, ${2:y1}, ${3:x2}, ${4:y2})" },
  { nome: "rettangolo", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.rettangolo(x, y, larghezza, altezza, raggio?): vuoto", descrizione: "Disegna un rettangolo con angoli eventualmente arrotondati.", inserimento: "rettangolo(${1:x}, ${2:y}, ${3:100}, ${4:60})" },
  { nome: "quadrato", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.quadrato(x, y, lato, raggio?): vuoto", descrizione: "Disegna un quadrato dato angolo in alto a sinistra e lato.", inserimento: "quadrato(${1:x}, ${2:y}, ${3:80})" },
  { nome: "cerchio", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.cerchio(x, y, diametro): vuoto", descrizione: "Disegna un cerchio centrato in (x, y) con il diametro indicato.", inserimento: "cerchio(${1:x}, ${2:y}, ${3:50})" },
  { nome: "ellisse", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.ellisse(x, y, larghezza, altezza): vuoto", descrizione: "Disegna un'ellisse centrata in (x, y).", inserimento: "ellisse(${1:x}, ${2:y}, ${3:80}, ${4:50})" },
  { nome: "triangolo", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.triangolo(x1, y1, x2, y2, x3, y3): vuoto", descrizione: "Disegna un triangolo dati i tre vertici.", inserimento: "triangolo(${1:x1}, ${2:y1}, ${3:x2}, ${4:y2}, ${5:x3}, ${6:y3})" },
  { nome: "arco", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.arco(x, y, larghezza, altezza, inizio, fine): vuoto", descrizione: "Disegna un arco di ellisse tra due angoli.", inserimento: "arco(${1:x}, ${2:y}, ${3:100}, ${4:100}, ${5:0}, ${6:Matematica.PI})" },
  { nome: "iniziaForma", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.iniziaForma(): vuoto", descrizione: "Inizia la definizione di un poligono personalizzato tramite vertici.", inserimento: "iniziaForma()" },
  { nome: "vertice", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.vertice(x, y): vuoto", descrizione: "Aggiunge un vertice al poligono aperto con iniziaForma().", inserimento: "vertice(${1:x}, ${2:y})" },
  { nome: "terminaForma", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.terminaForma(chiudi?): vuoto", descrizione: "Conclude e disegna il poligono iniziato con iniziaForma().", inserimento: "terminaForma(${1:vero})" },
  { nome: "scriviTesto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.scriviTesto(contenuto, x, y): vuoto", descrizione: "Scrive del testo sulla tela nella posizione (x, y).", inserimento: "scriviTesto(${1:\"Ciao\"}, ${2:20}, ${3:30})" },
  { nome: "dimensioneTesto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.dimensioneTesto(px): vuoto", descrizione: "Imposta la dimensione in pixel del testo disegnato sulla tela.", inserimento: "dimensioneTesto(${1:16})" },
  { nome: "allineamentoTesto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.allineamentoTesto(orizzontale, verticale?): vuoto", descrizione: "Imposta l'allineamento del testo (sinistra, centro, destra).", inserimento: "allineamentoTesto(\"${1:centro}\")" },
  { nome: "riempimento", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.riempimento(colore): vuoto", descrizione: "Imposta il colore interno delle forme disegnate.", inserimento: "riempimento(\"${1:rosso}\")" },
  { nome: "nessunRiempimento", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.nessunRiempimento(): vuoto", descrizione: "Disattiva il riempimento interno delle forme successive.", inserimento: "nessunRiempimento()" },
  { nome: "contorno", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.contorno(colore): vuoto", descrizione: "Imposta il colore del bordo e delle linee.", inserimento: "contorno(\"${1:bianco}\")" },
  { nome: "nessunContorno", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.nessunContorno(): vuoto", descrizione: "Disattiva il bordo delle forme successive.", inserimento: "nessunContorno()" },
  { nome: "spessoreContorno", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.spessoreContorno(px): vuoto", descrizione: "Imposta lo spessore in pixel di linee e bordi.", inserimento: "spessoreContorno(${1:2})" },
  { nome: "trasla", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.trasla(dx, dy): vuoto", descrizione: "Sposta l'origine del sistema di coordinate di (dx, dy).", inserimento: "trasla(${1:dx}, ${2:dy})" },
  { nome: "ruota", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.ruota(angolo): vuoto", descrizione: "Ruota il sistema di coordinate dell'angolo indicato.", inserimento: "ruota(${1:angolo})" },
  { nome: "scala", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.scala(fattoreX, fattoreY?): vuoto", descrizione: "Ingrandisce o riduce le forme disegnate successivamente.", inserimento: "scala(${1:1.5})" },
  { nome: "modalitaAngoli", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.modalitaAngoli(unita): vuoto", descrizione: "Sceglie se esprimere gli angoli in \"radianti\" o \"gradi\".", inserimento: "modalitaAngoli(\"${1:gradi}\")" },
  { nome: "salvaStile", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.salvaStile(): vuoto", descrizione: "Salva stili e trasformazioni correnti per ripristinarli poi.", inserimento: "salvaStile()" },
  { nome: "ripristinaStile", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.ripristinaStile(): vuoto", descrizione: "Ripristina stili e trasformazioni salvati con salvaStile().", inserimento: "ripristinaStile()" },
  { nome: "anima", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.anima(() => { ... }): vuoto", descrizione: "Registra una funzione eseguita ripetutamente a ogni fotogramma.", inserimento: "anima(() => {\n  ${1:// disegno fotogramma}\n})" },
  { nome: "fotogrammiAlSecondo", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.fotogrammiAlSecondo(fps): vuoto", descrizione: "Imposta la velocità dell'animazione (tra 1 e 60 fotogrammi al secondo).", inserimento: "fotogrammiAlSecondo(${1:30})" },
  { nome: "fermaCiclo", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.fermaCiclo(): vuoto", descrizione: "Mette in pausa l'animazione registrata con Grafica.anima.", inserimento: "fermaCiclo()" },
  { nome: "riprendiCiclo", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.riprendiCiclo(): vuoto", descrizione: "Riprende l'animazione precedentemente fermata.", inserimento: "riprendiCiclo()" },
  { nome: "ridisegna", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.ridisegna(): vuoto", descrizione: "Esegue un singolo fotogramma dell'animazione.", inserimento: "ridisegna()" },
  { nome: "mouseX", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.mouseX(): numero", descrizione: "Restituisce la coordinata X del mouse sulla tela.", inserimento: "mouseX()" },
  { nome: "mouseY", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.mouseY(): numero", descrizione: "Restituisce la coordinata Y del mouse sulla tela.", inserimento: "mouseY()" },
  { nome: "mousePremuto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.mousePremuto(): booleano", descrizione: "Restituisce vero se il pulsante del mouse è premuto.", inserimento: "mousePremuto()" },
  { nome: "tastoPremuto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.tastoPremuto(): booleano", descrizione: "Restituisce vero se un tasto della tastiera è premuto.", inserimento: "tastoPremuto()" },
  { nome: "tasto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.tasto(): testo", descrizione: "Restituisce il nome dell'ultimo tasto premuto.", inserimento: "tasto()" },
  { nome: "suClickMouse", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.suClickMouse(() => { ... }): vuoto", descrizione: "Registra un'azione da eseguire al clic del mouse sulla tela.", inserimento: "suClickMouse(() => {\n  ${1}\n})" },
  { nome: "suPressioneMouse", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.suPressioneMouse(() => { ... }): vuoto", descrizione: "Registra un'azione alla pressione del pulsante del mouse.", inserimento: "suPressioneMouse(() => {\n  ${1}\n})" },
  { nome: "suRilascioMouse", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.suRilascioMouse(() => { ... }): vuoto", descrizione: "Registra un'azione al rilascio del pulsante del mouse.", inserimento: "suRilascioMouse(() => {\n  ${1}\n})" },
  { nome: "suMovimentoMouse", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.suMovimentoMouse(() => { ... }): vuoto", descrizione: "Registra un'azione al movimento del mouse sulla tela.", inserimento: "suMovimentoMouse(() => {\n  ${1}\n})" },
  { nome: "suTastoPremuto", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.suTastoPremuto((tasto) => { ... }): vuoto", descrizione: "Registra un'azione alla pressione di un tasto sulla tela.", inserimento: "suTastoPremuto((tasto) => {\n  ${1}\n})" },
  { nome: "suTastoRilasciato", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.suTastoRilasciato((tasto) => { ... }): vuoto", descrizione: "Registra un'azione al rilascio di un tasto sulla tela.", inserimento: "suTastoRilasciato((tasto) => {\n  ${1}\n})" },
  { nome: "mappa", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.mappa(valore, inizio1, fine1, inizio2, fine2): numero", descrizione: "Rimappa linearmente un numero da un intervallo a un altro.", inserimento: "mappa(${1:valore}, ${2:0}, ${3:100}, ${4:0}, ${5:1})" },
  { nome: "limita", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.limita(valore, minimo, massimo): numero", descrizione: "Costringe un numero dentro l'intervallo [minimo, massimo].", inserimento: "limita(${1:valore}, ${2:0}, ${3:100})" },
  { nome: "distanza", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.distanza(x1, y1, x2, y2): numero", descrizione: "Calcola la distanza euclidea tra due punti.", inserimento: "distanza(${1:x1}, ${2:y1}, ${3:x2}, ${4:y2})" },
  { nome: "interpola", spazioNomi: "Grafica", tipo: "membro", firma: "Grafica.interpola(inizio, fine, frazione): numero", descrizione: "Calcola il valore intermedio tra inizio e fine secondo la frazione (0..1).", inserimento: "interpola(${1:inizio}, ${2:fine}, ${3:0.5})" },
];

export const VOCI_MEMBRI_AGENTI: readonly VoceAssistenza[] = [
  { nome: "creaMondo", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.creaMondo(larghezza, altezza, opzioni?): vuoto", descrizione: "Crea la griglia del mondo ad agenti (toroidale o a bordi chiusi).", inserimento: "creaMondo(${1:20}, ${2:15}, { dimensioneCella: 20, toroidale: vero })" },
  { nome: "larghezzaMondo", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.larghezzaMondo(): numero", descrizione: "Restituisce il numero di colonne del mondo.", inserimento: "larghezzaMondo()" },
  { nome: "altezzaMondo", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.altezzaMondo(): numero", descrizione: "Restituisce il numero di righe del mondo.", inserimento: "altezzaMondo()" },
  { nome: "passo", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.passo(): numero", descrizione: "Restituisce il numero di passi eseguiti finora nella simulazione.", inserimento: "passo()" },
  { nome: "pulisciTracce", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.pulisciTracce(): vuoto", descrizione: "Cancella tutte le scie lasciate dalla penna degli agenti.", inserimento: "pulisciTracce()" },
  { nome: "azzeraMondo", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.azzeraMondo(): vuoto", descrizione: "Rimuove agenti, tracce e proprietà delle celle mantenendo il mondo.", inserimento: "azzeraMondo()" },
  { nome: "crea", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.crea(quantita, specie?, init?): Lista<Agente>", descrizione: "Crea nuovi agenti della specie indicata e li inizializza con una funzione.", inserimento: "crea(${1:10}, \"${2:agente}\", (a) => {\n  ${3:a.impostaColore(\"oro\")}\n})" },
  { nome: "tutti", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.tutti(): Lista<Agente>", descrizione: "Restituisce la lista di tutti gli agenti vivi nel mondo.", inserimento: "tutti()" },
  { nome: "specie", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.specie(nome: testo): Lista<Agente>", descrizione: "Restituisce tutti gli agenti vivi appartenenti alla specie indicata.", inserimento: "specie(\"${1:pecora}\")" },
  { nome: "conta", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.conta(specie?): numero", descrizione: "Conta gli agenti vivi nel mondo (tutti o di una specie specifica).", inserimento: "conta(${1:\"pecora\"})" },
  { nome: "chiedi", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.chiedi(insieme, (elemento) => { ... }): vuoto", descrizione: "Esegue un'azione per ciascun agente o cella in ordine casuale mescolato.", inserimento: "chiedi(${1:Agenti.tutti()}, (a) => {\n  ${2:a.avanza(1)}\n})" },
  { nome: "celle", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.celle(): Lista<Cella>", descrizione: "Restituisce tutte le celle della griglia del mondo.", inserimento: "celle()" },
  { nome: "cella", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.cella(x, y): Cella", descrizione: "Restituisce la cella alle coordinate intere (x, y).", inserimento: "cella(${1:x}, ${2:y})" },
  { nome: "diffondi", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.diffondi(chiave, tasso): vuoto", descrizione: "Diffonde in modo conservativo una proprietà numerica tra celle vicine.", inserimento: "diffondi(\"${1:feromone}\", ${2:0.25})" },
  { nome: "evapora", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.evapora(chiave, fattore): vuoto", descrizione: "Riduce progressivamente il valore di una proprietà numerica su tutte le celle.", inserimento: "evapora(\"${1:feromone}\", ${2:0.1})" },
  { nome: "adOgniPasso", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.adOgniPasso(() => { ... }): vuoto", descrizione: "Registra la funzione da eseguire a ogni passo della simulazione.", inserimento: "adOgniPasso(() => {\n  ${1:// regole del turno}\n})" },
  { nome: "eseguiPasso", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.eseguiPasso(): vuoto", descrizione: "Esegue immediatamente un singolo passo della simulazione.", inserimento: "eseguiPasso()" },
  { nome: "eseguiPassi", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.eseguiPassi(n): vuoto", descrizione: "Esegue esattamente n passi della simulazione in modo deterministico.", inserimento: "eseguiPassi(${1:10})" },
  { nome: "passiAlSecondo", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.passiAlSecondo(pps): vuoto", descrizione: "Imposta la velocità della simulazione dal vivo (da 1 a 60 passi al secondo).", inserimento: "passiAlSecondo(${1:10})" },
  { nome: "ferma", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.ferma(): vuoto", descrizione: "Mette in pausa il ciclo automatico della simulazione.", inserimento: "ferma()" },
  { nome: "riprendi", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.riprendi(): vuoto", descrizione: "Riprende il ciclo automatico della simulazione.", inserimento: "riprendi()" },
  { nome: "semeCasuale", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.semeCasuale(seme): vuoto", descrizione: "Imposta il seme del generatore casuale per simulazioni riproducibili.", inserimento: "semeCasuale(${1:42})" },
  { nome: "casualeTra", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.casualeTra(minimo, massimo): numero", descrizione: "Restituisce un numero decimale casuale nell'intervallo [minimo, massimo).", inserimento: "casualeTra(${1:-30}, ${2:30})" },
  { nome: "interoCasuale", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.interoCasuale(minimo, massimo): numero", descrizione: "Restituisce un numero intero casuale tra minimo e massimo inclusi.", inserimento: "interoCasuale(${1:1}, ${2:6})" },
  { nome: "scegliCasuale", spazioNomi: "Agenti", tipo: "membro", firma: "Agenti.scegliCasuale(lista): qualsiasi", descrizione: "Estrae casualmente un elemento da una lista non vuota.", inserimento: "scegliCasuale(${1:lista})" },
];

export const VOCI_GENERALI: readonly VoceAssistenza[] = [
  ...VOCI_PAROLE_CHIAVE,
  ...VOCI_TIPI,
  ...VOCI_GLOBALI,
  ...VOCI_LIBRERIE,
];

export function ottieniMembriSpazioNomi(
  spazioNomi: SpazioNomiAssistenza,
): readonly VoceAssistenza[] {
  switch (spazioNomi) {
    case "Matematica":
      return VOCI_MEMBRI_MATEMATICA;
    case "Grafica":
      return VOCI_MEMBRI_GRAFICA;
    case "Agenti":
      return VOCI_MEMBRI_AGENTI;
  }
}

export function trovaVoceAssistenza(
  identificatore: string,
  spazioNomi?: SpazioNomiAssistenza,
): VoceAssistenza | undefined {
  if (spazioNomi) {
    return ottieniMembriSpazioNomi(spazioNomi).find((v) => v.nome === identificatore);
  }
  return VOCI_GENERALI.find((v) => v.nome === identificatore);
}
