import { describe, expect, it } from "vitest";
import { esegui } from "../../src/index.js";

describe("Interprete AST (tree-walking)", () => {
  it("valuta chiusure lessicali, funzioni di prima classe e ricorsione", () => {
    const res = esegui(`
funzione creaContatore(inizio: numero) {
  variabile valore = inizio
  ritorna () => {
    valore += 1
    ritorna valore
  }
}

funzione fattoriale(n: numero): numero {
  se (n <= 1) { ritorna 1 }
  ritorna n * fattoriale(n - 1)
}

costante c = creaContatore(10)
stampa(c(), c(), c())
stampa(fattoriale(5))
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["11 12 13", "120"]);
  });

  it("esegue valutazione a cortocircuito per 'e' e 'o'", () => {
    const res = esegui(`
variabile chiamate = 0
funzione tocca(): booleano {
  chiamate += 1
  ritorna vero
}
costante a = falso e tocca()
costante b = vero o tocca()
stampa(a, b, chiamate)
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["falso vero 0"]);
  });

  it("gestisce prova, cattura (lancia ed errori runtime) e infine", () => {
    const res = esegui(`
prova {
  lancia "qualcosa non va"
} cattura (err) {
  stampa("catturato:", err)
} infine {
  stampa("infine 1")
}

prova {
  costante x = 10 / 0
  stampa(x)
} cattura (err) {
  stampa("codice:", err.codice)
} infine {
  stampa("infine 2")
}
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual([
      "catturato: qualcosa non va",
      "infine 1",
      "codice: ESE001",
      "infine 2",
    ]);
  });

  it("interrompe in modo controllato ricorsioni infinite e cicli infiniti", () => {
    const ric = esegui("funzione f(n: numero): numero { ritorna f(n + 1) }\nf(0)", {
      maxProfonditaRicorsione: 50,
    });
    expect(ric.successo).toBe(false);
    expect(ric.errori[0]?.codice).toBe("ESE004");

    const ciclo = esegui("mentre (vero) {}", { maxPassiEsecuzione: 500 });
    expect(ciclo.successo).toBe(false);
    expect(ciclo.errori[0]?.codice).toBe("ESE005");
  });

  it("esegue il fall-through in scegli dall'ultimo caso abbinato senza interrompi fino a predefinito", () => {
    const res = esegui(`
funzione classifica(n: numero) {
  variabile tracce: Lista<testo> = []
  scegli (n) {
    caso 1:
      tracce.aggiungi("uno")
    caso 2:
      tracce.aggiungi("due")
    predefinito:
      tracce.aggiungi("altro")
  }
  ritorna tracce.unisci(",")
}

stampa(classifica(1))
stampa(classifica(2))
stampa(classifica(9))
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["uno,due,altro", "due,altro", "altro"]);
  });

  it("emette ESE003 con suggerimento su assegnazioni composte verso proprietà inesistenti di oggetti", () => {
    for (const op of ["+=", "-=", "*=", "/="]) {
      const res = esegui(`
funzione aggiorna(ogg) {
  ogg.punt ${op} 2
}
aggiorna({ punti: 10 })
`);
      expect(res.successo).toBe(false);
      expect(res.errori[0]?.codice).toBe("ESE003");
      expect(res.errori[0]?.categoria).toBe("Errore di esecuzione");
      expect(res.errori[0]?.suggerimento).toContain(".punti");
    }
  });
});
