import type { FileAttivo, ProgrammaSalvabile } from "./tipi.js";

export function creaProgrammaSalvabileVuoto(): ProgrammaSalvabile {
  return {
    baseFile: null,
    frammentiSessione: [],
  };
}

export function aggiungiFrammentoValido(
  programma: ProgrammaSalvabile,
  sorgente: string,
): ProgrammaSalvabile {
  const pulito = sorgente.replace(/\r\n/g, "\n").trimEnd();
  if (pulito.trim().length === 0) {
    return programma;
  }

  return {
    baseFile: programma.baseFile,
    frammentiSessione: [...programma.frammentiSessione, pulito],
  };
}

export function impostaBaseDaFileEseguito(sorgenteFile: string): ProgrammaSalvabile {
  return {
    baseFile: sorgenteFile.replace(/\r\n/g, "\n"),
    frammentiSessione: [],
  };
}

export function componiSorgenteSalvabile(
  programma: ProgrammaSalvabile,
  fileAttivo: FileAttivo | null,
): string | null {
  if (programma.baseFile !== null) {
    const basePulita = programma.baseFile.replace(/\r\n/g, "\n").trimEnd();
    if (programma.frammentiSessione.length === 0) {
      return basePulita.length === 0 ? "\n" : `${basePulita}\n`;
    }
    const coda = programma.frammentiSessione.join("\n");
    return basePulita.length === 0 ? `${coda}\n` : `${basePulita}\n\n${coda}\n`;
  }

  if (programma.frammentiSessione.length > 0) {
    return `${programma.frammentiSessione.join("\n")}\n`;
  }

  if (fileAttivo !== null) {
    const testo = fileAttivo.sorgente.replace(/\r\n/g, "\n").trimEnd();
    return testo.length === 0 ? "\n" : `${testo}\n`;
  }

  return null;
}

export function haContenutoSalvabile(
  programma: ProgrammaSalvabile,
  fileAttivo: FileAttivo | null,
): boolean {
  return (
    programma.baseFile !== null ||
    programma.frammentiSessione.length > 0 ||
    fileAttivo !== null
  );
}
