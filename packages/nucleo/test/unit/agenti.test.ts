import { describe, expect, it } from "vitest";
import {
  creaDriverAgentiRegistratore,
  creaSessione,
  esegui,
} from "../../src/index.js";

describe("Libreria Agenti in @calvino/nucleo — mondo, celle, agenti, diffusione e determinismo", () => {
  it("crea mondo toroidale e non toroidale, muove agenti con penna evitando linee spurie su wrap", () => {
    const driver = creaDriverAgentiRegistratore();
    const res = esegui(
      `
      Agenti.semeCasuale(7)
      Agenti.creaMondo(10, 10, { toroidale: vero, sfondo: "nero" })
      stampa(Agenti.larghezzaMondo(), Agenti.altezzaMondo())
      costante lista = Agenti.crea(1, "esploratore", (a) => {
        a.vaiA(9.5, 5)
        a.impostaDirezione(0)
        a.impostaColore("oro")
        a.impostaForma("triangolo")
        a.impostaDimensione(1.5)
        a.pennaGiu()
      })
      costante a = lista[0]
      // Movimento che attraversa il bordo toroidale: nessuna traccia spuria
      a.avanza(1)
      stampa(Matematica.arrotonda(a.x() * 10) / 10, a.colore(), a.forma())
      // Movimento interno: lascia traccia
      a.avanza(1)
      stampa(Matematica.arrotonda(a.x() * 10) / 10)
    `,
      { driverAgenti: driver },
    );

    expect(res.errori).toEqual([]);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["10 10", "0.5 oro triangolo", "1.5"]);
    expect(driver.haCreatoMondo()).toBe(true);
    expect(driver.ultimaIstantanea?.tracce).toHaveLength(1);
  });

  it("rispetta i confini in mondo non toroidale e pulisce tracce/mondo", () => {
    const driver = creaDriverAgentiRegistratore();
    const res = esegui(
      `
      Agenti.creaMondo(10, 10, { toroidale: falso })
      costante lista = Agenti.crea(1, (a) => {
        a.vaiA(9, 5)
        a.impostaDirezione(0)
        a.pennaGiu()
        a.avanza(5)
      })
      stampa(lista[0].x() < 10)
      Agenti.pulisciTracce()
      Agenti.azzeraMondo()
      stampa(Agenti.conta(), Agenti.passo())
    `,
      { driverAgenti: driver },
    );

    expect(res.errori).toEqual([]);
    expect(res.stampe).toEqual(["vero", "0 0"]);
    expect(driver.ultimaIstantanea?.tracce).toHaveLength(0);
  });

  it("esegue diffusione conservativa a doppio buffer ed evaporazione sulle celle", () => {
    const res = esegui(`
      Agenti.creaMondo(5, 5, { toroidale: vero })
      costante centro = Agenti.cella(2, 2)
      centro.imposta("calore", 100)
      Agenti.diffondi("calore", 0.4)

      variabile somma = 0
      per (costante c di Agenti.celle()) {
        somma = somma + c.leggi("calore", 0)
      }
      stampa(Matematica.arrotonda(somma))
      stampa(Matematica.arrotonda(centro.leggi("calore", 0)))
      stampa(centro.vicini().lunghezza, centro.vicini(falso).lunghezza)

      Agenti.evapora("calore", 0.5)
      stampa(Matematica.arrotonda(centro.leggi("calore", 0)))
    `);

    expect(res.errori).toEqual([]);
    expect(res.stampe).toEqual(["100", "60", "8 4", "30"]);
  });

  it("gestisce vicinati, orientaVerso, riproduci, elimina e salto degli eliminati in chiedi", () => {
    const res = esegui(`
      Agenti.semeCasuale(101)
      Agenti.creaMondo(20, 20)
      costante preda = Agenti.crea(1, "preda", (p) => {
        p.vaiA(11, 10)
        p.imposta("energia", 5)
      })[0]
      costante lupo = Agenti.crea(1, "lupo", (l) => {
        l.vaiA(10, 10)
      })[0]

      stampa(lupo.distanzaDa(preda))
      lupo.orientaVerso(preda)
      stampa(Matematica.arrotonda(lupo.direzione()))
      stampa(lupo.vicini(2, "preda").lunghezza)
      stampa(Agenti.cella(10, 10).agentiQui("lupo").lunghezza)

      costante cucciolo = lupo.riproduci((c) => {
        c.impostaColore("arancione")
      })
      stampa(Agenti.conta("lupo"), cucciolo.colore())

      // Elimina la preda prima o durante chiedi: non genera errori su agenti eliminati
      preda.elimina()
      stampa(preda.vivo(), Agenti.conta("preda"))
      variabile turniPrede = 0
      Agenti.chiedi([preda], (p) => {
        turniPrede = turniPrede + 1
      })
      stampa(turniPrede)
    `);

    expect(res.errori).toEqual([]);
    expect(res.stampe).toEqual(["1", "0", "1", "1", "2 arancione", "falso 0", "0"]);
  });

  it("garantisce determinismo bit-a-bit con semeCasuale e arresto immediato su errore in adOgniPasso", () => {
    const programma = `
      Agenti.semeCasuale(42)
      Agenti.creaMondo(20, 20)
      Agenti.crea(8, (a) => {
        a.imposta("passi", 0)
      })
      Agenti.adOgniPasso(() => {
        Agenti.chiedi(Agenti.tutti(), (a) => {
          a.giraDestra(Agenti.casualeTra(-30, 30))
          a.avanza(1)
          a.imposta("passi", a.leggi("passi", 0) + 1)
        })
      })
      Agenti.eseguiPassi(15)
      variabile sommaX = 0
      per (costante a di Agenti.tutti()) {
        sommaX = sommaX + a.x()
      }
      stampa(Agenti.passo(), Matematica.arrotonda(sommaX * 1000) / 1000)
    `;

    const r1 = esegui(programma);
    const r2 = esegui(programma);
    expect(r1.successo).toBe(true);
    expect(r1.stampe).toEqual(r2.stampe);

    // Arresto automatico su errore dentro adOgniPasso
    const erroriNotificati: string[] = [];
    const driver = creaDriverAgentiRegistratore();
    const sessione = creaSessione({
      driverAgenti: driver,
      suErroreAgenti: (d) => erroriNotificati.push(d.codice),
    });
    sessione.valuta(`
      Agenti.creaMondo(10, 10)
      Agenti.adOgniPasso(() => {
        costante x = 1 / 0
        stampa(x)
      })
    `);
    const esitoPasso = sessione.eseguiPassoAgenti();
    expect(esitoPasso.successo).toBe(false);
    expect(erroriNotificati).toEqual(["ESE001"]);
    expect(sessione.statoAgenti().simulazioneAttiva).toBe(false);
  });
});
