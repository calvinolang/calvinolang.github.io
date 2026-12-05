import {
  CATALOGO_ESEMPI,
  CATEGORIE_ESEMPI,
  trovaEsempio,
  type EsempioDidattico,
} from "@calvino/nucleo";

export interface VoceQuickPickEsempio {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly detail: string;
}

function etichettaCategoria(id: string): string {
  return CATEGORIE_ESEMPI.find((c) => c.id === id)?.etichetta ?? id;
}

export function creaVociQuickPickEsempi(): readonly VoceQuickPickEsempio[] {
  return CATALOGO_ESEMPI.map((esempio) => {
    const baseDetail = esempio.riferimento
      ? `${esempio.descrizione} Riferimento: «${esempio.riferimento.racconto}» (${esempio.riferimento.libro}).`
      : esempio.descrizione;

    return {
      id: esempio.id,
      label: esempio.titolo,
      description: `${etichettaCategoria(esempio.categoria)} · ${esempio.livello} · ${esempio.modalita}`,
      detail: baseDetail,
    };
  });
}

export function ottieniEsempioPerId(id: string): EsempioDidattico | undefined {
  return trovaEsempio(id);
}
