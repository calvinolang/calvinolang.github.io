import { describe, expect, it } from "vitest";
import { verifica } from "../../src/index.js";

describe("Controllore semantico e di tipi opzionali", () => {
  it("applica l'inferenza vincolante sulle variabili e permette unioni esplicite", () => {
    const err = verifica('variabile x = 10\nx = "ciao"');
    expect(err.valido).toBe(false);
    expect(err.errori[0]?.categoria).toBe("Errore di tipo");
    expect(err.errori[0]?.messaggio).toContain("numero");

    const ok = verifica('variabile x: numero | testo = 10\nx = "ciao"');
    expect(ok.valido).toBe(true);
  });

  it("vieta la riassegnazione di costanti e la lettura di variabili non inizializzate", () => {
    const errConst = verifica("costante x = 5\nx = 6");
    expect(errConst.valido).toBe(false);
    expect(errConst.errori[0]?.codice).toBe("TIP002");

    const errSenzaTipo = verifica("variabile vuota");
    expect(errSenzaTipo.valido).toBe(false);
    expect(errSenzaTipo.errori[0]?.codice).toBe("TIP006");

    const errNonInit = verifica("variabile totale: numero\nstampa(totale)");
    expect(errNonInit.valido).toBe(false);
    expect(errNonInit.errori[0]?.codice).toBe("TIP007");

    const okDopoInit = verifica("variabile totale: numero\ntotale = 42\nstampa(totale)");
    expect(okDopoInit.valido).toBe(true);
  });

  it("verifica alias tipo, compatibilità strutturale oggetti e tipi funzione", () => {
    const ok = verifica(`
tipo Persona = { nome: testo, eta: numero }
funzione descrivi(p: Persona): testo {
  ritorna \`\${p.nome} (\${p.eta})\`
}
costante stud = { nome: "Ada", eta: 20, citta: "Torino" }
costante fn: (x: numero) => numero = (n) => n * 2
stampa(descrivi(stud), fn(4))
`);
    expect(ok.valido).toBe(true);

    const err = verifica(`
tipo Persona = { nome: testo, eta: numero }
costante p: Persona = { nome: "Ada" }
`);
    expect(err.valido).toBe(false);
    expect(err.errori[0]?.categoria).toBe("Errore di tipo");
  });

  it("vieta testo + numero e controlla operandi booleani e ritorna/interrompi/continua fuori contesto", () => {
    const errSomma = verifica('costante s = "Punteggio: " + 10');
    expect(errSomma.valido).toBe(false);
    expect(errSomma.errori[0]?.codice).toBe("TIP005");
    expect(errSomma.errori[0]?.suggerimento).toContain("inTesto");

    const errCond = verifica("se (10) { stampa(1) }");
    expect(errCond.valido).toBe(false);

    expect(verifica("ritorna 1").errori[0]?.codice).toBe("TIP008");
    expect(verifica("interrompi").errori[0]?.codice).toBe("TIP008");
    expect(verifica("continua").errori[0]?.codice).toBe("TIP008");
  });

  it("rifiuta interrompi e continua dentro funzioni annidate in cicli o scegli (T052)", () => {
    const errFnCiclo = verifica(`
mentre (vero) {
  funzione interna() {
    interrompi
  }
  interrompi
}
`);
    expect(errFnCiclo.valido).toBe(false);
    expect(errFnCiclo.errori).toHaveLength(1);
    expect(errFnCiclo.errori[0]?.codice).toBe("TIP008");

    const errFrecciaCiclo = verifica(`
per (costante x di [1, 2, 3]) {
  costante f = () => {
    continua
  }
  continua
}
`);
    expect(errFrecciaCiclo.valido).toBe(false);
    expect(errFrecciaCiclo.errori).toHaveLength(1);
    expect(errFrecciaCiclo.errori[0]?.codice).toBe("TIP008");

    const errFnScegli = verifica(`
scegli (1) {
  caso 1:
    costante f = funzione () {
      interrompi
    }
    interrompi
}
`);
    expect(errFnScegli.valido).toBe(false);
    expect(errFnScegli.errori).toHaveLength(1);
    expect(errFnScegli.errori[0]?.codice).toBe("TIP008");
  });

  it("rifiuta staticamente le assegnazioni di proprietà su tipi non-oggetto (T053)", () => {
    const errLista = verifica("costante lista = [1, 2, 3]\nlista.lunghezza = 5");
    expect(errLista.valido).toBe(false);
    expect(errLista.errori[0]?.categoria).toBe("Errore di tipo");
    expect(errLista.errori[0]?.messaggio).toContain(".lunghezza");
    expect(errLista.errori[0]?.suggerimento).toContain("sola lettura");

    const errTesto = verifica('costante s = "abc"\ns.lunghezza = 1');
    expect(errTesto.valido).toBe(false);
    expect(errTesto.errori[0]?.categoria).toBe("Errore di tipo");
    expect(errTesto.errori[0]?.messaggio).toContain("testo");

    const errNum = verifica("costante n = 42\nn.valore = 1");
    expect(errNum.valido).toBe(false);
    expect(errNum.errori[0]?.categoria).toBe("Errore di tipo");
    expect(errNum.errori[0]?.messaggio).toContain("numero");
  });

  it("affina .mappa/.riduci solo sulle liste senza duplicare diagnostiche sugli argomenti errati (T055)", () => {
    // Nessuna diagnostica duplicata su argomento errato in .mappa
    const errMappa = verifica("costante r = [1, 2, 3].mappa((x) => x + sconosciuta)");
    expect(errMappa.valido).toBe(false);
    expect(errMappa.errori.filter((e) => e.codice === "TIP001")).toHaveLength(1);

    // Nessuna diagnostica duplicata su argomento errato in .riduci
    const errRiduci = verifica("costante r = [1, 2, 3].riduci((acc, x) => acc + x, sconosciuta)");
    expect(errRiduci.valido).toBe(false);
    expect(errRiduci.errori.filter((e) => e.codice === "TIP001")).toHaveLength(1);

    // L'affinamento continua a funzionare sulle liste
    const okLista = verifica(`
costante testi: Lista<testo> = [1, 2, 3].mappa((x) => inTesto(x))
costante somma: numero = [1, 2, 3].riduci((acc, x) => acc + x, 0)
`);
    expect(okLista.valido).toBe(true);

    // Non applica l'affinamento a oggetti arbitrari con metodi chiamati mappa/riduci
    const okOggetto = verifica(`
costante ogg = {
  mappa: (fn: (x: numero) => testo): numero => 42,
  riduci: (fn: (a: numero, b: numero) => numero, iniziale: testo): booleano => vero
}
costante a: numero = ogg.mappa((x: numero) => inTesto(x))
costante b: booleano = ogg.riduci((x: numero, y: numero) => x + y, "zero")
`);
    expect(okOggetto.valido).toBe(true);
  });
});
