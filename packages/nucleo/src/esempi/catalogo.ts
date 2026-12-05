import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import { CATALOGO_ESEMPI, CATEGORIE_ESEMPI } from "./datiCatalogo.js";
import type {
  CategoriaEsempio,
  EsempioDidattico,
  IdCategoriaEsempio,
  LivelloEsempio,
} from "./tipiCatalogo.js";

export { CATALOGO_ESEMPI, CATEGORIE_ESEMPI };

const ORDINE_LIVELLI: Record<LivelloEsempio, number> = {
  base: 0,
  intermedio: 1,
  avanzato: 2,
};

export function normalizzaChiaveCatalogo(testo: string): string {
  return testo.trim().toLowerCase();
}

export function trovaCategoriaEsempi(nome: string): CategoriaEsempio | undefined {
  const chiave = normalizzaChiaveCatalogo(nome);
  if (chiave.length === 0) return undefined;
  return CATEGORIE_ESEMPI.find((cat) => cat.id === chiave);
}

export function elencaEsempi(
  categoria?: IdCategoriaEsempio,
): readonly EsempioDidattico[] {
  const filtrati = categoria
    ? CATALOGO_ESEMPI.filter((e) => e.categoria === categoria)
    : [...CATALOGO_ESEMPI];

  if (!categoria) {
    return filtrati;
  }

  return [...filtrati].sort(
    (a, b) => ORDINE_LIVELLI[a.livello] - ORDINE_LIVELLI[b.livello],
  );
}

export function trovaEsempio(id: string): EsempioDidattico | undefined {
  const chiave = normalizzaChiaveCatalogo(id);
  if (chiave.length === 0) return undefined;
  return CATALOGO_ESEMPI.find((e) => e.id === chiave);
}

export function suggerisciCategoriaEsempi(input: string): string | undefined {
  const chiave = normalizzaChiaveCatalogo(input);
  if (chiave.length === 0) return undefined;
  return suggerisciSimile(
    chiave,
    CATEGORIE_ESEMPI.map((c) => c.id),
  );
}

export function suggerisciEsempio(input: string): string | undefined {
  const chiave = normalizzaChiaveCatalogo(input);
  if (chiave.length === 0) return undefined;

  const tuttiId = CATALOGO_ESEMPI.map((e) => e.id);
  const diretto = suggerisciSimile(chiave, tuttiId);
  if (diretto) return diretto;

  // Controlla prefisso o inclusione esatta su un frammento dell'identificatore
  const perSottostringa = CATALOGO_ESEMPI.find(
    (e) => e.id.includes(chiave) || chiave.includes(e.id),
  );
  if (perSottostringa) return perSottostringa.id;

  // Controlla somiglianza rispetto ai singoli segmenti separati da '_' (es. "spirlae" -> "spirale_logaritmica")
  const mappaSegmenti = new Map<string, string>();
  for (const esempio of CATALOGO_ESEMPI) {
    for (const segmento of esempio.id.split("_")) {
      if (segmento.length >= 3 && !mappaSegmenti.has(segmento)) {
        mappaSegmenti.set(segmento, esempio.id);
      }
    }
  }
  const segmentoSimile = suggerisciSimile(chiave, [...mappaSegmenti.keys()]);
  return segmentoSimile ? mappaSegmenti.get(segmentoSimile) : undefined;
}

function etichettaCategoria(id: IdCategoriaEsempio): string {
  return CATEGORIE_ESEMPI.find((c) => c.id === id)?.etichetta ?? id;
}

export function formattaCatalogoEsempiTesto(
  categoria?: IdCategoriaEsempio,
): string {
  const categorieDaMostrare = categoria
    ? CATEGORIE_ESEMPI.filter((c) => c.id === categoria)
    : CATEGORIE_ESEMPI;

  const righe: string[] = [
    categoria
      ? `Esempi Calvino — ${etichettaCategoria(categoria)}:`
      : "Catalogo degli esempi Calvino:",
  ];

  for (const cat of categorieDaMostrare) {
    const lista = elencaEsempi(cat.id);
    if (lista.length === 0) continue;
    righe.push("");
    righe.push(`${cat.etichetta} (${cat.id}) — ${cat.descrizione}`);
    for (const es of lista) {
      const idAllineato = es.id.padEnd(24);
      righe.push(
        `  ${idAllineato} ${es.titolo} [${es.livello} · ${es.modalita}]`,
      );
    }
  }

  righe.push("");
  righe.push("Digita /esempio <identificatore> per avviare subito un esempio.");
  return righe.join("\n");
}

export function formattaSchedaEsempioTesto(esempio: EsempioDidattico): string {
  const cat = etichettaCategoria(esempio.categoria);
  const righe = [
    `Esempio: ${esempio.titolo} (${cat} · ${esempio.livello} · ${esempio.modalita})`,
    esempio.descrizione,
  ];
  if (esempio.riferimento) {
    righe.push(
      `Riferimento: «${esempio.riferimento.racconto}», in ${esempio.riferimento.libro}.`,
    );
    righe.push(`Idea scientifica: ${esempio.riferimento.ideaScientifica}`);
  }
  return righe.join("\n");
}
