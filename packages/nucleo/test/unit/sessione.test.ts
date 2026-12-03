import { describe, expect, it } from "vitest";
import { creaSessione, eInputIncompleto, formattaValore } from "../../src/index.js";

describe("eInputIncompleto e SessioneCalvino", () => {
  it("rileva correttamente input completi, incompleti e stringhe monoriga non chiuse", () => {
    expect(eInputIncompleto("")).toBe(false);
    expect(eInputIncompleto("2 + 2")).toBe(false);
    expect(eInputIncompleto("funzione f(x) {")).toBe(true);
    expect(eInputIncompleto("funzione f(x) {\n  ritorna x * 2\n}")).toBe(false);
    expect(eInputIncompleto("costante l = [1, 2,")).toBe(true);
    expect(eInputIncompleto("/* commento aperto")).toBe(true);
    expect(eInputIncompleto("/* chiuso */")).toBe(false);
    expect(eInputIncompleto("`template ${1 + 2")).toBe(true);
    // Una stringa monoriga non chiusa va segnalata subito come errore
    expect(eInputIncompleto('costante s = "ciao')).toBe(false);
  });

  it("mantiene stato persistente, chiusure aggiornate ed evita haValore su dichiarazioni e stampa", () => {
    const s = creaSessione();

    const r1 = s.valuta("variabile x = 10");
    expect(r1.successo).toBe(true);
    expect(r1.haValore).toBe(false);

    const r2 = s.valuta("funzione leggi(): numero { ritorna x }");
    expect(r2.successo).toBe(true);
    expect(r2.haValore).toBe(false);

    const r3 = s.valuta("x = 25");
    expect(r3.successo).toBe(true);

    const r4 = s.valuta("leggi()");
    expect(r4.successo).toBe(true);
    expect(r4.haValore).toBe(true);
    expect(formattaValore(r4.valore!, "console")).toBe("25");

    const r5 = s.valuta("stampa(x * 2)");
    expect(r5.successo).toBe(true);
    expect(r5.haValore).toBe(false);
    expect(r5.stampe).toEqual(["50"]);
    expect(s.elencoSimboliUtente()).toEqual(expect.arrayContaining(["x", "leggi"]));
  });

  it("esegue rollback atomico su errori di sintassi, tipo e runtime", () => {
    const s = creaSessione();
    expect(s.valuta("variabile n = 10").successo).toBe(true);

    // Errore di tipo
    expect(s.valuta('n = "testo"').successo).toBe(false);
    // Errore di runtime dopo modifica parziale
    expect(s.valuta("n = 99\nconst_err_o_div = 1 / 0").successo).toBe(false);
    expect(s.valuta("n = 99\nstampa(10 / 0)").successo).toBe(false);

    const check = s.valuta("n");
    expect(check.successo).toBe(true);
    expect(formattaValore(check.valore!, "console")).toBe("10");
  });

  it("eseguiFile sostituisce lo stato solo su successo e permette riesecuzioni pulite di costanti", () => {
    const s = creaSessione();
    expect(s.valuta("costante precedente = 1").successo).toBe(true);

    // Prima esecuzione file valida
    const f1 = s.eseguiFile("costante k = 10\nstampa(k)", { origine: "a.calvino" });
    expect(f1.successo).toBe(true);
    expect(f1.stampe).toEqual(["10"]);
    expect(s.elencoSimboliUtente()).toEqual(["k"]);

    // Seconda esecuzione con costante modificata: nessuna ridichiarazione!
    const f2 = s.eseguiFile("costante k = 42\nstampa(k)", { origine: "a.calvino" });
    expect(f2.successo).toBe(true);
    expect(f2.stampe).toEqual(["42"]);

    // Esecuzione fallita: mantiene k == 42
    const f3 = s.eseguiFile("costante k = 1 / 0", { origine: "a.calvino" });
    expect(f3.successo).toBe(false);
    const kVal = s.valuta("k");
    expect(kVal.successo).toBe(true);
    expect(formattaValore(kVal.valore!, "console")).toBe("42");

    // azzera() ripulisce tutto
    s.azzera();
    expect(s.elencoSimboliUtente()).toEqual([]);
  });

  it("gestisce liste e oggetti autoreferenziali in sessione.valuta senza RangeError anche con rollback", () => {
    const s = creaSessione();

    // Lista autoreferenziale
    expect(s.valuta("costante ciclica: Lista<qualsiasi> = []").successo).toBe(true);
    expect(s.valuta("ciclica.aggiungi(ciclica)").successo).toBe(true);
    const letturaLista = s.valuta("ciclica");
    expect(letturaLista.successo).toBe(true);
    expect(formattaValore(letturaLista.valore!, "console")).toBe("[[...]]");

    // Oggetto autoreferenziale
    expect(s.valuta("costante nodo: qualsiasi = { valore: 1 }").successo).toBe(true);
    expect(s.valuta("nodo.ciclo = nodo").successo).toBe(true);
    const letturaOgg = s.valuta("nodo.ciclo.valore");
    expect(letturaOgg.successo).toBe(true);
    expect(formattaValore(letturaOgg.valore!, "console")).toBe("1");

    // Errore successivo con rollback non deve andare in stack overflow e deve preservare lo stato
    const fallita = s.valuta("nodo.valore = 99\nconst x = 1 / 0");
    expect(fallita.successo).toBe(false);
    const fallitaRuntime = s.valuta("nodo.valore = 99\nstampa(1 / 0)");
    expect(fallitaRuntime.successo).toBe(false);
    const dopoRollback = s.valuta("nodo.valore");
    expect(dopoRollback.successo).toBe(true);
    expect(formattaValore(dopoRollback.valore!, "console")).toBe("1");
  });
});
