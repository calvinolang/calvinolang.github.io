import { describe, expect, it } from "vitest";
import {
  COLORI_ITALIANI,
  creaDriverGraficoRegistratore,
  creaSessione,
  esegui,
} from "../../src/index.js";

describe("Libreria Grafica in @calvino/nucleo — funzioni statiche, colori e utilità (US1)", () => {
  it("crea la tela, risolve i 19 colori italiani, grigi, RGB/RGBA e hex, e registra tutte le forme 2D", () => {
    const driver = creaDriverGraficoRegistratore();
    const sorgente = `
      Grafica.creaTela(400, 300)
      stampa(Grafica.larghezza(), Grafica.altezza())
      Grafica.sfondo("azzurro")
      Grafica.riempimento("oro")
      Grafica.contorno("#112233")
      Grafica.spessoreContorno(3)
      Grafica.punto(10, 20)
      Grafica.linea(0, 0, 100, 100)
      Grafica.rettangolo(10, 20, 80, 40, 6)
      Grafica.quadrato(50, 50, 30)
      Grafica.cerchio(200, 150, 60)
      Grafica.ellisse(200, 150, 90, 50)
      Grafica.triangolo(0, 0, 50, 0, 25, 50)
      Grafica.arco(100, 100, 40, 40, 0, 90)
      Grafica.iniziaForma()
      Grafica.vertice(10, 10)
      Grafica.vertice(50, 10)
      Grafica.vertice(30, 40)
      Grafica.terminaForma(vero)
      Grafica.dimensioneTesto(18)
      Grafica.allineamentoTesto("centro", "centro")
      Grafica.scriviTesto("Ciao", 200, 260)
      Grafica.nessunRiempimento()
      Grafica.nessunContorno()
      Grafica.riempimento(128)
      Grafica.contorno(255, 100, 50, 200)
    `;

    const res = esegui(sorgente, { origine: "test.calvino", driverGrafico: driver });
    expect(res.errori).toEqual([]);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["400 300"]);
    expect(driver.haCreatoTela()).toBe(true);
    expect(driver.comandi[0]).toEqual({ tipo: "creaTela", larghezza: 400, altezza: 300 });
    expect(driver.comandi[1]).toEqual({ tipo: "sfondo", colore: COLORI_ITALIANI.azzurro });
    expect(driver.comandi[2]).toEqual({ tipo: "riempimento", colore: COLORI_ITALIANI.oro });
    expect(driver.comandi[3]).toEqual({
      tipo: "contorno",
      colore: { r: 0x11, g: 0x22, b: 0x33, a: 255 },
    });
    expect(driver.comandi.some((c) => c.tipo === "cerchio" && c.diametro === 60)).toBe(true);
    expect(driver.comandi.some((c) => c.tipo === "scriviTesto" && c.contenuto === "Ciao")).toBe(
      true,
    );
  });

  it("supporta tutti i 19 nomi di colore italiani (anche con maiuscole/minuscole)", () => {
    const nomi = [
      "bianco",
      "nero",
      "rosso",
      "verde",
      "blu",
      "giallo",
      "arancione",
      "viola",
      "rosa",
      "azzurro",
      "ciano",
      "magenta",
      "grigio",
      "grigioChiaro",
      "grigioScuro",
      "marrone",
      "oro",
      "argento",
      "trasparente",
    ];
    const driver = creaDriverGraficoRegistratore();
    const righe = ["Grafica.creaTela(100, 100)", ...nomi.map((n) => `Grafica.sfondo("${n}")`)];
    const res = esegui(righe.join("\n"), { driverGrafico: driver });
    expect(res.successo).toBe(true);
    expect(driver.comandi).toHaveLength(1 + nomi.length);
  });

  it("supporta trasformazioni, modalitaAngoli, salvaStile/ripristinaStile e utilità matematiche", () => {
    const driver = creaDriverGraficoRegistratore();
    const sorgente = `
      Grafica.creaTela(300, 300)
      Grafica.salvaStile()
      Grafica.trasla(150, 150)
      Grafica.modalitaAngoli("radianti")
      Grafica.ruota(1.5)
      Grafica.scala(2, 0.5)
      Grafica.cerchio(0, 0, 20)
      Grafica.ripristinaStile()
      stampa(Grafica.mappa(50, 0, 100, 0, 200))
      stampa(Grafica.limita(150, 0, 100))
      stampa(Grafica.distanza(0, 0, 3, 4))
      stampa(Grafica.interpola(10, 20, 0.25))
    `;

    const res = esegui(sorgente, { driverGrafico: driver });
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["100", "100", "5", "12.5"]);
    expect(driver.comandi.map((c) => c.tipo)).toContain("salvaStile");
    expect(driver.comandi.map((c) => c.tipo)).toContain("ripristinaStile");
    expect(driver.comandi.some((c) => c.tipo === "scala" && c.fx === 2 && c.fy === 0.5)).toBe(true);
  });
});

describe("Libreria Grafica in @calvino/nucleo — animazioni, eventi e arresto errori (US2 / US3)", () => {
  it("esegue fotogrammi con chiusure mutabili, pausa/ripresa ed eventi mouse/tastiera", () => {
    const driver = creaDriverGraficoRegistratore();
    const sessione = creaSessione({ driverGrafico: driver });

    const init = sessione.valuta(`
      variabile x = 0
      variabile click = 0
      variabile ultimoTasto = ""
      Grafica.creaTela(300, 200)
      Grafica.fotogrammiAlSecondo(30)
      Grafica.anima(() => {
        x = x + 10
        Grafica.sfondo("nero")
        Grafica.cerchio(x, Grafica.mouseY(), 20)
      })
      Grafica.suClickMouse(() => {
        click = click + 1
      })
      Grafica.suTastoPremuto((t) => {
        ultimoTasto = t
      })
    `);
    expect(init.successo).toBe(true);
    expect(driver.animazioneAttiva).toBe(true);
    expect(driver.fotogrammiAlSecondo).toBe(30);

    // Simula movimento mouse + 2 fotogrammi
    sessione.notificaEventoGrafico({ tipo: "movimentoMouse", x: 120, y: 75 });
    expect(sessione.eseguiFotogramma().successo).toBe(true);
    expect(sessione.eseguiFotogramma().successo).toBe(true);
    expect(sessione.statoGrafico().fotogramma).toBe(2);

    const cerchi = driver.comandi.filter((c) => c.tipo === "cerchio");
    expect(cerchi).toHaveLength(2);
    expect(cerchi[1]).toEqual({ tipo: "cerchio", x: 20, y: 75, diametro: 20 });

    // Click mouse e tasto premuto
    expect(sessione.notificaEventoGrafico({ tipo: "clickMouse", x: 120, y: 75 }).successo).toBe(true);
    expect(sessione.notificaEventoGrafico({ tipo: "tastoPremuto", tasto: "ArrowRight" }).successo).toBe(true);
    const verificaStato = sessione.valuta("stampa(click, ultimoTasto, Grafica.tastoPremuto(), Grafica.tasto())");
    expect(verificaStato.stampe).toEqual(["1 ArrowRight vero ArrowRight"]);

    // Pausa e ripresa
    sessione.fermaAnimazioneGrafica();
    expect(sessione.statoGrafico().animazioneAttiva).toBe(false);
    sessione.eseguiFotogramma(); // ignorato in pausa
    expect(sessione.statoGrafico().fotogramma).toBe(2);
    sessione.riprendiAnimazioneGrafica();
    sessione.eseguiFotogramma();
    expect(sessione.statoGrafico().fotogramma).toBe(3);
  });

  it("arresta immediatamente l'animazione al primo errore in un fotogramma e notifica suErroreGrafico", () => {
    const erroriNotificati: string[] = [];
    const driver = creaDriverGraficoRegistratore();
    const sessione = creaSessione({
      driverGrafico: driver,
      suErroreGrafico: (d) => erroriNotificati.push(d.codice),
    });

    sessione.valuta(`
      Grafica.creaTela(200, 200)
      Grafica.anima(() => {
        costante boom = 10 / 0
        stampa(boom)
      })
    `);

    const esito = sessione.eseguiFotogramma();
    expect(esito.successo).toBe(false);
    expect(esito.errori[0].codice).toBe("ESE001");
    expect(erroriNotificati).toEqual(["ESE001"]);
    expect(sessione.statoGrafico().animazioneAttiva).toBe(false);
    expect(driver.animazioneAttiva).toBe(false);
  });
});
