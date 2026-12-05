export interface LezioneTutorial {
  readonly id: string;
  readonly numero: number;
  readonly titolo: string;
  readonly sottotitolo: string;
  readonly spiegazione: string;
  readonly codice: string;
  readonly cosaOsservare: string;
}

export const LEZIONI_TUTORIAL: readonly LezioneTutorial[] = [
  {
    id: "il_primo_segno",
    numero: 1,
    titolo: "Il primo segno",
    sottotitolo: "Chiedere al calcolatore di scrivere parole e numeri",
    spiegazione:
      "Ogni programma comincia da un gesto minimo: lasciare un segno leggibile sullo schermo. Con stampa(...) puoi mostrare una frase racchiusa tra virgolette oppure il risultato esatto di un calcolo, senza dover conoscere alcuna formula in lingua straniera.",
    codice: [
      "// Il nostro primo programma in Calvino",
      'stampa("Benvenuto nel laboratorio di Calvino!")',
      'stampa("Quanti secondi ha un giorno?", 24 * 60 * 60)',
    ].join("\n"),
    cosaOsservare:
      "Prova a cambiare la frase tra virgolette oppure aggiungi un'altra moltiplicazione dentro stampa(...).",
  },
  {
    id: "nomi_e_tipi",
    numero: 2,
    titolo: "Dare un nome alle cose",
    sottotitolo: "Costanti immutabili, variabili mobili e tipi esatti",
    spiegazione:
      "Per ragionare con chiarezza conviene dare un nome preciso a ciò che osserviamo. Usa costante quando un valore non dovrà cambiare e variabile quando invece si aggiornerà lungo il percorso. Calvino controlla sempre che numeri, testi e valori booleani (vero o falso) non si confondano tra loro.",
    codice: [
      'costante pianeta: testo = "Terra"',
      "costante raggioKm: numero = 6371",
      "variabile giri = 1",
      "giri = giri + 2",
      "costante circonferenza = Matematica.arrotonda(2 * Matematica.PI * raggioKm)",
      'stampa("Pianeta:", pianeta, "· Circonferenza (km):", circonferenza)',
      'stampa("Distanza in", giri, "giri (km):", circonferenza * giri)',
    ].join("\n"),
    cosaOsservare:
      "Prova a scrivere pianeta = \"Marte\" in fondo: l'interprete ti spiegherà in italiano perché una costante non si può riassegnare.",
  },
  {
    id: "bivi_e_scelte",
    numero: 3,
    titolo: "Bivi e scelte",
    sottotitolo: "Prendere decisioni con se, altrimenti, e, o, non",
    spiegazione:
      "Un programma diventa interessante nel momento in cui incontra un bivio. Con se e altrimenti scegliamo la strada in base a una condizione; gli operatori logici e, o, non si scrivono come parole quotidiane e si leggono ad alta voce senza fatica.",
    codice: [
      "costante temperatura = 18",
      "costante piove = falso",
      "",
      "se (temperatura >= 15 e non piove) {",
      '  stampa("Giornata limpida: si esce a osservare le stelle.")',
      "} altrimenti se (piove) {",
      '  stampa("Meglio portare l\'ombrello e un taccuino asciutto.")',
      "} altrimenti {",
      '  stampa("Aria fresca: serve una giacca prima di partire.")',
      "}",
    ].join("\n"),
    cosaOsservare:
      "Cambia temperatura o imposta piove = vero per verificare quale ramo viene imboccato.",
  },
  {
    id: "ripetere_con_misura",
    numero: 4,
    titolo: "Ripetere con misura",
    sottotitolo: "Cicli ordinati con per, mentre e intervallo",
    spiegazione:
      "Dove l'occhio umano si stancherebbe dopo dieci passi, un ciclo percorre cento tappe con la stessa pazienza. Con per governi un contatore preciso; con mentre ripeti un'azione finché una condizione resta vera.",
    codice: [
      "// Calcoliamo la somma dei primi 10 numeri quadrati",
      "variabile somma = 0",
      "per (variabile n = 1; n <= 10; n = n + 1) {",
      "  somma = somma + n * n",
      "}",
      'stampa("Somma dei quadrati da 1 a 10:", somma)',
      "",
      "// Raddoppiamo finché non superiamo 100",
      "variabile valore = 1",
      "mentre (valore <= 100) {",
      "  valore = valore * 2",
      "}",
      'stampa("Prima potenza di 2 oltre 100:", valore)',
    ].join("\n"),
    cosaOsservare:
      "Prova a sostituire 10 con 20 nel ciclo per oppure 100 con 1000 nel ciclo mentre.",
  },
  {
    id: "costruire_strumenti",
    numero: 5,
    titolo: "Costruire strumenti con le funzioni",
    sottotitolo: "Racchiudere un'idea in una funzione riutilizzabile",
    spiegazione:
      "Quando un calcolo ritorna più volte, conviene dargli forma propria: una funzione riceve ingressi tipizzati, compie un ragionamento preciso e restituisce il risultato con ritorna. Così i problemi complessi si scompongono in gesti semplici e chiari.",
    codice: [
      "funzione areaCerchio(raggio: numero): numero {",
      "  ritorna Matematica.PI * raggio * raggio",
      "}",
      "",
      "funzione formattaArea(raggio: numero): testo {",
      "  costante area = Matematica.arrotonda(areaCerchio(raggio) * 100) / 100",
      '  ritorna "raggio " + inTesto(raggio) + " -> area " + inTesto(area)',
      "}",
      "",
      "stampa(formattaArea(3))",
      "stampa(formattaArea(7))",
    ].join("\n"),
    cosaOsservare:
      "Aggiungi una chiamata stampa(formattaArea(10)) oppure scrivi una funzione circonferenza(raggio: numero): numero.",
  },
  {
    id: "collezioni_e_mappe",
    numero: 6,
    titolo: "Collezioni e mappe di dati",
    sottotitolo: "Liste ordinate, oggetti leggeri e cicli per ... di",
    spiegazione:
      "Le idee raramente viaggiano da sole: si dispongono in elenchi e piccoli archivi. In Calvino una Lista raccoglie elementi omogenei e un oggetto riunisce proprietà nominate, senza il peso di classi né gerarchie.",
    codice: [
      "tipo Stella = { nome: testo, distanzaAnniLuce: numero }",
      "",
      "costante catalogo: Lista<Stella> = [",
      '  { nome: "Proxima Centauri", distanzaAnniLuce: 4.2 },',
      '  { nome: "Sirio", distanzaAnniLuce: 8.6 },',
      '  { nome: "Vega", distanzaAnniLuce: 25.0 }',
      "]",
      "",
      "per (costante astro di catalogo) {",
      '  stampa(astro.nome, "dista", astro.distanzaAnniLuce, "anni luce")',
      "}",
    ].join("\n"),
    cosaOsservare:
      "Prova ad aggiungere una quarta stella al catalogo e osserva il ciclo aggiornarne automaticamente l'elenco.",
  },
  {
    id: "disegnare_nello_spazio",
    numero: 7,
    titolo: "Disegnare forme nello spazio",
    sottotitolo: "Geometrie colorate sulla tela con la libreria Grafica",
    spiegazione:
      "Un numero diventa subito più eloquente quando prende forma. La libreria Grafica apre una tela bidimensionale con comandi e colori in italiano: bastano poche righe per costruire costellazioni geometriche e figure armoniche.",
    codice: [
      "Grafica.creaTela(360, 260)",
      'Grafica.sfondo("#0b132b")',
      "",
      "costante centroX = 180",
      "costante centroY = 130",
      "costante colori = [\"ciano\", \"oro\", \"rosa\", \"verde\"]",
      "",
      "Grafica.nessunRiempimento()",
      "Grafica.spessoreContorno(2)",
      "per (variabile i = 0; i < 12; i = i + 1) {",
      "  Grafica.contorno(colori[i % colori.lunghezza])",
      "  costante diametro = 30 + i * 18",
      "  Grafica.cerchio(centroX, centroY, diametro)",
      "}",
      'stampa("Disegnati 12 cerchi concentrici sulla tela.")',
    ].join("\n"),
    cosaOsservare:
      "Modifica il numero 12 oppure sostituisci Grafica.cerchio con Grafica.ellisse(centroX, centroY, diametro, diametro * 0.6).",
  },
  {
    id: "popolare_un_mondo",
    numero: 8,
    titolo: "Popolare un mondo di agenti",
    sottotitolo: "Regole locali e comportamenti collettivi con Agenti",
    spiegazione:
      "Quando decine di piccoli attori seguono regole semplici sullo stesso spazio, dall'insieme nascono figure inattese. Con Agenti crei un mondo a celle, lo popoli di creature autonome e osservi il loro cammino passo dopo passo.",
    codice: [
      "Agenti.semeCasuale(12)",
      'Agenti.creaMondo(20, 16, { dimensioneCella: 20, toroidale: vero, sfondo: "#0f172a" })',
      "Agenti.passiAlSecondo(10)",
      "",
      'Agenti.crea(12, "lucciola", (a) => {',
      '  a.impostaColore("oro")',
      '  a.impostaForma("cerchio")',
      "  a.pennaGiu()",
      "})",
      "",
      "Agenti.adOgniPasso(() => {",
      '  Agenti.chiedi(Agenti.specie("lucciola"), (a) => {',
      "    a.giraDestra(Agenti.casualeTra(-35, 35))",
      "    a.avanza(1)",
      "  })",
      "})",
      "",
      "Agenti.eseguiPassi(5)",
      'stampa("Passi iniziali:", Agenti.passo(), "· Lucciole attive:", Agenti.conta("lucciola"))',
    ].join("\n"),
    cosaOsservare:
      "Usa i pulsanti Pausa, Passo singolo e Salva immagine nel pannello del mondo mentre le lucciole disegnano le loro traiettorie.",
  },
];
