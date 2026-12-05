import { validaEDecodificaByteFile } from "./nomiFile.js";
import type { AdattatoreFile, EsitoSelezioneFile } from "./tipi.js";

export async function leggiFileBrowser(file: File): Promise<EsitoSelezioneFile> {
  try {
    const buffer = await file.arrayBuffer();
    const byte = new Uint8Array(buffer);
    const decodifica = validaEDecodificaByteFile(file.name, byte);
    if (!decodifica.valido) {
      return {
        stato: "errore",
        messaggio: decodifica.messaggio,
        suggerimento: decodifica.suggerimento,
      };
    }
    return {
      stato: "selezionato",
      nome: file.name,
      sorgente: decodifica.sorgente,
    };
  } catch {
    return {
      stato: "errore",
      messaggio: `Impossibile leggere il file '${file.name}'.`,
      suggerimento: "Controlla che il file esista e sia leggibile, poi riprova.",
    };
  }
}

export function creaAdattatoreFileBrowser(
  doc: Document = document,
  win: Window = window,
): AdattatoreFile {
  return {
    selezionaFile(): Promise<EsitoSelezioneFile> {
      return new Promise<EsitoSelezioneFile>((resolve) => {
        const input = doc.createElement("input");
        input.type = "file";
        input.accept = ".calvino,text/plain";
        input.style.display = "none";

        let risolto = false;
        let timerFocus: ReturnType<typeof setTimeout> | undefined;

        const pulisci = (): void => {
          if (timerFocus !== undefined) {
            clearTimeout(timerFocus);
          }
          win.removeEventListener("focus", suFocusFinestra);
          input.remove();
        };

        const completa = (esito: EsitoSelezioneFile): void => {
          if (risolto) return;
          risolto = true;
          pulisci();
          resolve(esito);
        };

        const suFocusFinestra = (): void => {
          // Fallback per browser che non emettono sempre l'evento 'cancel'
          timerFocus = setTimeout(() => {
            if (!risolto && (!input.files || input.files.length === 0)) {
              completa({ stato: "annullato" });
            }
          }, 300);
        };

        input.addEventListener("change", () => {
          const file = input.files?.[0];
          if (!file) {
            completa({ stato: "annullato" });
            return;
          }
          void leggiFileBrowser(file).then(completa);
        });

        input.addEventListener("cancel", () => {
          completa({ stato: "annullato" });
        });

        doc.body.appendChild(input);
        win.addEventListener("focus", suFocusFinestra);
        input.click();
      });
    },

    async salvaFile(nomeFile: string, contenuto: string): Promise<void> {
      const blob = new Blob([contenuto], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const collegamento = doc.createElement("a");
      collegamento.href = url;
      collegamento.download = nomeFile;
      collegamento.style.display = "none";

      doc.body.appendChild(collegamento);
      try {
        collegamento.click();
      } finally {
        collegamento.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    },
  };
}
