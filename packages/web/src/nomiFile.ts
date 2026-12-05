export const DIMENSIONE_MASSIMA_FILE_BYTE = 1_048_576; // 1 MB
export const NOME_FILE_PREDEFINITO = "programma.calvino";

export type EsitoNomeFile =
  | { readonly valido: true; readonly nome: string }
  | { readonly valido: false; readonly messaggio: string; readonly suggerimento: string };

export type EsitoDecodificaFile =
  | { readonly valido: true; readonly sorgente: string }
  | { readonly valido: false; readonly messaggio: string; readonly suggerimento: string };

export function contaRighe(sorgente: string): number {
  if (sorgente.length === 0) return 0;
  const normalizzato = sorgente.replace(/\r\n/g, "\n");
  const senzaFinale = normalizzato.endsWith("\n")
    ? normalizzato.slice(0, -1)
    : normalizzato;
  if (senzaFinale.length === 0) return 0;
  return senzaFinale.split("\n").length;
}

export function etichettaRighe(numeroRighe: number): string {
  return numeroRighe === 1 ? "1 riga" : `${numeroRighe} righe`;
}

export function normalizzaNomeFileSalvataggio(
  nomeRichiesto: string,
  nomeFileAttivo: string | null,
): EsitoNomeFile {
  const pulito = nomeRichiesto.trim();

  if (pulito.length === 0) {
    return {
      valido: true,
      nome: nomeFileAttivo ?? NOME_FILE_PREDEFINITO,
    };
  }

  if (
    pulito.includes("/") ||
    pulito.includes("\\") ||
    pulito.includes("..") ||
    /[\u0000-\u001F\u007F:*?"<>|]/.test(pulito)
  ) {
    return {
      valido: false,
      messaggio: `Il nome file '${pulito}' contiene caratteri non validi o percorsi non consentiti.`,
      suggerimento: "Usa un nome semplice senza barre o simboli speciali, ad esempio: /salva esercizio.calvino",
    };
  }

  if (pulito === "." || pulito.startsWith(".")) {
    return {
      valido: false,
      messaggio: `Il nome file '${pulito}' non è valido.`,
      suggerimento: "Scegli un nome descrittivo che inizi con una lettera o un numero, ad esempio: /salva saluto.calvino",
    };
  }

  const ultimoPunto = pulito.lastIndexOf(".");
  if (ultimoPunto === -1) {
    return { valido: true, nome: `${pulito}.calvino` };
  }

  if (ultimoPunto === pulito.length - 1) {
    return { valido: true, nome: `${pulito}calvino` };
  }

  return { valido: true, nome: pulito };
}

export function validaEDecodificaByteFile(
  nome: string,
  byte: Uint8Array,
): EsitoDecodificaFile {
  if (byte.byteLength > DIMENSIONE_MASSIMA_FILE_BYTE) {
    return {
      valido: false,
      messaggio: `Il file '${nome}' è troppo grande (massimo 1 MB).`,
      suggerimento: "Scegli un file di testo .calvino di dimensioni inferiori a 1 MB.",
    };
  }

  for (let i = 0; i < byte.length; i += 1) {
    if (byte[i] === 0) {
      return {
        valido: false,
        messaggio: `Il file '${nome}' non sembra un file di testo UTF-8 leggibile.`,
        suggerimento: "Seleziona un programma scritto in testo semplice (.calvino) e non un file binario.",
      };
    }
  }

  try {
    const decodificatore = new TextDecoder("utf-8", { fatal: true });
    const sorgente = decodificatore.decode(byte);
    return { valido: true, sorgente };
  } catch {
    return {
      valido: false,
      messaggio: `Il file '${nome}' non sembra un file di testo UTF-8 leggibile.`,
      suggerimento: "Salva il file in codifica UTF-8 e riprova con /carica.",
    };
  }
}
