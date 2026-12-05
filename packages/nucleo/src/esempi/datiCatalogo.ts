// FILE GENERATO AUTOMATICAMENTE da scripts/genera-catalogo-esempi.mjs
// Non modificare a mano: modifica i file in esempi/ e rilancia lo script.
import type { CategoriaEsempio, EsempioDidattico } from "./tipiCatalogo.js";

export const CATEGORIE_ESEMPI: readonly CategoriaEsempio[] = [
  {
    "id": "matematica",
    "etichetta": "Matematica",
    "descrizione": "Successioni, numeri primi, probabilità e geometria frattale"
  },
  {
    "id": "informatica",
    "etichetta": "Informatica",
    "descrizione": "Algoritmi classici di ricerca, ordinamento e automi cellulari"
  },
  {
    "id": "fisica",
    "etichetta": "Fisica",
    "descrizione": "Meccanica, oscillazioni armoniche e diffusione microscopica"
  },
  {
    "id": "biologia",
    "etichetta": "Biologia",
    "descrizione": "Dinamiche di popolazioni, comportamenti collettivi ed ecosistemi"
  },
  {
    "id": "cosmicomiche",
    "etichetta": "Cosmicomiche",
    "descrizione": "Simulazioni ispirate alle idee scientifiche di Tutte le cosmicomiche"
  }
];

export const CATALOGO_ESEMPI: readonly EsempioDidattico[] = [
  {
    "id": "fibonacci",
    "titolo": "Sequenza di Fibonacci e sezione aurea",
    "categoria": "matematica",
    "livello": "base",
    "modalita": "testo",
    "descrizione": "Calcola i primi 15 termini di Fibonacci e verifica la convergenza del rapporto tra termini consecutivi alla sezione aurea.",
    "percorsoFile": "esempi/matematica/fibonacci.calvino",
    "sorgente": "// Sequenza di Fibonacci e convergenza verso la sezione aurea\n// Ogni numero è la somma dei due precedenti: 0, 1, 1, 2, 3, 5, 8, ...\n\nfunzione fibonacci(n: numero): Lista<numero> {\n  costante sequenza: Lista<numero> = [0, 1]\n  per (variabile i = 2; i < n; i = i + 1) {\n    costante successivo = sequenza[i - 1] + sequenza[i - 2]\n    sequenza.aggiungi(successivo)\n  }\n  ritorna sequenza\n}\n\ncostante termini = fibonacci(15)\nstampa(\"Primi 15 numeri di Fibonacci:\", termini)\n\ncostante ultimo = termini[termini.lunghezza - 1]\ncostante penultimo = termini[termini.lunghezza - 2]\ncostante rapporto = Matematica.arrotonda((ultimo / penultimo) * 1000) / 1000\nstampa(\"Rapporto aureo stimato (F14 / F13):\", rapporto)\n"
  },
  {
    "id": "crivello_primi",
    "titolo": "Crivello di Eratostene",
    "categoria": "matematica",
    "livello": "intermedio",
    "modalita": "testo",
    "descrizione": "Trova tutti i numeri primi fino a 60 eliminando progressivamente i multipli con una lista di valori booleani.",
    "percorsoFile": "esempi/matematica/crivello_primi.calvino",
    "sorgente": "// Crivello di Eratostene: trova tutti i numeri primi fino a un limite dato\n// Elimina progressivamente tutti i multipli di ciascun numero primo trovato\n\nfunzione trovaPrimi(limite: numero): Lista<numero> {\n  costante ePrimo: Lista<booleano> = []\n  per (variabile i = 0; i <= limite; i = i + 1) {\n    ePrimo.aggiungi(i >= 2)\n  }\n\n  variabile candidato = 2\n  mentre (candidato * candidato <= limite) {\n    se (ePrimo[candidato]) {\n      variabile multiplo = candidato * candidato\n      mentre (multiplo <= limite) {\n        ePrimo[multiplo] = falso\n        multiplo = multiplo + candidato\n      }\n    }\n    candidato = candidato + 1\n  }\n\n  costante primi: Lista<numero> = []\n  per (variabile n = 2; n <= limite; n = n + 1) {\n    se (ePrimo[n]) {\n      primi.aggiungi(n)\n    }\n  }\n  ritorna primi\n}\n\ncostante risultati = trovaPrimi(60)\nstampa(\"Numeri primi fino a 60:\", risultati)\nstampa(\"Totale numeri primi trovati:\", risultati.lunghezza)\n"
  },
  {
    "id": "pi_montecarlo",
    "titolo": "Stima di pi greco con Monte Carlo",
    "categoria": "matematica",
    "livello": "intermedio",
    "modalita": "grafica",
    "descrizione": "Lancia 600 punti in un quadrato con quarto di cerchio inscritto e stima pi greco dal rapporto geometrico delle aree.",
    "percorsoFile": "esempi/matematica/pi_montecarlo.calvino",
    "sorgente": "// Stima di pi greco con il metodo Monte Carlo\n// Lancia punti pseudo-casuali in un quadrato con un quarto di cerchio inscritto\n\nGrafica.creaTela(360, 360)\nGrafica.sfondo(\"#0f172a\")\n\n// Disegna la cornice del quadrato e l'arco del quarto di cerchio\nGrafica.nessunRiempimento()\nGrafica.contorno(\"#38bdf8\")\nGrafica.spessoreContorno(2)\nGrafica.rettangolo(20, 20, 320, 320)\nGrafica.arco(20, 340, 640, 640, -Matematica.PI / 2, 0)\n\n// Generatore pseudo-casuale deterministico (congruenziale lineare)\nvariabile seme = 12345\nfunzione prossimoCasuale(): numero {\n  seme = (seme * 1103515245 + 12345) % 2147483648\n  ritorna seme / 2147483648\n}\n\ncostante totalePunti = 600\nvariabile interni = 0\n\nGrafica.nessunContorno()\nper (variabile i = 0; i < totalePunti; i = i + 1) {\n  costante x = prossimoCasuale()\n  costante y = prossimoCasuale()\n  costante dentro = x * x + y * y <= 1\n\n  se (dentro) {\n    interni = interni + 1\n    Grafica.riempimento(\"#22c55e\")\n  } altrimenti {\n    Grafica.riempimento(\"#f97316\")\n  }\n\n  costante px = 20 + x * 320\n  costante py = 340 - y * 320\n  Grafica.cerchio(px, py, 4)\n}\n\ncostante stimaPi = Matematica.arrotonda((4 * interni / totalePunti) * 1000) / 1000\nGrafica.riempimento(\"bianco\")\nGrafica.dimensioneTesto(14)\nGrafica.scriviTesto(\"Stima di pi greco: \" + inTesto(stimaPi), 24, 15)\n\nstampa(\"Punti lanciati:\", totalePunti, \"Interni:\", interni)\nstampa(\"Stima di pi greco:\", stimaPi)\n"
  },
  {
    "id": "curva_koch",
    "titolo": "Fiocco di neve di Koch",
    "categoria": "matematica",
    "livello": "avanzato",
    "modalita": "grafica",
    "descrizione": "Disegna ricorsivamente il frattale del fiocco di neve di Koch suddividendo ciascun lato in quattro tratti autosimilari.",
    "percorsoFile": "esempi/matematica/curva_koch.calvino",
    "sorgente": "// Fiocco di neve di Koch: geometria frattale ricorsiva\n// Ogni segmento viene suddiviso in quattro segmenti lunghi un terzo\n\nGrafica.creaTela(420, 420)\nGrafica.sfondo(\"#0b132b\")\nGrafica.contorno(\"#6fffe9\")\nGrafica.spessoreContorno(1.6)\n\nvariabile segmentiDisegnati = 0\n\nfunzione segmentoKoch(\n  x1: numero,\n  y1: numero,\n  x2: numero,\n  y2: numero,\n  livello: numero,\n): vuoto {\n  se (livello == 0) {\n    Grafica.linea(x1, y1, x2, y2)\n    segmentiDisegnati = segmentiDisegnati + 1\n    ritorna\n  }\n\n  costante dx = (x2 - x1) / 3\n  costante dy = (y2 - y1) / 3\n\n  costante ax = x1 + dx\n  costante ay = y1 + dy\n  costante bx = x1 + 2 * dx\n  costante by = y1 + 2 * dy\n\n  // Punta del triangolo equilatero costruito sul tratto centrale\n  costante cos60 = 0.5\n  costante sin60 = Matematica.radice(3) / 2\n  costante px = ax + dx * cos60 + dy * sin60\n  costante py = ay - dx * sin60 + dy * cos60\n\n  segmentoKoch(x1, y1, ax, ay, livello - 1)\n  segmentoKoch(ax, ay, px, py, livello - 1)\n  segmentoKoch(px, py, bx, by, livello - 1)\n  segmentoKoch(bx, by, x2, y2, livello - 1)\n}\n\ncostante ordine = 3\ncostante raggio = 155\ncostante cx = 210\ncostante cy = 215\ncostante a1 = -Matematica.PI / 2\ncostante a2 = a1 + (2 * Matematica.PI) / 3\ncostante a3 = a2 + (2 * Matematica.PI) / 3\n\ncostante x1 = cx + raggio * Matematica.coseno(a1)\ncostante y1 = cy + raggio * Matematica.seno(a1)\ncostante x2 = cx + raggio * Matematica.coseno(a2)\ncostante y2 = cy + raggio * Matematica.seno(a2)\ncostante x3 = cx + raggio * Matematica.coseno(a3)\ncostante y3 = cy + raggio * Matematica.seno(a3)\n\nsegmentoKoch(x1, y1, x2, y2, ordine)\nsegmentoKoch(x2, y2, x3, y3, ordine)\nsegmentoKoch(x3, y3, x1, y1, ordine)\n\nstampa(\"Ordine frattale:\", ordine)\nstampa(\"Segmenti totali del fiocco di Koch:\", segmentiDisegnati)\n"
  },
  {
    "id": "ricerca_binaria",
    "titolo": "Ricerca binaria in lista ordinata",
    "categoria": "informatica",
    "livello": "base",
    "modalita": "testo",
    "descrizione": "Cerca un elemento in una lista ordinata dimezzando l'intervallo ad ogni confronto e misurando il numero di passi.",
    "percorsoFile": "esempi/informatica/ricerca_binaria.calvino",
    "sorgente": "// Ricerca binaria in una lista ordinata\n// Dimezza l'intervallo di ricerca ad ogni passo (complessità logaritmica)\n\ntipo EsitoRicerca = { indice: numero, passi: numero }\n\nfunzione ricercaBinaria(lista: Lista<numero>, cercato: numero): EsitoRicerca {\n  variabile sinistra = 0\n  variabile destra = lista.lunghezza - 1\n  variabile passi = 0\n\n  mentre (sinistra <= destra) {\n    passi = passi + 1\n    costante meta = Matematica.divisioneIntera(sinistra + destra, 2)\n    costante valore = lista[meta]\n\n    se (valore == cercato) {\n      ritorna { indice: meta, passi: passi }\n    }\n    se (valore < cercato) {\n      sinistra = meta + 1\n    } altrimenti {\n      destra = meta - 1\n    }\n  }\n\n  ritorna { indice: -1, passi: passi }\n}\n\ncostante numeri = [3, 8, 12, 19, 24, 31, 42, 55, 67, 78, 89, 95]\ncostante esitoTrovato = ricercaBinaria(numeri, 42)\ncostante esitoAssente = ricercaBinaria(numeri, 50)\n\nstampa(\"Ricerca di 42 -> indice:\", esitoTrovato.indice, \"passi:\", esitoTrovato.passi)\nstampa(\"Ricerca di 50 -> indice:\", esitoAssente.indice, \"passi:\", esitoAssente.passi)\n"
  },
  {
    "id": "ordinamento_fusione",
    "titolo": "Ordinamento per fusione",
    "categoria": "informatica",
    "livello": "intermedio",
    "modalita": "testo",
    "descrizione": "Ordina una lista di numeri con strategia ricorsiva dividi et impera in stile puramente funzionale.",
    "percorsoFile": "esempi/informatica/ordinamento_fusione.calvino",
    "sorgente": "// Ordinamento per fusione (algoritmo ricorsivo \"dividi et impera\")\n// Divide la lista in due metà, le ordina ricorsivamente e le fonde in ordine\n\nfunzione fondi(sinistra: Lista<numero>, destra: Lista<numero>): Lista<numero> {\n  costante risultato: Lista<numero> = []\n  variabile i = 0\n  variabile j = 0\n\n  mentre (i < sinistra.lunghezza e j < destra.lunghezza) {\n    se (sinistra[i] <= destra[j]) {\n      risultato.aggiungi(sinistra[i])\n      i = i + 1\n    } altrimenti {\n      risultato.aggiungi(destra[j])\n      j = j + 1\n    }\n  }\n\n  mentre (i < sinistra.lunghezza) {\n    risultato.aggiungi(sinistra[i])\n    i = i + 1\n  }\n  mentre (j < destra.lunghezza) {\n    risultato.aggiungi(destra[j])\n    j = j + 1\n  }\n\n  ritorna risultato\n}\n\nfunzione ordinaPerFusione(lista: Lista<numero>): Lista<numero> {\n  se (lista.lunghezza <= 1) {\n    ritorna lista\n  }\n\n  costante meta = Matematica.divisioneIntera(lista.lunghezza, 2)\n  costante sinistra: Lista<numero> = []\n  costante destra: Lista<numero> = []\n\n  per (variabile i = 0; i < lista.lunghezza; i = i + 1) {\n    se (i < meta) {\n      sinistra.aggiungi(lista[i])\n    } altrimenti {\n      destra.aggiungi(lista[i])\n    }\n  }\n\n  ritorna fondi(ordinaPerFusione(sinistra), ordinaPerFusione(destra))\n}\n\ncostante disordinata = [38, 12, 74, 5, 29, 91, 18, 42, 7]\ncostante ordinata = ordinaPerFusione(disordinata)\n\nstampa(\"Lista iniziale:\", disordinata)\nstampa(\"Lista ordinata:\", ordinata)\n"
  },
  {
    "id": "gioco_della_vita",
    "titolo": "Automa cellulare: Gioco della Vita",
    "categoria": "informatica",
    "livello": "avanzato",
    "modalita": "agenti",
    "descrizione": "Simula sulle celle di Agenti un aliante e un oscillatore secondo le regole locali di nascita e sopravvivenza di Conway.",
    "percorsoFile": "esempi/informatica/gioco_della_vita.calvino",
    "sorgente": "// Automa cellulare: Gioco della Vita di John Conway sulle celle di Agenti\n// Regole: una cella viva sopravvive con 2 o 3 vicini vivi; una spenta nasce con 3 vicini\n\nAgenti.creaMondo(18, 14, { dimensioneCella: 24, toroidale: vero })\nAgenti.passiAlSecondo(6)\n\nfunzione coloraCella(c: Cella, viva: numero): vuoto {\n  c.imposta(\"viva\", viva)\n  se (viva == 1) {\n    c.impostaColore(\"#38bdf8\")\n  } altrimenti {\n    c.impostaColore(\"#0f172a\")\n  }\n}\n\nper (costante c di Agenti.celle()) {\n  coloraCella(c, 0)\n}\n\n// Configurazione iniziale: un aliante in movimento + un oscillatore (lampeggiatore)\ncostante coordinateIniziali: Lista<Lista<numero>> = [\n  [2, 1], [3, 2], [1, 3], [2, 3], [3, 3],\n  [12, 6], [13, 6], [14, 6]\n]\nper (costante punto di coordinateIniziali) {\n  coloraCella(Agenti.cella(punto[0], punto[1]), 1)\n}\n\nAgenti.adOgniPasso(() => {\n  // Fase 1: calcola lo stato successivo di ogni cella senza alterare quello corrente\n  per (costante c di Agenti.celle()) {\n    variabile viciniVivi = 0\n    per (costante v di c.vicini(vero)) {\n      viciniVivi = viciniVivi + v.leggi(\"viva\", 0)\n    }\n    costante eraViva = c.leggi(\"viva\", 0) == 1\n    variabile saraViva = 0\n    se (eraViva e (viciniVivi == 2 o viciniVivi == 3)) {\n      saraViva = 1\n    }\n    se (non eraViva e viciniVivi == 3) {\n      saraViva = 1\n    }\n    c.imposta(\"prossima\", saraViva)\n  }\n\n  // Fase 2: applica simultaneamente il nuovo stato a tutta la griglia\n  per (costante c di Agenti.celle()) {\n    coloraCella(c, c.leggi(\"prossima\", 0))\n  }\n})\n\nAgenti.eseguiPassi(4)\n\nvariabile celleVive = 0\nper (costante c di Agenti.celle()) {\n  celleVive = celleVive + c.leggi(\"viva\", 0)\n}\nstampa(\"Generazione:\", Agenti.passo(), \"Celle vive:\", celleVive)\n"
  },
  {
    "id": "moto_parabolico",
    "titolo": "Traiettoria parabolica con gravità",
    "categoria": "fisica",
    "livello": "base",
    "modalita": "grafica",
    "descrizione": "Traccia la traiettoria di un proiettile soggetto alla gravità calcolando gittata e altezza massima.",
    "percorsoFile": "esempi/fisica/moto_parabolico.calvino",
    "sorgente": "// Traiettoria parabolica di un proiettile soggetto alla gravità terrestre\n// Equazioni del moto: x(t) = v0 * cos(a) * t, y(t) = v0 * sin(a) * t - 0.5 * g * t^2\n\nGrafica.creaTela(460, 280)\nGrafica.sfondo(\"#0f172a\")\n\ncostante g = 9.81\ncostante v0 = 32\ncostante angoloGradi = 50\ncostante angoloRad = (angoloGradi * Matematica.PI) / 180\ncostante vx = v0 * Matematica.coseno(angoloRad)\ncostante vy = v0 * Matematica.seno(angoloRad)\n\n// Disegna il terreno di riferimento\nGrafica.contorno(\"#475569\")\nGrafica.spessoreContorno(2)\nGrafica.linea(25, 240, 435, 240)\n\n// Simula la traiettoria con passo temporale dt = 0.08 s\ncostante dt = 0.08\nvariabile tempo = 0\nvariabile altezzaMassima = 0\nvariabile gittata = 0\nvariabile precX = 30\nvariabile precY = 240\n\nGrafica.contorno(\"#38bdf8\")\nGrafica.spessoreContorno(2.2)\n\nmentre (tempo < 10) {\n  tempo = tempo + dt\n  costante x = vx * tempo\n  costante y = vy * tempo - 0.5 * g * tempo * tempo\n  se (y < 0) {\n    interrompi\n  }\n  se (y > altezzaMassima) {\n    altezzaMassima = y\n  }\n  gittata = x\n\n  costante sx = 30 + x * 3.6\n  costante sy = 240 - y * 5.2\n  Grafica.linea(precX, precY, sx, sy)\n  Grafica.nessunContorno()\n  Grafica.riempimento(\"#f59e0b\")\n  Grafica.cerchio(sx, sy, 4)\n  Grafica.contorno(\"#38bdf8\")\n  precX = sx\n  precY = sy\n}\n\ncostante gittataArr = Matematica.arrotonda(gittata * 10) / 10\ncostante altezzaArr = Matematica.arrotonda(altezzaMassima * 10) / 10\nGrafica.nessunContorno()\nGrafica.riempimento(\"bianco\")\nGrafica.dimensioneTesto(13)\nGrafica.scriviTesto(\"Gittata: \" + inTesto(gittataArr) + \" m · Quota max: \" + inTesto(altezzaArr) + \" m\", 26, 22)\n\nstampa(\"Angolo di lancio:\", angoloGradi, \"gradi\")\nstampa(\"Altezza massima (m):\", altezzaArr)\nstampa(\"Gittata simulata (m):\", gittataArr)\n"
  },
  {
    "id": "pendolo_armonico",
    "titolo": "Oscillazione del pendolo semplice",
    "categoria": "fisica",
    "livello": "intermedio",
    "modalita": "grafica",
    "descrizione": "Integra numericamente il moto di un pendolo semplice, calcola il periodo teorico e anima l'oscillazione sulla tela.",
    "percorsoFile": "esempi/fisica/pendolo_armonico.calvino",
    "sorgente": "// Oscillazione di un pendolo semplice (integrazione numerica + animazione grafica)\n// Mostra il periodo teorico T = 2 * PI * radice(L / g) e anima l'asta oscillante\n\nGrafica.creaTela(360, 320)\nGrafica.fotogrammiAlSecondo(30)\n\ncostante lunghezzaMetri = 1.6\ncostante g = 9.81\ncostante lunghezzaPx = 180\ncostante pernoX = 180\ncostante pernoY = 48\n\nvariabile angolo = 0.75\nvariabile velocitaAngolare = 0\ncostante dt = 0.03\n\nfunzione disegnaPendolo(a: numero): vuoto {\n  Grafica.sfondo(\"#0d1117\")\n\n  // Supporto superiore\n  Grafica.contorno(\"#64748b\")\n  Grafica.spessoreContorno(3)\n  Grafica.linea(110, pernoY, 250, pernoY)\n\n  // Posizione della massa sospesa\n  costante massaX = pernoX + lunghezzaPx * Matematica.seno(a)\n  costante massaY = pernoY + lunghezzaPx * Matematica.coseno(a)\n\n  // Filo e sfera\n  Grafica.contorno(\"#e2e8f0\")\n  Grafica.spessoreContorno(2)\n  Grafica.linea(pernoX, pernoY, massaX, massaY)\n\n  Grafica.nessunContorno()\n  Grafica.riempimento(\"#38bdf8\")\n  Grafica.cerchio(pernoX, pernoY, 8)\n  Grafica.riempimento(\"#f59e0b\")\n  Grafica.cerchio(massaX, massaY, 26)\n}\n\nfunzione avanzaPendolo(): vuoto {\n  costante accelerazione = -(g / lunghezzaMetri) * Matematica.seno(angolo)\n  velocitaAngolare = velocitaAngolare + accelerazione * dt\n  angolo = angolo + velocitaAngolare * dt\n}\n\n// Disegna il fotogramma iniziale e simula 20 passi per il riepilogo deterministico\ndisegnaPendolo(angolo)\nper (variabile i = 0; i < 20; i = i + 1) {\n  avanzaPendolo()\n}\n\ncostante periodoTeorico =\n  Matematica.arrotonda(2 * Matematica.PI * Matematica.radice(lunghezzaMetri / g) * 100) / 100\ncostante angoloDopo = Matematica.arrotonda(angolo * 1000) / 1000\n\n// Continua l'animazione dal vivo nella console web\nGrafica.anima(() => {\n  avanzaPendolo()\n  disegnaPendolo(angolo)\n})\n\nstampa(\"Periodo teorico (s):\", periodoTeorico)\nstampa(\"Angolo dopo 20 passi (rad):\", angoloDopo)\n"
  },
  {
    "id": "moto_browniano",
    "titolo": "Moto browniano e diffusione termica",
    "categoria": "fisica",
    "livello": "intermedio",
    "modalita": "agenti",
    "descrizione": "Simula particelle agitate da urti casuali che lasciano scie colorate e misura lo spostamento quadratico medio.",
    "percorsoFile": "esempi/fisica/moto_browniano.calvino",
    "sorgente": "// Moto browniano: particelle microscopiche agitate da urti casuali\n// Misura lo spostamento quadratico medio dal centro di partenza\n\nAgenti.semeCasuale(2026)\nAgenti.creaMondo(24, 24, { dimensioneCella: 18, toroidale: falso, sfondo: \"#0b132b\" })\nAgenti.passiAlSecondo(12)\n\ncostante coloriParticelle = [\"#38bdf8\", \"#f59e0b\", \"#34d399\", \"#f472b6\", \"#a78bfa\"]\nvariabile indiceColore = 0\n\nAgenti.crea(15, \"particella\", (p) => {\n  p.vaiA(12, 12)\n  p.impostaForma(\"cerchio\")\n  p.impostaDimensione(0.75)\n  p.impostaColore(coloriParticelle[indiceColore % coloriParticelle.lunghezza])\n  indiceColore = indiceColore + 1\n  p.pennaGiu()\n})\n\nAgenti.adOgniPasso(() => {\n  Agenti.chiedi(Agenti.specie(\"particella\"), (p) => {\n    p.impostaDirezione(Agenti.casualeTra(0, 360))\n    p.avanza(0.8)\n  })\n})\n\nAgenti.eseguiPassi(25)\n\nvariabile sommaDistanzeQuadre = 0\ncostante tutte = Agenti.specie(\"particella\")\nper (costante p di tutte) {\n  costante dx = p.x() - 12\n  costante dy = p.y() - 12\n  sommaDistanzeQuadre = sommaDistanzeQuadre + dx * dx + dy * dy\n}\n\ncostante msd = Matematica.arrotonda((sommaDistanzeQuadre / tutte.lunghezza) * 100) / 100\nstampa(\"Passi simulati:\", Agenti.passo(), \"Particelle:\", tutte.lunghezza)\nstampa(\"Spostamento quadratico medio:\", msd)\n"
  },
  {
    "id": "crescita_logistica",
    "titolo": "Crescita logistica di una popolazione",
    "categoria": "biologia",
    "livello": "base",
    "modalita": "testo",
    "descrizione": "Modella la crescita di una popolazione con risorse limitate fino alla stabilizzazione attorno alla capacità portante.",
    "percorsoFile": "esempi/biologia/crescita_logistica.calvino",
    "sorgente": "// Modello di crescita logistica di una popolazione biologica\n// Equazione discreta: P(t+1) = P(t) + r * P(t) * (1 - P(t) / K)\n\ncostante tassoCrescita = 0.65\ncostante capacitaPortante = 1000\nvariabile popolazione = 20\n\nstampa(\"Generazione 0 -> individui:\", popolazione)\n\nper (variabile gen = 1; gen <= 12; gen = gen + 1) {\n  costante incremento =\n    tassoCrescita * popolazione * (1 - popolazione / capacitaPortante)\n  popolazione = popolazione + incremento\n  se (gen == 4 o gen == 8 o gen == 12) {\n    stampa(\"Generazione\", gen, \"-> individui:\", Matematica.arrotonda(popolazione))\n  }\n}\n\ncostante percentualeCapacita =\n  Matematica.arrotonda((popolazione / capacitaPortante) * 100)\nstampa(\"Saturazione rispetto alla capacità portante (%):\", percentualeCapacita)\n"
  },
  {
    "id": "formiche_feromoni",
    "titolo": "Scie di feromoni e ricerca cooperativa",
    "categoria": "biologia",
    "livello": "intermedio",
    "modalita": "agenti",
    "descrizione": "Mostra come formiche rilascino feromoni che si diffondono ed evaporano sulle celle creando tracce chimiche emergenti.",
    "percorsoFile": "esempi/biologia/formiche_feromoni.calvino",
    "sorgente": "// Scie di feromoni: coordinamento emergente in una colonia di formiche\n// Le formiche rilasciano feromone sulle celle; il segnale si diffonde ed evapora\n\nAgenti.semeCasuale(77)\nAgenti.creaMondo(18, 18, { dimensioneCella: 22, toroidale: vero, sfondo: \"#111827\" })\nAgenti.passiAlSecondo(10)\n\nAgenti.crea(12, \"formica\", (f) => {\n  f.vaiA(9, 9)\n  f.impostaColore(\"#fbbf24\")\n  f.impostaForma(\"freccia\")\n  f.impostaDimensione(0.85)\n})\n\nAgenti.adOgniPasso(() => {\n  Agenti.chiedi(Agenti.specie(\"formica\"), (f) => {\n    costante cella = f.cellaSotto()\n    cella.imposta(\"feromone\", cella.leggi(\"feromone\", 0) + 6)\n    f.giraDestra(Agenti.casualeTra(-45, 45))\n    f.avanza(1)\n  })\n\n  Agenti.diffondi(\"feromone\", 0.3)\n  Agenti.evapora(\"feromone\", 0.08)\n\n  per (costante c di Agenti.celle()) {\n    costante livello = c.leggi(\"feromone\", 0)\n    se (livello >= 4) {\n      c.impostaColore(\"#16a34a\")\n    } altrimenti se (livello >= 1.5) {\n      c.impostaColore(\"#166534\")\n    } altrimenti se (livello >= 0.3) {\n      c.impostaColore(\"#14532d\")\n    } altrimenti {\n      c.impostaColore(\"#111827\")\n    }\n  }\n})\n\nAgenti.eseguiPassi(10)\n\nvariabile feromoneTotale = 0\nvariabile celleAttive = 0\nper (costante c di Agenti.celle()) {\n  costante f = c.leggi(\"feromone\", 0)\n  feromoneTotale = feromoneTotale + f\n  se (f >= 0.3) {\n    celleAttive = celleAttive + 1\n  }\n}\n\nstampa(\"Passi:\", Agenti.passo(), \"Celle con scia:\", celleAttive)\nstampa(\"Feromone complessivo:\", Matematica.arrotonda(feromoneTotale))\n"
  },
  {
    "id": "ecosistema_lupi_pecore",
    "titolo": "Ecosistema lupi, pecore ed erba",
    "categoria": "biologia",
    "livello": "avanzato",
    "modalita": "agenti",
    "descrizione": "Simulazione predatore-preda con erba rigenerante, consumo di energia, caccia nel vicinato e riproduzione.",
    "percorsoFile": "esempi/biologia/ecosistema_lupi_pecore.calvino",
    "sorgente": "// Ecosistema predatore-preda: lupi, pecore ed erba che ricresce\n// Ogni specie segue regole locali di movimento, alimentazione, energia e riproduzione\n\nAgenti.semeCasuale(42)\nAgenti.creaMondo(20, 16, { dimensioneCella: 22, toroidale: vero })\nAgenti.passiAlSecondo(8)\n\nper (costante c di Agenti.celle()) {\n  c.imposta(\"erba\", 10)\n  c.impostaColore(\"#2d6a4f\")\n}\n\nAgenti.crea(20, \"pecora\", (p) => {\n  p.impostaColore(\"bianco\")\n  p.impostaForma(\"cerchio\")\n  p.impostaDimensione(0.85)\n  p.imposta(\"energia\", 8)\n})\n\nAgenti.crea(5, \"lupo\", (l) => {\n  l.impostaColore(\"rosso\")\n  l.impostaForma(\"triangolo\")\n  l.impostaDimensione(1.05)\n  l.imposta(\"energia\", 14)\n})\n\nAgenti.adOgniPasso(() => {\n  per (costante c di Agenti.celle()) {\n    costante erba = c.leggi(\"erba\", 0)\n    se (erba < 10) {\n      costante nuova = erba + 1\n      c.imposta(\"erba\", nuova)\n      se (nuova >= 10) {\n        c.impostaColore(\"#2d6a4f\")\n      }\n    }\n  }\n\n  Agenti.chiedi(Agenti.specie(\"pecora\"), (p) => {\n    p.giraDestra(Agenti.casualeTra(-35, 35))\n    p.avanza(1)\n    costante c = p.cellaSotto()\n    se (c.leggi(\"erba\", 0) >= 10) {\n      c.imposta(\"erba\", 0)\n      c.impostaColore(\"#5c4033\")\n      p.imposta(\"energia\", p.leggi(\"energia\", 0) + 2)\n    } altrimenti {\n      p.imposta(\"energia\", p.leggi(\"energia\", 0) - 1)\n    }\n    se (p.leggi(\"energia\", 0) >= 18) {\n      p.imposta(\"energia\", 9)\n      p.riproduci((figlio) => {\n        figlio.imposta(\"energia\", 9)\n      })\n    }\n    se (p.leggi(\"energia\", 0) <= 0) {\n      p.elimina()\n    }\n  })\n\n  Agenti.chiedi(Agenti.specie(\"lupo\"), (l) => {\n    costante prede = l.vicini(4, \"pecora\")\n    se (prede.lunghezza > 0) {\n      costante bersaglio = prede[0]\n      l.orientaVerso(bersaglio)\n      l.avanza(1)\n      se (l.distanzaDa(bersaglio) <= 1.2) {\n        bersaglio.elimina()\n        l.imposta(\"energia\", l.leggi(\"energia\", 0) + 10)\n      }\n    } altrimenti {\n      l.giraDestra(Agenti.casualeTra(-40, 40))\n      l.avanza(1)\n    }\n    l.imposta(\"energia\", l.leggi(\"energia\", 0) - 1)\n    se (l.leggi(\"energia\", 0) >= 26) {\n      l.imposta(\"energia\", 13)\n      l.riproduci((figlio) => {\n        figlio.imposta(\"energia\", 13)\n      })\n    }\n    se (l.leggi(\"energia\", 0) <= 0) {\n      l.elimina()\n    }\n  })\n})\n\nAgenti.eseguiPassi(15)\nstampa(\n  \"Passi:\",\n  Agenti.passo(),\n  \"Pecore:\",\n  Agenti.conta(\"pecora\"),\n  \"Lupi:\",\n  Agenti.conta(\"lupo\"),\n)\n"
  },
  {
    "id": "tutto_in_un_punto",
    "titolo": "Espansione radiale da un punto iniziale",
    "categoria": "cosmicomiche",
    "livello": "base",
    "modalita": "agenti",
    "descrizione": "Particelle che nascono nello stesso punto centrale e si allontanano radialmente con velocità crescente con la distanza.",
    "percorsoFile": "esempi/cosmicomiche/tutto_in_un_punto.calvino",
    "riferimento": {
      "racconto": "Tutto in un punto",
      "libro": "Tutte le cosmicomiche (Le cosmicomiche)",
      "ideaScientifica": "Nei modelli cosmologici dell'universo in espansione la materia si allontana da uno stato iniziale estremamente concentrato con velocità proporzionale alla distanza."
    },
    "sorgente": "// Riferimento: \"Tutto in un punto\", in Tutte le cosmicomiche (Le cosmicomiche)\n// Idea scientifica: modello semplificato dell'espansione cosmica radiale da uno stato\n// iniziale concentrato, dove ogni particella si allontana con velocità proporzionale al raggio\n\nAgenti.semeCasuale(1965)\nAgenti.creaMondo(24, 24, { dimensioneCella: 18, toroidale: falso, sfondo: \"#050816\" })\nAgenti.passiAlSecondo(10)\n\ncostante centro = 12\ncostante coloriCosmici = [\"#38bdf8\", \"#facc15\", \"#f472b6\", \"#a78bfa\", \"#34d399\"]\nvariabile indice = 0\n\n// Tutte le particelle partono dallo stesso punto centrale con direzioni radiali diverse\nAgenti.crea(24, \"galassia\", (g) => {\n  g.vaiA(centro, centro)\n  g.impostaDirezione((indice * 360) / 24)\n  g.impostaForma(\"cerchio\")\n  g.impostaDimensione(0.65)\n  g.impostaColore(coloriCosmici[indice % coloriCosmici.lunghezza])\n  g.imposta(\"velocitaBase\", 0.25 + (indice % 4) * 0.12)\n  g.pennaGiu()\n  indice = indice + 1\n})\n\nAgenti.adOgniPasso(() => {\n  Agenti.chiedi(Agenti.specie(\"galassia\"), (g) => {\n    costante dx = g.x() - centro\n    costante dy = g.y() - centro\n    costante raggio = Matematica.radice(dx * dx + dy * dy)\n    // Legge di espansione semplificata: passo crescente con la distanza dal centro\n    costante passo = g.leggi(\"velocitaBase\", 0.3) + raggio * 0.05\n    se (raggio < 10.8) {\n      g.avanza(passo)\n    }\n  })\n})\n\nAgenti.eseguiPassi(12)\n\nvariabile sommaRaggi = 0\ncostante galassie = Agenti.specie(\"galassia\")\nper (costante g di galassie) {\n  costante dx = g.x() - centro\n  costante dy = g.y() - centro\n  sommaRaggi = sommaRaggi + Matematica.radice(dx * dx + dy * dy)\n}\n\ncostante raggioMedio = Matematica.arrotonda((sommaRaggi / galassie.lunghezza) * 100) / 100\nstampa(\"Passi di espansione:\", Agenti.passo(), \"Particelle:\", galassie.lunghezza)\nstampa(\"Raggio medio dal punto iniziale:\", raggioMedio)\n"
  },
  {
    "id": "distanza_luna",
    "titolo": "Attrazione mareale e orbita lunare",
    "categoria": "cosmicomiche",
    "livello": "intermedio",
    "modalita": "grafica",
    "descrizione": "Visualizza l'orbita ravvicinata della Luna antica, il rigonfiamento mareale terrestre e il fattore cubico della forza di marea.",
    "percorsoFile": "esempi/cosmicomiche/distanza_luna.calvino",
    "riferimento": {
      "racconto": "La distanza della Luna",
      "libro": "Tutte le cosmicomiche (Le cosmicomiche)",
      "ideaScientifica": "In epoche geologiche remote la Luna orbitava molto più vicino alla Terra, generando maree molto più intense perché la forza mareale cresce come l'inverso del cubo della distanza."
    },
    "sorgente": "// Riferimento: \"La distanza della Luna\", in Tutte le cosmicomiche (Le cosmicomiche)\n// Idea scientifica: in epoche remote la Luna orbitava molto più vicino alla Terra,\n// producendo forze di marea molto più intense (inversamente proporzionali al cubo della distanza)\n\nGrafica.creaTela(420, 360)\nGrafica.fotogrammiAlSecondo(30)\n\ncostante centroX = 210\ncostante centroY = 180\ncostante raggioTerra = 44\ncostante distanzaAntica = 105\ncostante distanzaAttuale = 152\nvariabile angoloOrbita = 0.6\n\nfunzione disegnaSistema(angolo: numero): vuoto {\n  Grafica.sfondo(\"#070b1a\")\n\n  // Orbita moderna (riferimento) e orbita ravvicinata antica\n  Grafica.nessunRiempimento()\n  Grafica.contorno(\"#334155\")\n  Grafica.spessoreContorno(1)\n  Grafica.cerchio(centroX, centroY, distanzaAttuale * 2)\n\n  Grafica.contorno(\"#38bdf8\")\n  Grafica.spessoreContorno(1.5)\n  Grafica.cerchio(centroX, centroY, distanzaAntica * 2)\n\n  // Rigonfiamento mareale orientato verso la Luna\n  Grafica.salvaStile()\n  Grafica.trasla(centroX, centroY)\n  Grafica.ruota(angolo)\n  Grafica.nessunContorno()\n  Grafica.riempimento(\"#0ea5e9\")\n  Grafica.ellisse(0, 0, raggioTerra * 2 + 24, raggioTerra * 2 + 4)\n  Grafica.ripristinaStile()\n\n  // Terra\n  Grafica.nessunContorno()\n  Grafica.riempimento(\"#1d4ed8\")\n  Grafica.cerchio(centroX, centroY, raggioTerra * 2)\n\n  // Luna lungo l'orbita ravvicinata\n  costante lunaX = centroX + distanzaAntica * Matematica.coseno(angolo)\n  costante lunaY = centroY + distanzaAntica * Matematica.seno(angolo)\n  Grafica.riempimento(\"#e2e8f0\")\n  Grafica.cerchio(lunaX, lunaY, 26)\n  Grafica.riempimento(\"#cbd5e1\")\n  Grafica.cerchio(lunaX - 4, lunaY - 3, 6)\n  Grafica.cerchio(lunaX + 5, lunaY + 4, 4)\n\n  // Didascalia scientifica\n  Grafica.riempimento(\"bianco\")\n  Grafica.dimensioneTesto(12)\n  Grafica.scriviTesto(\"Orbita ravvicinata e rigonfiamento mareale\", 16, 22)\n}\n\ndisegnaSistema(angoloOrbita)\n\n// Rapporto tra forza di marea a distanza ridotta (d = 1/3 di quella attuale) e forza moderna\ncostante fattoreDistanza = 3\ncostante rapportoMarea = Matematica.potenza(fattoreDistanza, 3)\n\nGrafica.anima(() => {\n  angoloOrbita = angoloOrbita + 0.03\n  disegnaSistema(angoloOrbita)\n})\n\nstampa(\"Fattore di riduzione della distanza:\", fattoreDistanza)\nstampa(\"Intensità relativa della forza di marea (d^-3):\", rapportoMarea, \"volte\")\n"
  },
  {
    "id": "spirale_logaritmica",
    "titolo": "Geometria della spirale logaritmica",
    "categoria": "cosmicomiche",
    "livello": "intermedio",
    "modalita": "grafica",
    "descrizione": "Disegna una spirale logaritmica autosimilare con setti radiali e calcola il fattore di accrescimento a ogni giro completo.",
    "percorsoFile": "esempi/cosmicomiche/spirale_logaritmica.calvino",
    "riferimento": {
      "racconto": "La spirale",
      "libro": "Tutte le cosmicomiche (Le cosmicomiche)",
      "ideaScientifica": "Molte conchiglie naturali si accrescono mantenendo invariata la propria forma geometrica secondo una spirale logaritmica, curva invariante rispetto ai cambiamenti di scala."
    },
    "sorgente": "// Riferimento: \"La spirale\", in Tutte le cosmicomiche (Le cosmicomiche)\n// Idea scientifica: molte conchiglie naturali crescono mantenendo costante la forma\n// secondo una spirale logaritmica r(t) = a * E^(b * t), invariante rispetto alla scala\n\nGrafica.creaTela(400, 400)\nGrafica.sfondo(\"#0b132b\")\n\ncostante cx = 200\ncostante cy = 200\ncostante fattoreScala = 3.2\ncostante crescita = 0.18\ncostante passiTotali = 210\ncostante passoAngolo = 0.1\n\nvariabile precX = cx + fattoreScala\nvariabile precY = cy\n\nGrafica.spessoreContorno(2)\n\nper (variabile i = 1; i <= passiTotali; i = i + 1) {\n  costante angolo = i * passoAngolo\n  costante raggio = fattoreScala * Matematica.potenza(Matematica.E, crescita * angolo)\n  costante x = cx + raggio * Matematica.coseno(angolo)\n  costante y = cy + raggio * Matematica.seno(angolo)\n\n  // Gradiente cromatico dal ciano all'oro lungo la crescita della conchiglia\n  se (i < 70) {\n    Grafica.contorno(\"#38bdf8\")\n  } altrimenti se (i < 140) {\n    Grafica.contorno(\"#a78bfa\")\n  } altrimenti {\n    Grafica.contorno(\"#fbbf24\")\n  }\n\n  Grafica.linea(precX, precY, x, y)\n\n  // Setti radiali ogni 10 passi per evidenziare le camere di accrescimento\n  se (i % 10 == 0) {\n    Grafica.contorno(\"#475569\")\n    Grafica.linea(cx, cy, x, y)\n  }\n\n  precX = x\n  precY = y\n}\n\ncostante rapportoGiro =\n  Matematica.arrotonda(Matematica.potenza(Matematica.E, crescita * 2 * Matematica.PI) * 100) / 100\ncostante raggioFinale =\n  Matematica.arrotonda(\n    fattoreScala * Matematica.potenza(Matematica.E, crescita * passiTotali * passoAngolo) * 10,\n  ) / 10\n\nstampa(\"Rapporto di accrescimento per giro completo:\", rapportoGiro)\nstampa(\"Raggio raggiunto al passo\", passiTotali, \":\", raggioFinale)\n"
  },
  {
    "id": "mitosi_cellulare",
    "titolo": "Divisione cellulare e raddoppio esponenziale",
    "categoria": "cosmicomiche",
    "livello": "intermedio",
    "modalita": "agenti",
    "descrizione": "Simula la duplicazione progressiva di una colonia di cellule che raddoppiano ciclicamente fino al limite di spazio disponibile.",
    "percorsoFile": "esempi/cosmicomiche/mitosi_cellulare.calvino",
    "riferimento": {
      "racconto": "La mitosi",
      "libro": "Tutte le cosmicomiche (Ti con zero)",
      "ideaScientifica": "Nella mitosi una cellula duplica il proprio patrimonio genetico e si divide in due figlie identiche, generando una crescita esponenziale limitata solo dallo spazio e dai nutrienti."
    },
    "sorgente": "// Riferimento: \"La mitosi\", in Tutte le cosmicomiche (Ti con zero)\n// Idea scientifica: divisione cellulare in cui ogni cellula si duplica generando due figlie\n// identiche, con crescita esponenziale frenata dai limiti di spazio sulla piastra\n\nAgenti.semeCasuale(1967)\nAgenti.creaMondo(20, 20, { dimensioneCella: 20, toroidale: vero, sfondo: \"#0a192f\" })\nAgenti.passiAlSecondo(4)\n\ncostante limiteCellule = 64\n\nAgenti.crea(1, \"cellula\", (c) => {\n  c.vaiA(10, 10)\n  c.impostaColore(\"#34d399\")\n  c.impostaForma(\"cerchio\")\n  c.impostaDimensione(0.9)\n  c.imposta(\"maturita\", 0)\n})\n\nAgenti.adOgniPasso(() => {\n  Agenti.chiedi(Agenti.specie(\"cellula\"), (c) => {\n    c.giraDestra(Agenti.casualeTra(-60, 60))\n    c.avanza(0.6)\n    costante mat = c.leggi(\"maturita\", 0) + 1\n    c.imposta(\"maturita\", mat)\n\n    // Quando la cellula completa il ciclo cellulare, si divide in due cellule figlie\n    se (mat >= 2 e Agenti.conta(\"cellula\") < limiteCellule) {\n      c.imposta(\"maturita\", 0)\n      c.riproduci((figlia) => {\n        figlia.imposta(\"maturita\", 0)\n        figlia.giraDestra(180)\n        figlia.avanza(0.8)\n      })\n    }\n  })\n})\n\nAgenti.eseguiPassi(8)\nstampa(\"Cicli trascorsi:\", Agenti.passo(), \"Cellule presenti:\", Agenti.conta(\"cellula\"))\n"
  },
  {
    "id": "accrescimento_cristalli",
    "titolo": "Ordine geometrico e accrescimento cristallino",
    "categoria": "cosmicomiche",
    "livello": "avanzato",
    "modalita": "agenti",
    "descrizione": "Simula l'aggregazione limitata da diffusione: molecole erranti si cristallizzano ordinatamente attorno a un germe centrale.",
    "percorsoFile": "esempi/cosmicomiche/accrescimento_cristalli.calvino",
    "riferimento": {
      "racconto": "I cristalli",
      "libro": "Tutte le cosmicomiche (Ti con zero)",
      "ideaScientifica": "Nella cristallizzazione, particelle in moto casuale si aggregano attorno a un nucleo iniziale formando strutture ordinate attraverso un processo di aggregazione limitata da diffusione."
    },
    "sorgente": "// Riferimento: \"I cristalli\", in Tutte le cosmicomiche (Ti con zero)\n// Idea scientifica: accrescimento cristallino per aggregazione limitata da diffusione (DLA),\n// in cui particelle erranti si fissano ordinatamente attorno a un germe centrale\n\nAgenti.semeCasuale(314)\nAgenti.creaMondo(19, 19, { dimensioneCella: 22, toroidale: vero, sfondo: \"#090d16\" })\nAgenti.passiAlSecondo(14)\n\n// Germe cristallino iniziale al centro della griglia\ncostante germe = Agenti.cella(9, 9)\ngerme.imposta(\"cristallo\", 1)\ngerme.impostaColore(\"#38bdf8\")\n\nAgenti.crea(26, \"molecola\", (m) => {\n  m.impostaColore(\"#cbd5e1\")\n  m.impostaForma(\"quadrato\")\n  m.impostaDimensione(0.6)\n})\n\nfunzione toccaCristallo(c: Cella): booleano {\n  per (costante vicina di c.vicini(falso)) {\n    se (vicina.leggi(\"cristallo\", 0) == 1) {\n      ritorna vero\n    }\n  }\n  ritorna falso\n}\n\nAgenti.adOgniPasso(() => {\n  Agenti.chiedi(Agenti.specie(\"molecola\"), (m) => {\n    m.giraDestra(Agenti.casualeTra(-90, 90))\n    m.avanza(1)\n    costante cella = m.cellaSotto()\n    se (cella.leggi(\"cristallo\", 0) == 0 e toccaCristallo(cella)) {\n      cella.imposta(\"cristallo\", 1)\n      cella.impostaColore(\"#7dd3fc\")\n      m.elimina()\n    }\n  })\n})\n\nAgenti.eseguiPassi(30)\n\nvariabile celleCristallo = 0\nper (costante c di Agenti.celle()) {\n  celleCristallo = celleCristallo + c.leggi(\"cristallo\", 0)\n}\n\nstampa(\"Passi:\", Agenti.passo(), \"Celle cristallizzate:\", celleCristallo)\nstampa(\"Molecole ancora libere:\", Agenti.conta(\"molecola\"))\n"
  }
];
