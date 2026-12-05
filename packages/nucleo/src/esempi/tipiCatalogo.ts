export type IdCategoriaEsempio =
  | "matematica"
  | "informatica"
  | "fisica"
  | "biologia"
  | "cosmicomiche";

export type LivelloEsempio = "base" | "intermedio" | "avanzato";

export type ModalitaEsempio = "testo" | "grafica" | "agenti";

export interface CategoriaEsempio {
  readonly id: IdCategoriaEsempio;
  readonly etichetta: string;
  readonly descrizione: string;
}

export interface RiferimentoCosmicomiche {
  readonly racconto: string;
  readonly libro: string;
  readonly ideaScientifica: string;
}

export interface EsempioDidattico {
  readonly id: string;
  readonly titolo: string;
  readonly categoria: IdCategoriaEsempio;
  readonly livello: LivelloEsempio;
  readonly modalita: ModalitaEsempio;
  readonly descrizione: string;
  readonly percorsoFile: string;
  readonly sorgente: string;
  readonly riferimento?: RiferimentoCosmicomiche;
}
