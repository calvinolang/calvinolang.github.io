import type { NomeTipoPrimitivo } from "../sintassi/ast.js";

export interface TipoCalvinoPrimitivo {
  readonly genere: "primitivo";
  readonly nome: NomeTipoPrimitivo;
}

export interface TipoCalvinoLista {
  readonly genere: "lista";
  readonly elemento: TipoCalvino;
}

export interface CampoTipoRisolto {
  readonly tipo: TipoCalvino;
  readonly opzionale: boolean;
}

export interface TipoCalvinoOggetto {
  readonly genere: "oggetto";
  readonly campi: ReadonlyMap<string, CampoTipoRisolto>;
  readonly aperto?: boolean;
}

export interface ParametroTipoRisolto {
  readonly nome?: string;
  readonly tipo: TipoCalvino;
  readonly opzionale?: boolean;
}

export interface TipoCalvinoFunzione {
  readonly genere: "funzione";
  readonly parametri: readonly ParametroTipoRisolto[];
  readonly variadico?: TipoCalvino;
  readonly ritorno: TipoCalvino;
}

export interface TipoCalvinoUnione {
  readonly genere: "unione";
  readonly membri: readonly TipoCalvino[];
}

export type TipoCalvino =
  | TipoCalvinoPrimitivo
  | TipoCalvinoLista
  | TipoCalvinoOggetto
  | TipoCalvinoFunzione
  | TipoCalvinoUnione;

export const TIPO_NUMERO: TipoCalvinoPrimitivo = { genere: "primitivo", nome: "numero" };
export const TIPO_TESTO: TipoCalvinoPrimitivo = { genere: "primitivo", nome: "testo" };
export const TIPO_BOOLEANO: TipoCalvinoPrimitivo = { genere: "primitivo", nome: "booleano" };
export const TIPO_VUOTO: TipoCalvinoPrimitivo = { genere: "primitivo", nome: "vuoto" };
export const TIPO_NULLO: TipoCalvinoPrimitivo = { genere: "primitivo", nome: "nullo" };
export const TIPO_QUALSIASI: TipoCalvinoPrimitivo = { genere: "primitivo", nome: "qualsiasi" };

export function tipoLista(elemento: TipoCalvino): TipoCalvinoLista {
  return { genere: "lista", elemento };
}

export function tipoOggetto(
  campi: ReadonlyMap<string, CampoTipoRisolto>,
  aperto = false,
): TipoCalvinoOggetto {
  return { genere: "oggetto", campi, aperto };
}

export function tipoFunzione(
  parametri: readonly ParametroTipoRisolto[],
  ritorno: TipoCalvino,
  variadico?: TipoCalvino,
): TipoCalvinoFunzione {
  return { genere: "funzione", parametri, ritorno, variadico };
}

export function tipoUnione(membri: readonly TipoCalvino[]): TipoCalvino {
  const appiattiti: TipoCalvino[] = [];
  for (const m of membri) {
    if (m.genere === "unione") {
      for (const interno of m.membri) {
        aggiungiUnico(appiattiti, interno);
      }
    } else {
      aggiungiUnico(appiattiti, m);
    }
  }
  if (appiattiti.length === 0) return TIPO_VUOTO;
  if (appiattiti.length === 1) return appiattiti[0];
  if (appiattiti.some((t) => eQualsiasi(t))) return TIPO_QUALSIASI;
  return { genere: "unione", membri: appiattiti };
}

function aggiungiUnico(lista: TipoCalvino[], candidato: TipoCalvino): void {
  const chiave = formattaTipo(candidato);
  if (!lista.some((t) => formattaTipo(t) === chiave)) {
    lista.push(candidato);
  }
}

export function eQualsiasi(tipo: TipoCalvino): boolean {
  return tipo.genere === "primitivo" && tipo.nome === "qualsiasi";
}

export function ePrimitivo(tipo: TipoCalvino, nome: NomeTipoPrimitivo): boolean {
  return tipo.genere === "primitivo" && tipo.nome === nome;
}

export function formattaTipo(tipo: TipoCalvino): string {
  switch (tipo.genere) {
    case "primitivo":
      return tipo.nome;
    case "lista":
      return `Lista<${formattaTipo(tipo.elemento)}>`;
    case "oggetto": {
      if (tipo.campi.size === 0) return "{}";
      const voci: string[] = [];
      for (const [nome, info] of tipo.campi.entries()) {
        voci.push(`${nome}${info.opzionale ? "?" : ""}: ${formattaTipo(info.tipo)}`);
      }
      return `{ ${voci.join(", ")} }`;
    }
    case "funzione": {
      const parametri = tipo.parametri.map((p, idx) => {
        const etichetta = p.nome ?? `p${idx + 1}`;
        return `${etichetta}${p.opzionale ? "?" : ""}: ${formattaTipo(p.tipo)}`;
      });
      if (tipo.variadico) {
        parametri.push(`...valori: ${formattaTipo(tipo.variadico)}`);
      }
      return `(${parametri.join(", ")}) => ${formattaTipo(tipo.ritorno)}`;
    }
    case "unione":
      return tipo.membri.map((m) => formattaTipo(m)).join(" | ");
  }
}

export function eCompatibile(sorgente: TipoCalvino, atteso: TipoCalvino): boolean {
  if (eQualsiasi(sorgente) || eQualsiasi(atteso)) {
    return true;
  }

  // Se il sorgente è una unione, ogni membro del sorgente deve essere compatibile con l'atteso
  if (sorgente.genere === "unione") {
    return sorgente.membri.every((m) => eCompatibile(m, atteso));
  }

  // Se l'atteso è una unione, basta che il sorgente sia compatibile con almeno un membro
  if (atteso.genere === "unione") {
    return atteso.membri.some((m) => eCompatibile(sorgente, m));
  }

  if (sorgente.genere === "primitivo" && atteso.genere === "primitivo") {
    return sorgente.nome === atteso.nome;
  }

  if (sorgente.genere === "lista" && atteso.genere === "lista") {
    return eCompatibile(sorgente.elemento, atteso.elemento);
  }

  if (sorgente.genere === "oggetto" && atteso.genere === "oggetto") {
    for (const [chiave, campoAtteso] of atteso.campi.entries()) {
      const campoSorgente = sorgente.campi.get(chiave);
      if (!campoSorgente) {
        if (!campoAtteso.opzionale) {
          return false;
        }
        continue;
      }
      if (!eCompatibile(campoSorgente.tipo, campoAtteso.tipo)) {
        return false;
      }
    }
    return true;
  }

  if (sorgente.genere === "funzione" && atteso.genere === "funzione") {
    // Una funzione passata come callback può ignorare parametri extra (stile TypeScript),
    // ma non può richiedere più parametri obbligatori di quanti ne offra il chiamante.
    const obbligatoriSorgente = sorgente.parametri.filter((p) => !p.opzionale).length;
    const maxAttesi = atteso.variadico ? Number.POSITIVE_INFINITY : atteso.parametri.length;
    if (obbligatoriSorgente > maxAttesi) {
      return false;
    }

    const comuni = Math.min(sorgente.parametri.length, atteso.parametri.length);
    for (let i = 0; i < comuni; i++) {
      // Controllo permissivo/controvariante per ergonomia didattica
      if (
        !eCompatibile(atteso.parametri[i].tipo, sorgente.parametri[i].tipo) &&
        !eCompatibile(sorgente.parametri[i].tipo, atteso.parametri[i].tipo)
      ) {
        return false;
      }
    }

    if (ePrimitivo(atteso.ritorno, "vuoto")) {
      return true;
    }
    return eCompatibile(sorgente.ritorno, atteso.ritorno);
  }

  return false;
}
