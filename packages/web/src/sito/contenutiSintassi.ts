export type IdSezioneSintassi =
  | "linguaggio"
  | "tipi"
  | "matematica"
  | "grafica"
  | "agenti";

export interface VoceRiferimentoSintassi {
  readonly forma: string;
  readonly descrizione: string;
  readonly esempio: string;
}

export interface SezioneSintassi {
  readonly id: IdSezioneSintassi;
  readonly etichetta: string;
  readonly introduzione: string;
  readonly voci: readonly VoceRiferimentoSintassi[];
}

export const NOTA_SENZA_CLASSI =
  "Calvino aderisce al sottoinsieme procedurale e funzionale di TypeScript: sceglie la leggerezza di funzioni, liste e oggetti semplici, escludendo classi, ereditarietà, this e new per evitare zavorre concettuali nei primi passi.";

export const SEZIONI_SINTASSI: readonly SezioneSintassi[] = [
  {
    id: "linguaggio",
    etichetta: "Parole chiave",
    introduzione:
      "Un vocabolario sobrio e tutto italiano: ogni parola chiave nomina esattamente l'azione che compie.",
    voci: [
      {
        forma: "costante nome = valore",
        descrizione: "Lega un nome a un valore che resta immutabile.",
        esempio: "costante pi = 3.14159",
      },
      {
        forma: "variabile nome = valore",
        descrizione: "Crea una variabile che può aggiornarsi nel tempo.",
        esempio: "variabile passi = 0",
      },
      {
        forma: "funzione nome(p: tipo): tipo { ... }",
        descrizione: "Definisce una funzione con parametri e tipo di ritorno; restituisce con ritorna.",
        esempio: "funzione doppio(x: numero): numero { ritorna x * 2 }",
      },
      {
        forma: "se (...) { ... } altrimenti { ... }",
        descrizione: "Sceglie un ramo di esecuzione in base a una condizione booleana.",
        esempio: 'se (n > 0) { stampa("positivo") }',
      },
      {
        forma: "per (variabile i = 0; i < n; i = i + 1) { ... }",
        descrizione: "Ciclo a contatore; con per (costante x di lista) scorre direttamente una lista.",
        esempio: "per (costante x di [1, 2, 3]) { stampa(x) }",
      },
      {
        forma: "mentre (condizione) { ... }",
        descrizione: "Ripete il blocco finché la condizione resta vera; ammette interrompi e continua.",
        esempio: "mentre (n > 1) { n = n - 1 }",
      },
      {
        forma: "scegli (valore) { caso ...: predefinito: }",
        descrizione: "Confronta un valore contro più casi distinti.",
        esempio: 'scegli (segno) { caso 1: stampa("+") interrompi }',
      },
      {
        forma: "tipo Nome = ...",
        descrizione: "Crea un nome leggibile per una struttura oggetto, una lista o un'unione di tipi.",
        esempio: "tipo Punto = { x: numero, y: numero }",
      },
    ],
  },
  {
    id: "tipi",
    etichetta: "Tipi, operatori e globali",
    introduzione:
      "I tipi prevengono gli equivoci prima ancora che il programma parta; le funzioni globali sono pronte fin dalla prima riga.",
    voci: [
      {
        forma: "numero · testo · booleano · vuoto · qualsiasi",
        descrizione: "I tipi fondamentali di Calvino (i booleani valgono vero o falso; assenza: nullo).",
        esempio: 'costante attivo: booleano = vero',
      },
      {
        forma: "Lista<T> · Agente · Cella",
        descrizione: "Liste tipizzate e tipi integrati per le simulazioni ad agenti.",
        esempio: "costante voti: Lista<numero> = [7, 8, 9]",
      },
      {
        forma: "e · o · non",
        descrizione: "Operatori logici scritti in italiano chiaro.",
        esempio: "se (x >= 0 e non finito) { ... }",
      },
      {
        forma: "stampa(...valori)",
        descrizione: "Scrive uno o più valori nella console.",
        esempio: 'stampa("Risultato:", 42)',
      },
      {
        forma: "inTesto · inNumero · inBooleano",
        descrizione: "Conversioni esplicite e sicure tra tipi di base.",
        esempio: 'inTesto(2026) + "!"',
      },
      {
        forma: "intervallo(inizio, fine, passo?)",
        descrizione: "Costruisce una lista di numeri in progressione aritmetica.",
        esempio: "intervallo(0, 10, 2)",
      },
      {
        forma: "chiavi(ogg) · valori(ogg)",
        descrizione: "Restituiscono le chiavi o i valori di un oggetto.",
        esempio: "chiavi({ x: 1, y: 2 })",
      },
    ],
  },
  {
    id: "matematica",
    etichetta: "Matematica",
    introduzione:
      "Costanti universali e funzioni numeriche essenziali per algebra, geometria e fisica.",
    voci: [
      {
        forma: "Matematica.PI · Matematica.E",
        descrizione: "Costante pi greco e base dei logaritmi naturali.",
        esempio: "2 * Matematica.PI * raggio",
      },
      {
        forma: "Matematica.radice(x) · potenza(a, b)",
        descrizione: "Radice quadrata ed elevamento a potenza.",
        esempio: "Matematica.radice(Matematica.potenza(3, 2) + 16)",
      },
      {
        forma: "Matematica.arrotonda · pavimento · soffitto",
        descrizione: "Arrotondamento all'intero più vicino, per difetto o per eccesso.",
        esempio: "Matematica.arrotonda(3.7)",
      },
      {
        forma: "Matematica.seno · coseno · tangente",
        descrizione: "Funzioni trigonometriche con angoli in radianti.",
        esempio: "Matematica.coseno(Matematica.PI / 3)",
      },
      {
        forma: "Matematica.assoluto · minimo · massimo",
        descrizione: "Valore assoluto e selezione di minimo e massimo.",
        esempio: "Matematica.massimo(12, 45, 7)",
      },
      {
        forma: "Matematica.logaritmo · divisioneIntera · casuale",
        descrizione: "Logaritmo naturale, quoziente intero e numero casuale in [0, 1).",
        esempio: "Matematica.divisioneIntera(17, 5)",
      },
    ],
  },
  {
    id: "grafica",
    etichetta: "Grafica",
    introduzione:
      "Una tela bidimensionale nello stile di Processing, interamente in italiano e animabile fotogramma per fotogramma.",
    voci: [
      {
        forma: "Grafica.creaTela(larghezza, altezza)",
        descrizione: "Apre la tela di disegno; interrogabile con larghezza(), altezza() e fotogramma().",
        esempio: "Grafica.creaTela(400, 300)",
      },
      {
        forma: "Grafica.sfondo · riempimento · contorno",
        descrizione: "Colorano sfondo, interno e bordo con nomi italiani, codici #RGB o valori (r, g, b).",
        esempio: 'Grafica.riempimento("azzurro")',
      },
      {
        forma: "Grafica.punto · linea · cerchio · ellisse · rettangolo · triangolo · arco",
        descrizione: "Primitive geometriche bidimensionali (più iniziaForma / vertice / terminaForma).",
        esempio: "Grafica.cerchio(200, 150, 80)",
      },
      {
        forma: "Grafica.scriviTesto · dimensioneTesto · allineamentoTesto",
        descrizione: "Tracciano didascalie e misure direttamente sulla tela.",
        esempio: 'Grafica.scriviTesto("Orbita", 20, 28)',
      },
      {
        forma: "Grafica.trasla · ruota · scala · salvaStile · ripristinaStile",
        descrizione: "Trasformazioni geometriche del sistema di riferimento.",
        esempio: "Grafica.trasla(200, 150); Grafica.ruota(0.5)",
      },
      {
        forma: "Grafica.anima · fotogrammiAlSecondo · suClickMouse · suTastoPremuto",
        descrizione: "Animazioni dal vivo e reazione a mouse e tastiera (mouseX(), mouseY(), tasto()).",
        esempio: "Grafica.anima(() => { ... })",
      },
    ],
  },
  {
    id: "agenti",
    etichetta: "Agenti",
    introduzione:
      "Un laboratorio di sistemi complessi nello stile di NetLogo: celle, agenti mobili, vicinato, diffusione e passi deterministici.",
    voci: [
      {
        forma: "Agenti.creaMondo(larghezza, altezza, opzioni?)",
        descrizione: "Crea la griglia del mondo (toroidale o a bordi chiusi, dimensioneCella, sfondo).",
        esempio: "Agenti.creaMondo(24, 20, { toroidale: vero })",
      },
      {
        forma: "Agenti.crea(n, specie?, init?) · tutti() · specie(nome) · conta(specie?)",
        descrizione: "Popola il mondo di agenti e ne interroga l'insieme per specie.",
        esempio: 'Agenti.crea(15, "formica", (f) => { f.impostaColore("oro") })',
      },
      {
        forma: "Agenti.chiedi(insieme, (a) => { ... })",
        descrizione: "Invita ogni agente o cella a eseguire la propria regola in ordine mescolato.",
        esempio: "Agenti.chiedi(Agenti.tutti(), (a) => { a.avanza(1) })",
      },
      {
        forma: "a.avanza · giraDestra · giraSinistra · orientaVerso · pennaGiu · riproduci · elimina",
        descrizione: "Movimento, tracce, interazione e ciclo vitale del singolo agente.",
        esempio: "a.giraDestra(Agenti.casualeTra(-30, 30)); a.avanza(1)",
      },
      {
        forma: "Agenti.celle() · cella(x, y) · diffondi(chiave, tasso) · evapora(chiave, fattore)",
        descrizione: "Proprietà ambientali sulle celle, diffusione conservativa ed evaporazione.",
        esempio: 'Agenti.diffondi("feromone", 0.25)',
      },
      {
        forma: "Agenti.semeCasuale · adOgniPasso · eseguiPassi · passiAlSecondo",
        descrizione: "Controllo del tempo e riproducibilità esatta delle simulazioni.",
        esempio: "Agenti.semeCasuale(42); Agenti.eseguiPassi(10)",
      },
    ],
  },
];
