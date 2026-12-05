import { describe, expect, it } from "vitest";
import { VERSIONE_CALVINO } from "@calvino/nucleo";
import {
  creaControlloreConsole,
  validaEDecodificaByteFile,
  type AdattatoreFile,
  type EsitoSelezioneFile,
} from "../src/index.js";

function creaAdattatoreFittizio(opzioni: {
  prossimaSelezione?: () => EsitoSelezioneFile;
  suSalva?: (nome: string, contenuto: string) => void;
  erroreSalva?: boolean;
} = {}): {
  adattatore: AdattatoreFile;
  salvati: Array<{ nome: string; contenuto: string }>;
  conteggioSelezioni: () => number;
} {
  const salvati: Array<{ nome: string; contenuto: string }> = [];
  let chiamateSelezione = 0;

  const adattatore: AdattatoreFile = {
    async selezionaFile(): Promise<EsitoSelezioneFile> {
      chiamateSelezione += 1;
      if (opzioni.prossimaSelezione) {
        return opzioni.prossimaSelezione();
      }
      return { stato: "annullato" };
    },
    async salvaFile(nome: string, contenuto: string): Promise<void> {
      if (opzioni.erroreSalva) {
        throw new Error("errore salvataggio simulato");
      }
      salvati.push({ nome, contenuto });
      opzioni.suSalva?.(nome, contenuto);
    },
  };

  return {
    adattatore,
    salvati,
    conteggioSelezioni: () => chiamateSelezione,
  };
}

describe("Controllore Console Web — US1 (Conversazione, multiriga, cronologia)", () => {
  it("inizializza la trascrizione con intestazione italiana e versione dal nucleo", () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });
    const stato = ctrl.ottieniStato();

    expect(stato.statoVita).toBe("attiva");
    expect(stato.inContinuazione).toBe(false);
    expect(stato.fileAttivo).toBeNull();
    expect(stato.haProgrammaSalvabile).toBe(false);
    expect(stato.trascrizione[0]).toEqual({
      tipo: "intestazione",
      versione: VERSIONE_CALVINO,
      titolo: `Calvino ${VERSIONE_CALVINO}  ·  Console interattiva`,
      sottotitolo: "Digita codice Calvino, /aiuto, /salva, /carica o /esci",
    });
  });

  it("valuta espressioni, mantiene stato persistente e non stampa 'nullo' dopo stampa(...) o dichiarazioni", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    await ctrl.inviaTesto("2 + 2");
    await ctrl.inviaTesto("costante x = 10");
    await ctrl.inviaTesto("stampa(x * 2)");

    const voci = ctrl.ottieniStato().trascrizione;
    expect(voci.some((v) => v.tipo === "valore" && v.testoFormattato === "4")).toBe(true);
    expect(voci.some((v) => v.tipo === "stampa" && v.testo === "20")).toBe(true);
    // Solo 2 + 2 deve emettere una voce di tipo "valore"
    const valori = voci.filter((v) => v.tipo === "valore");
    expect(valori).toHaveLength(1);
    expect(valori[0]).toEqual({ tipo: "valore", testoFormattato: "4" });
  });

  it("gestisce input multiriga incrementale con eInputIncompleto e incolla multiriga unitario", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    await ctrl.inviaTesto("funzione raddoppia(n: numero): numero {");
    expect(ctrl.ottieniStato().inContinuazione).toBe(true);

    await ctrl.inviaTesto("  ritorna n * 2");
    expect(ctrl.ottieniStato().inContinuazione).toBe(true);

    await ctrl.inviaTesto("}");
    expect(ctrl.ottieniStato().inContinuazione).toBe(false);

    await ctrl.inviaTesto("raddoppia(21)");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "42"),
    ).toBe(true);

    // Incolla multiriga unitario
    await ctrl.inviaTesto("funzione triplica(n: numero): numero {\n  ritorna n * 3\n}");
    expect(ctrl.ottieniStato().inContinuazione).toBe(false);
    await ctrl.inviaTesto("triplica(5)");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "15"),
    ).toBe(true);
  });

  it("annulla l'input corrente (singolo o multiriga) senza alterare la sessione", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    await ctrl.inviaTesto("costante base = 7");
    await ctrl.inviaTesto("funzione incompleta(a: numero) {");
    expect(ctrl.ottieniStato().inContinuazione).toBe(true);

    ctrl.annullaInputCorrente();
    expect(ctrl.ottieniStato().inContinuazione).toBe(false);
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "sistema" && v.testo.includes("Input multiriga annullato"),
      ),
    ).toBe(true);

    // La costante precedente è intatta
    await ctrl.inviaTesto("base + 3");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "10"),
    ).toBe(true);

    // Annullamento su riga vuota
    ctrl.annullaInputCorrente();
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "sistema" && v.testo.includes("Riga annullata"),
      ),
    ).toBe(true);
  });

  it("naviga la cronologia con limite 200 voci e ripristina la bozza corrente", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    for (let i = 1; i <= 205; i += 1) {
      await ctrl.inviaTesto(`${i}`);
    }

    expect(ctrl.cronologiaPrecedente("bozza")).toBe("205");
    expect(ctrl.cronologiaPrecedente("ignorato")).toBe("204");
    expect(ctrl.cronologiaSuccessiva()).toBe("205");
    expect(ctrl.cronologiaSuccessiva()).toBe("bozza");
    expect(ctrl.cronologiaSuccessiva()).toBeNull();

    // Risalendo fino in cima si ferma alla voce 6 (205 - 200 + 1)
    let ultimaLetta: string | null = null;
    while (true) {
      const prec = ctrl.cronologiaPrecedente("");
      if (prec === null) break;
      ultimaLetta = prec;
    }
    expect(ultimaLetta).toBe("6");
  });
});

describe("Controllore Console Web — US2 (Diagnostiche e rollback errori)", () => {
  it("preserva lo stato precedente dopo errori di sintassi, tipo o runtime", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    await ctrl.inviaTesto('costante saluto = "Ciao"');
    await ctrl.inviaTesto('saluto = "Altro"');
    await ctrl.inviaTesto("10 / 0");

    const diagnostiche = ctrl
      .ottieniStato()
      .trascrizione.filter((v) => v.tipo === "diagnostica");
    expect(diagnostiche.length).toBeGreaterThanOrEqual(2);

    await ctrl.inviaTesto("saluto");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "valore" && v.testoFormattato === '"Ciao"',
      ),
    ).toBe(true);
  });
});

describe("Controllore Console Web — US3 (Comandi /aiuto, /pulisci, /azzera, /esci, sconosciuti)", () => {
  it("gestisce /aiuto, /pulisci, /azzera, /esci, riavvio e suggerimenti per comandi sconosciuti", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    await ctrl.inviaTesto("/aiuto");
    const aiuto = ctrl.ottieniStato().trascrizione.find((v) => v.tipo === "aiuto");
    expect(aiuto).toBeDefined();
    if (aiuto?.tipo === "aiuto") {
      expect(aiuto.testo).toContain("/aiuto");
      expect(aiuto.testo).toContain("/carica");
      expect(aiuto.testo).toContain("/esegui");
      expect(aiuto.testo).toContain("/salva");
      expect(aiuto.testo).toContain("/pulisci");
      expect(aiuto.testo).toContain("/azzera");
      expect(aiuto.testo).toContain("/esci");
    }

    await ctrl.inviaTesto("costante numeroSegreto = 99");
    await ctrl.inviaTesto("/pulisci");
    expect(ctrl.ottieniStato().trascrizione).toHaveLength(0);
    // Variabile preservata dopo /pulisci
    await ctrl.inviaTesto("numeroSegreto");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "99"),
    ).toBe(true);

    // Comando sconosciuto simile
    await ctrl.inviaTesto("/aiutoo");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "erroreTesto" && v.titolo.includes("Forse intendevi '/aiuto'?"),
      ),
    ).toBe(true);

    // Comando sconosciuto lontano
    await ctrl.inviaTesto("/zzzzzz");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) =>
          v.tipo === "erroreTesto" &&
          v.titolo.includes("Comando '/zzzzzz' non riconosciuto.") &&
          !v.titolo.includes("Forse intendevi"),
      ),
    ).toBe(true);

    // /azzera rimuove variabili
    await ctrl.inviaTesto("/azzera");
    expect(ctrl.ottieniStato().haProgrammaSalvabile).toBe(false);
    await ctrl.inviaTesto("numeroSegreto");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "diagnostica"),
    ).toBe(true);

    // /esci termina la sessione e ignora nuovi input finché non si riavvia
    await ctrl.inviaTesto("/esci");
    expect(ctrl.ottieniStato().statoVita).toBe("terminata");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "sistema" && v.testo === "A presto!"),
    ).toBe(true);
    const lunghezzaPrima = ctrl.ottieniStato().trascrizione.length;
    await ctrl.inviaTesto("2 + 2");
    expect(ctrl.ottieniStato().trascrizione.length).toBe(lunghezzaPrima);

    // Riavvio pulito
    ctrl.riavviaSessione();
    expect(ctrl.ottieniStato().statoVita).toBe("attiva");
    expect(ctrl.ottieniStato().trascrizione).toHaveLength(1);
    expect(ctrl.ottieniStato().trascrizione[0].tipo).toBe("intestazione");
  });
});

describe("Controllore Console Web — US4 (/carica, /esegui, /salva e casi limite)", () => {
  it("gestisce /carica valido, annullato, con argomento testuale, vuoto, estensione diversa ed errori", async () => {
    const coda: EsitoSelezioneFile[] = [
      { stato: "annullato" },
      {
        stato: "selezionato",
        nome: "saluto.calvino",
        sorgente: 'costante chi = "Calvino"\nstampa("Ciao", chi)\n',
      },
      {
        stato: "selezionato",
        nome: "rotto.calvino",
        sorgente: 'costante x: numero = "errore"',
      },
      {
        stato: "selezionato",
        nome: "vuoto.txt",
        sorgente: "// solo commento\n",
      },
      {
        stato: "errore",
        messaggio: "Il file 'foto.bin' non sembra un file di testo UTF-8 leggibile.",
        suggerimento: "Seleziona un programma scritto in testo semplice (.calvino).",
      },
    ];
    const { adattatore } = creaAdattatoreFittizio({
      prossimaSelezione: () => coda.shift() ?? { stato: "annullato" },
    });
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    // 1. Annullato
    await ctrl.inviaTesto("/carica");
    expect(ctrl.ottieniStato().fileAttivo).toBeNull();
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "sistema" && v.testo === "Caricamento annullato.",
      ),
    ).toBe(true);

    // 2. Valido con argomento testuale
    await ctrl.inviaTesto("/carica saluto.calvino");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("saluto.calvino");
    expect(ctrl.ottieniStato().fileAttivo?.numeroRighe).toBe(2);
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) =>
          v.tipo === "successo" &&
          v.testo === "File caricato: saluto.calvino (2 righe). Digita /esegui per eseguirlo.",
      ),
    ).toBe(true);

    // 3. File con errore di tipo: NON sostituisce fileAttivo precedente
    await ctrl.inviaTesto("/carica");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("saluto.calvino");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "diagnostica" && v.diagnostica.origine === "rotto.calvino",
      ),
    ).toBe(true);

    // 4. File con estensione diversa e solo commenti: accettato
    await ctrl.inviaTesto("/carica");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("vuoto.txt");
    expect(ctrl.ottieniStato().fileAttivo?.numeroRighe).toBe(1);

    // 5. Errore lettura binario
    await ctrl.inviaTesto("/carica");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("vuoto.txt");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "erroreTesto" && v.titolo.includes("foto.bin"),
      ),
    ).toBe(true);
  });

  it("gestisce /esegui (senza file, attivo, con argomento uguale/diverso e rollback su errore runtime)", async () => {
    const coda: EsitoSelezioneFile[] = [
      {
        stato: "selezionato",
        nome: "calcolo.calvino",
        sorgente: "costante a = 12\nstampa(a * 2)\n",
      },
      {
        stato: "selezionato",
        nome: "errore_runtime.calvino",
        sorgente: "costante b = 5\nstampa(b / 0)\n",
      },
    ];
    const { adattatore } = creaAdattatoreFittizio({
      prossimaSelezione: () => coda.shift() ?? { stato: "annullato" },
    });
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    // Senza file attivo
    await ctrl.inviaTesto("/esegui");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "erroreTesto" && v.titolo === "Nessun file caricato da eseguire.",
      ),
    ).toBe(true);

    // /esegui con argomento apre selettore ed esegue
    await ctrl.inviaTesto("/esegui calcolo.calvino");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("calcolo.calvino");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "stampa" && v.testo === "24"),
    ).toBe(true);

    // Le definizioni del file sono disponibili nella sessione
    await ctrl.inviaTesto("a + 8");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "20"),
    ).toBe(true);

    // /esegui con argomento uguale al file attivo riesegue senza riaprire selettore
    await ctrl.inviaTesto("/esegui calcolo.calvino");
    expect(
      ctrl.ottieniStato().trascrizione.filter((v) => v.tipo === "stampa" && v.testo === "24"),
    ).toHaveLength(2);

    // Errore a runtime su un altro file: preserva `a` nella sessione precedente
    await ctrl.inviaTesto("/esegui altro.calvino");
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "diagnostica" && v.diagnostica.origine === "errore_runtime.calvino",
      ),
    ).toBe(true);
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("calcolo.calvino");
    await ctrl.inviaTesto("a");
    expect(
      ctrl.ottieniStato().trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "12"),
    ).toBe(true);
  });

  it("gestisce /salva (vuoto, nome predefinito, estensione automatica, nome non valido, esclusione errori e comandi /)", async () => {
    const { adattatore, salvati } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    // Sessione vuota: non scarica
    await ctrl.inviaTesto("/salva");
    expect(salvati).toHaveLength(0);
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) =>
          v.tipo === "erroreTesto" &&
          v.titolo === "Nessun programma da salvare nella sessione corrente.",
      ),
    ).toBe(true);

    // Costruisce codice valido mescolato a errori e comandi /
    await ctrl.inviaTesto("costante x = 5");
    await ctrl.inviaTesto("x = 99"); // errore costante: escluso
    await ctrl.inviaTesto("/aiuto"); // comando /: escluso
    await ctrl.inviaTesto("stampa(x * 2)");

    // Nome non valido
    await ctrl.inviaTesto("/salva ../segreto.calvino");
    expect(salvati).toHaveLength(0);
    expect(
      ctrl.ottieniStato().trascrizione.some(
        (v) => v.tipo === "erroreTesto" && v.titolo.includes("non validi"),
      ),
    ).toBe(true);

    // Nome senza estensione -> aggiunge .calvino
    await ctrl.inviaTesto("/salva quadrato");
    expect(salvati).toHaveLength(1);
    expect(salvati[0].nome).toBe("quadrato.calvino");
    expect(salvati[0].contenuto).toBe("costante x = 5\nstampa(x * 2)\n");

    // Nome omesso senza file attivo -> programma.calvino
    await ctrl.inviaTesto("/salva");
    expect(salvati[1].nome).toBe("programma.calvino");

    // Con file attivo eseguito + codice aggiuntivo
    ctrl.caricaFileDaOggetto("base.calvino", "costante k = 3\n");
    await ctrl.inviaTesto("/esegui");
    await ctrl.inviaTesto("stampa(k + 1)");
    await ctrl.inviaTesto("/salva");
    expect(salvati[2].nome).toBe("base.calvino");
    expect(salvati[2].contenuto).toBe("costante k = 3\n\nstampa(k + 1)\n");
  });

  it("valida correttamente dimensione massima 1 MB e file binari", () => {
    const troppoGrande = new Uint8Array(1_048_577);
    troppoGrande.fill(65);
    const resGrande = validaEDecodificaByteFile("enorme.calvino", troppoGrande);
    expect(resGrande.valido).toBe(false);
    if (!resGrande.valido) {
      expect(resGrande.messaggio).toContain("troppo grande");
    }

    const binario = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0a]);
    const resBinario = validaEDecodificaByteFile("immagine.png", binario);
    expect(resBinario.valido).toBe(false);
    if (!resBinario.valido) {
      expect(resBinario.messaggio).toContain("UTF-8");
    }
  });

  it("gestisce /esempi, /esempi <categoria>, /esempio <id> ed errori preservando la sessione (Tappa 5)", async () => {
    const { adattatore } = creaAdattatoreFittizio();
    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    await ctrl.inviaTesto("costante conservata = 42");

    // Catalogo completo
    await ctrl.inviaTesto("/esempi");
    const voceTutti = ctrl
      .ottieniStato()
      .trascrizione.find((v) => v.tipo === "catalogoEsempi" && v.categoriaFiltro === null);
    expect(voceTutti?.tipo === "catalogoEsempi" && voceTutti.esempi.length).toBeGreaterThanOrEqual(
      17,
    );

    // Filtro categoria con maiuscole e spazi
    await ctrl.inviaTesto("/esempi   FISICA ");
    const voceFisica = ctrl
      .ottieniStato()
      .trascrizione.find((v) => v.tipo === "catalogoEsempi" && v.categoriaFiltro === "fisica");
    expect(voceFisica?.tipo === "catalogoEsempi" && voceFisica.esempi.length).toBeGreaterThanOrEqual(
      3,
    );

    // Errori: categoria sconosciuta, /esempio vuoto, /esempio con errore di battitura
    await ctrl.inviaTesto("/esempi astronomia");
    await ctrl.inviaTesto("/esempio");
    await ctrl.inviaTesto("/esempio spirlae");

    const errori = ctrl
      .ottieniStato()
      .trascrizione.filter((v) => v.tipo === "erroreTesto");
    expect(errori.some((e) => e.tipo === "erroreTesto" && e.suggerimento?.includes("cosmicomiche"))).toBe(
      true,
    );
    expect(
      errori.some(
        (e) =>
          e.tipo === "erroreTesto" && e.titolo.includes("Forse intendevi 'spirale_logaritmica'?"),
      ),
    ).toBe(true);

    // Variabile della sessione ancora intatta dopo gli errori
    await ctrl.inviaTesto("conservata");
    expect(
      ctrl
        .ottieniStato()
        .trascrizione.some((v) => v.tipo === "valore" && v.testoFormattato === "42"),
    ).toBe(true);

    // Avvio esempio valido con normalizzazione
    await ctrl.inviaTesto("/esempio  Fibonacci ");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("fibonacci.calvino");
    expect(
      ctrl
        .ottieniStato()
        .trascrizione.some(
          (v) => v.tipo === "stampa" && v.testo.includes("Rapporto aureo stimato"),
        ),
    ).toBe(true);
  });
});
