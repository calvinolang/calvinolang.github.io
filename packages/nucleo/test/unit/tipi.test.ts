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
});
