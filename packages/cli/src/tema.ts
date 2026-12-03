import { styleText } from "node:util";
import {
  VERSIONE_CALVINO,
  formattaDiagnosticaTesto,
  type Diagnostica,
} from "@calvino/nucleo";

export interface TemaCli {
  readonly coloriAttivi: boolean;
  intestazione(): string;
  promptPrincipale(): string;
  promptContinuazione(): string;
  valoreRisultato(testoValore: string): string;
  sistema(testo: string): string;
  successo(testo: string): string;
  erroreTesto(testo: string): string;
  diagnostica(d: Diagnostica): string;
}

export function rilevaColoriAttivi(
  isTTY: boolean | undefined,
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (env.NO_COLOR !== undefined) {
    return false;
  }
  return Boolean(isTTY);
}

export function creaTema(coloriAttivi: boolean): TemaCli {
  const applica = (
    stile: Parameters<typeof styleText>[0],
    testo: string,
  ): string =>
    coloriAttivi ? styleText(stile, testo, { validateStream: false }) : testo;

  return {
    coloriAttivi,

    intestazione(): string {
      const titolo = `Calvino ${VERSIONE_CALVINO}  ·  Console interattiva`;
      const sotto = "Digita codice Calvino, /aiuto o /esci";
      const larghezza = Math.max(titolo.length, sotto.length) + 4;
      const bordo = "─".repeat(larghezza);
      const riga1 = `│  ${titolo.padEnd(larghezza - 2)}│`;
      const riga2 = `│  ${sotto.padEnd(larghezza - 2)}│`;
      const riquadro = [`╭${bordo}╮`, riga1, riga2, `╰${bordo}╯`].join("\n");
      return applica("cyan", riquadro);
    },

    promptPrincipale(): string {
      return applica(["bold", "cyan"], "calvino ❯ ");
    },

    promptContinuazione(): string {
      return applica("dim", "      ··· ");
    },

    valoreRisultato(testoValore: string): string {
      return `${applica("green", "↳")} ${applica("cyan", testoValore)}`;
    },

    sistema(testo: string): string {
      return applica("dim", testo);
    },

    successo(testo: string): string {
      return applica("green", testo);
    },

    erroreTesto(testo: string): string {
      return applica(["bold", "red"], testo);
    },

    diagnostica(d: Diagnostica): string {
      if (!coloriAttivi) {
        return formattaDiagnosticaTesto(d);
      }

      const numRiga = String(d.riga);
      const margine = " ".repeat(numRiga.length);
      const prefissoSpazi = " ".repeat(Math.max(0, d.colonna - 1));
      const frecce = "^".repeat(Math.max(1, d.lunghezza));

      const righe = [
        applica(
          ["bold", "red"],
          `✖ ${d.categoria} in ${d.origine} (riga ${d.riga}, colonna ${d.colonna})`,
        ),
        `  ${applica("dim", `${numRiga} │`)} ${d.rigaCodice}`,
        `  ${applica("dim", `${margine} │`)} ${prefissoSpazi}${applica(["bold", "red"], frecce)}`,
        `  ${applica("bold", "Cosa è successo:")} ${d.messaggio}`,
        `  ${applica("yellow", "Suggerimento:")} ${d.suggerimento}`,
      ];
      return righe.join("\n");
    },
  };
}
