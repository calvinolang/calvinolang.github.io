import { PassThrough } from "node:stream";
import { describe, expect, it } from "vitest";
import { eseguiCli } from "../../cli/src/cli.js";
import {
  creaControlloreConsole,
  type AdattatoreFile,
  type EsitoSelezioneFile,
} from "../src/index.js";

describe("Compatibilità round-trip Console Web ↔ CLI (SC-004)", () => {
  it("completa scrivi → /salva → /azzera → /carica → /esegui e produce output identico nella CLI", async () => {
    let fileSalvato: { nome: string; contenuto: string } | null = null;

    const adattatore: AdattatoreFile = {
      async selezionaFile(): Promise<EsitoSelezioneFile> {
        if (!fileSalvato) return { stato: "annullato" };
        return {
          stato: "selezionato",
          nome: fileSalvato.nome,
          sorgente: fileSalvato.contenuto,
        };
      },
      async salvaFile(nome: string, contenuto: string): Promise<void> {
        fileSalvato = { nome, contenuto };
      },
    };

    const ctrl = creaControlloreConsole({ adattatoreFile: adattatore });

    // 1. Scrive un programma conversazionale (incluso un errore intermedio che NON va salvato)
    await ctrl.inviaTesto("costante città = \"Torino\"");
    await ctrl.inviaTesto("funzione saluta(nome: testo): testo {");
    await ctrl.inviaTesto("  ritorna `Ciao da ${nome}!`");
    await ctrl.inviaTesto("}");
    await ctrl.inviaTesto("città = \"Roma\""); // errore intenzionale da escludere
    await ctrl.inviaTesto("stampa(saluta(città))");
    await ctrl.inviaTesto("stampa(intervallo(1, 3))");

    // 2. Salva su disco simulato
    await ctrl.inviaTesto("/salva saluto_torino");
    expect(fileSalvato).not.toBeNull();
    expect(fileSalvato!.nome).toBe("saluto_torino.calvino");
    expect(fileSalvato!.contenuto).not.toContain('città = "Roma"');

    // 3. Azzera la sessione
    await ctrl.inviaTesto("/azzera");
    await ctrl.inviaTesto("/pulisci");

    // 4. Ricarica ed esegue nella console web
    await ctrl.inviaTesto("/carica");
    expect(ctrl.ottieniStato().fileAttivo?.nome).toBe("saluto_torino.calvino");
    await ctrl.inviaTesto("/esegui");

    const stampeWeb = ctrl
      .ottieniStato()
      .trascrizione.filter((v) => v.tipo === "stampa")
      .map((v) => v.testo);
    expect(stampeWeb).toEqual(["Ciao da Torino!", "[1, 2, 3]"]);

    // 5. Esegue lo stesso file .calvino tramite la CLI della Tappa 1
    let stdoutCli = "";
    let stderrCli = "";
    const outStream = new PassThrough();
    const errStream = new PassThrough();
    outStream.on("data", (chunk: Buffer) => {
      stdoutCli += chunk.toString("utf8");
    });
    errStream.on("data", (chunk: Buffer) => {
      stderrCli += chunk.toString("utf8");
    });

    const codiceUscita = await eseguiCli([fileSalvato!.nome], {
      output: outStream,
      errorOutput: errStream,
      colori: false,
      isTTY: false,
      leggiFile: async () => fileSalvato!.contenuto,
    });

    expect(codiceUscita).toBe(0);
    expect(stderrCli).toBe("");
    expect(stdoutCli.trimEnd().split("\n")).toEqual(stampeWeb);
  });
});
