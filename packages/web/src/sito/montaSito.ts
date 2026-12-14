import {
  CATALOGO_ESEMPI,
  CATEGORIE_ESEMPI,
  COLORI_ITALIANI,
  VERSIONE_CALVINO,
  elencaEsempi,
  type EsempioDidattico,
  type IdCategoriaEsempio,
} from "@calvino/nucleo";
import { montaConsoleWeb } from "../montaConsole.js";
import iconaCalvino from "../risorse/calvino-icona.png";
import type { IstanzaConsoleWeb, OpzioniMontaggio } from "../tipi.js";
import {
  NOTA_SENZA_CLASSI,
  SEZIONI_SINTASSI,
  type IdSezioneSintassi,
} from "./contenutiSintassi.js";
import { LEZIONI_TUTORIAL } from "./contenutiTutorial.js";

export type FiltroGalleria = "tutti" | IdCategoriaEsempio;

export interface OpzioniMontaggioSito {
  readonly opzioniConsole?: OpzioniMontaggio;
}

export interface IstanzaSitoCalvino {
  readonly console: IstanzaConsoleWeb;
  selezionaFiltroGalleria(filtro: FiltroGalleria): void;
  selezionaTabSintassi(id: IdSezioneSintassi): void;
  impostaConsoleEspansa(espansa: boolean): void;
  provaEsempio(id: string): Promise<void>;
  provaLezione(idLezione: string): Promise<void>;
  distruggi(): void;
}

function etichettaCategoria(id: IdCategoriaEsempio): string {
  return CATEGORIE_ESEMPI.find((c) => c.id === id)?.etichetta ?? id;
}

function creaPreCodice(doc: Document, codice: string): HTMLElement {
  const pre = doc.createElement("pre");
  pre.className = "sito-blocco-codice";
  const code = doc.createElement("code");
  code.textContent = codice;
  pre.appendChild(code);
  return pre;
}

function creaTestataSezione(
  doc: Document,
  occhiello: string,
  titolo: string,
  descrizione: string,
): HTMLElement {
  const wrap = doc.createElement("div");
  wrap.className = "sito-testata-sezione";

  const spanOcchiello = doc.createElement("span");
  spanOcchiello.className = "sito-occhiello";
  spanOcchiello.textContent = occhiello;

  const h2 = doc.createElement("h2");
  h2.textContent = titolo;

  const p = doc.createElement("p");
  p.textContent = descrizione;

  wrap.appendChild(spanOcchiello);
  wrap.appendChild(h2);
  wrap.appendChild(p);
  return wrap;
}

export function montaSitoCalvino(
  contenitore: HTMLElement,
  opzioni: OpzioniMontaggioSito = {},
): IstanzaSitoCalvino {
  const doc = contenitore.ownerDocument;
  contenitore.textContent = "";

  const pagina = doc.createElement("div");
  pagina.className = "sito-calvino";

  // 1. Barra di navigazione
  const nav = doc.createElement("nav");
  nav.className = "sito-nav";
  nav.setAttribute("aria-label", "Navigazione principale di Calvino");

  const navCont = doc.createElement("div");
  navCont.className = "sito-contenitore sito-nav-interno";

  const marchio = doc.createElement("a");
  marchio.className = "sito-marchio";
  marchio.href = "#inizio";

  const logoNav = doc.createElement("img");
  logoNav.className = "sito-marchio-logo";
  logoNav.src = iconaCalvino;
  logoNav.alt = "Logo di Calvino";

  const nomeMarchio = doc.createElement("span");
  nomeMarchio.textContent = "Calvino";

  marchio.appendChild(logoNav);
  marchio.appendChild(nomeMarchio);

  const linkNav = doc.createElement("div");
  linkNav.className = "sito-nav-link";
  const vociMenu: ReadonlyArray<{ href: string; testo: string; esterno?: boolean }> = [
    { href: "#console", testo: "Console" },
    { href: "#tutorial", testo: "Tutorial" },
    { href: "#sintassi", testo: "Sintassi" },
    { href: "#esempi", testo: "Esempi" },
    { href: "#strumenti", testo: "Strumenti" },
    {
      href: "https://github.com/calvinolang/calvinolang.github.io",
      testo: "GitHub",
      esterno: true,
    },
  ];
  for (const voce of vociMenu) {
    const a = doc.createElement("a");
    a.href = voce.href;
    a.textContent = voce.testo;
    if (voce.esterno) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    linkNav.appendChild(a);
  }

  navCont.appendChild(marchio);
  navCont.appendChild(linkNav);
  nav.appendChild(navCont);
  pagina.appendChild(nav);

  // 2. Apertura editoriale (Hero)
  const hero = doc.createElement("header");
  hero.id = "inizio";
  hero.className = "sito-hero";

  const heroCont = doc.createElement("div");
  heroCont.className = "sito-contenitore";

  const heroGriglia = doc.createElement("div");
  heroGriglia.className = "sito-hero-griglia";

  const heroTesti = doc.createElement("div");
  const occhiello = doc.createElement("span");
  occhiello.className = "sito-occhiello";
  occhiello.textContent = `Calvino ${VERSIONE_CALVINO} · Linguaggio didattico in italiano`;

  const h1 = doc.createElement("h1");
  h1.className = "sito-hero-titolo";
  h1.textContent = "Calvino";

  const sottotitolo = doc.createElement("p");
  sottotitolo.className = "sito-hero-sottotitolo";
  sottotitolo.textContent =
    "Calvino è un linguaggio interpretato interamente in italiano: pensato per chi apre la propria prima finestra sul calcolo, sulle geometrie in movimento e sui piccoli mondi popolati di agenti, senza dover prima tradurre il pensiero in un gergo straniero.";

  const azioniHero = doc.createElement("div");
  azioniHero.className = "sito-hero-azioni";

  const ctaConsole = doc.createElement("a");
  ctaConsole.className = "sito-btn sito-btn-primario";
  ctaConsole.href = "#console";
  ctaConsole.textContent = "Prova subito in console";

  const ctaEsempi = doc.createElement("a");
  ctaEsempi.className = "sito-btn sito-btn-secondario";
  ctaEsempi.href = "#esempi";
  ctaEsempi.textContent = `Esplora i ${CATALOGO_ESEMPI.length} esempi`;

  const ctaTutorial = doc.createElement("a");
  ctaTutorial.className = "sito-btn sito-btn-secondario";
  ctaTutorial.href = "#tutorial";
  ctaTutorial.textContent = "Segui il tutorial";

  azioniHero.appendChild(ctaConsole);
  azioniHero.appendChild(ctaEsempi);
  azioniHero.appendChild(ctaTutorial);

  heroTesti.appendChild(occhiello);
  heroTesti.appendChild(h1);
  heroTesti.appendChild(sottotitolo);
  heroTesti.appendChild(azioniHero);

  const heroFigura = doc.createElement("div");
  heroFigura.className = "sito-hero-figura";

  const logoCornice = doc.createElement("div");
  logoCornice.className = "sito-hero-logo-cornice";

  const logoHero = doc.createElement("img");
  logoHero.className = "sito-hero-logo";
  logoHero.src = iconaCalvino;
  logoHero.alt = "Mascotte illustrata del linguaggio Calvino";

  logoCornice.appendChild(logoHero);
  heroFigura.appendChild(logoCornice);

  heroGriglia.appendChild(heroTesti);
  heroGriglia.appendChild(heroFigura);

  const pilastri = doc.createElement("div");
  pilastri.className = "sito-pilastri";
  const datiPilastri = [
    {
      titolo: "Esattezza senza peso",
      testo:
        "Una sintassi nitida e tipizzata in italiano, priva di classi e gerarchie superflue: restano funzioni, liste, nomi precisi delle cose ed errori che indicano sempre dove e come intervenire.",
    },
    {
      titolo: "Figure e piccoli mondi",
      testo:
        "Dalla stessa console si tracciano orbite e frattali con la libreria Grafica e si osservano ecosistemi, formiche e cristalli prendere forma passo dopo passo con la libreria Agenti.",
    },
    {
      titolo: "Un solo nucleo, tre ambienti",
      testo:
        "Console web nel browser, interprete da riga di comando e plugin per Visual Studio Code condividono lo stesso identico nucleo: un programma si comporta allo stesso modo ovunque.",
    },
  ];
  for (const p of datiPilastri) {
    const carta = doc.createElement("article");
    carta.className = "sito-pilastro";
    const h3 = doc.createElement("h3");
    h3.textContent = p.titolo;
    const desc = doc.createElement("p");
    desc.textContent = p.testo;
    carta.appendChild(h3);
    carta.appendChild(desc);
    pilastri.appendChild(carta);
  }

  heroCont.appendChild(heroGriglia);
  heroCont.appendChild(pilastri);
  hero.appendChild(heroCont);
  pagina.appendChild(hero);

  // 3. Sezione Console Web Integrata
  const sezConsole = doc.createElement("section");
  sezConsole.id = "console";
  sezConsole.className = "sito-sezione";

  const consoleCont = doc.createElement("div");
  consoleCont.className = "sito-contenitore";
  consoleCont.appendChild(
    creaTestataSezione(
      doc,
      "Console interattiva",
      "Prova subito nella console",
      "Scrivi un'espressione, digita /esempi o trascina qui un file .calvino. La risposta arriva subito, con la sobrietà di un taccuino a righe e la precisione di uno strumento da laboratorio.",
    ),
  );

  const corniceConsole = doc.createElement("div");
  corniceConsole.className = "sito-cornice-console";

  const barraFinestra = doc.createElement("div");
  barraFinestra.className = "sito-barra-finestra";

  const pallini = doc.createElement("span");
  pallini.className = "sito-pallini";
  pallini.setAttribute("aria-hidden", "true");
  for (const idx of [1, 2, 3]) {
    const dot = doc.createElement("span");
    dot.className = `sito-pallino sito-pallino--${idx}`;
    pallini.appendChild(dot);
  }

  const etichettaFinestra = doc.createElement("span");
  etichettaFinestra.className = "sito-titolo-finestra";
  etichettaFinestra.textContent = "calvino — console web (salva e carica file .calvino dal tuo computer)";

  let consoleEspansa = false;
  const btnEspandi = doc.createElement("button");
  btnEspandi.type = "button";
  btnEspandi.className = "sito-btn-espandi";
  btnEspandi.textContent = "Espandi a tutto schermo";
  btnEspandi.setAttribute("aria-expanded", "false");
  btnEspandi.setAttribute("aria-label", "Espandi o riduci la finestra della console web");

  const impostaConsoleEspansa = (espansa: boolean): void => {
    consoleEspansa = espansa;
    corniceConsole.classList.toggle("sito-cornice-console--espansa", espansa);
    doc.body?.classList.toggle("sito-console-espansa-attiva", espansa);
    btnEspandi.textContent = espansa ? "Riduci finestra" : "Espandi a tutto schermo";
    btnEspandi.setAttribute("aria-expanded", espansa ? "true" : "false");
  };

  btnEspandi.addEventListener("click", () => {
    impostaConsoleEspansa(!consoleEspansa);
  });

  barraFinestra.appendChild(pallini);
  barraFinestra.appendChild(etichettaFinestra);
  barraFinestra.appendChild(btnEspandi);

  const slotConsole = doc.createElement("div");
  slotConsole.className = "sito-slot-console";

  corniceConsole.appendChild(barraFinestra);
  corniceConsole.appendChild(slotConsole);
  consoleCont.appendChild(corniceConsole);
  sezConsole.appendChild(consoleCont);
  pagina.appendChild(sezConsole);

  const istanzaConsole = montaConsoleWeb(slotConsole, {
    focusAutomatico: false,
    ...opzioni.opzioniConsole,
  });

  const scorriAllaConsole = (): void => {
    if (typeof sezConsole.scrollIntoView === "function") {
      sezConsole.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const provaEsempio = async (id: string): Promise<void> => {
    scorriAllaConsole();
    await istanzaConsole.controllore.inviaTesto(`/esempio ${id}`);
  };

  const provaLezione = async (idLezione: string): Promise<void> => {
    const lezione = LEZIONI_TUTORIAL.find((l) => l.id === idLezione);
    if (!lezione) return;
    scorriAllaConsole();
    istanzaConsole.controllore.caricaFileDaOggetto(
      `lezione_${lezione.numero}.calvino`,
      lezione.codice,
    );
    await istanzaConsole.controllore.inviaTesto("/esegui");
  };

  // 4. Sezione Tutorial
  const sezTutorial = doc.createElement("section");
  sezTutorial.id = "tutorial";
  sezTutorial.className = "sito-sezione sito-sezione-alternata";

  const tutCont = doc.createElement("div");
  tutCont.className = "sito-contenitore";
  tutCont.appendChild(
    creaTestataSezione(
      doc,
      "Tutorial guidato",
      "Otto passi per cominciare",
      "Dalla prima riga stampata fino alle traiettorie disegnate nello spazio e ai mondi popolati di agenti: ogni tappa si legge in un minuto e si verifica dal vivo nella console con un solo clic.",
    ),
  );

  const grigliaTutorial = doc.createElement("div");
  grigliaTutorial.className = "sito-griglia-tutorial";

  for (const lezione of LEZIONI_TUTORIAL) {
    const card = doc.createElement("article");
    card.className = "sito-scheda-lezione";
    card.dataset.lezioneId = lezione.id;

    const head = doc.createElement("div");
    head.className = "sito-lezione-intestazione";
    const num = doc.createElement("span");
    num.className = "sito-lezione-numero";
    num.textContent = `Tappa ${lezione.numero} di ${LEZIONI_TUTORIAL.length}`;
    head.appendChild(num);

    const h3 = doc.createElement("h3");
    h3.textContent = lezione.titolo;

    const sub = doc.createElement("p");
    sub.className = "sito-lezione-sottotitolo";
    sub.textContent = lezione.sottotitolo;

    const spieg = doc.createElement("p");
    spieg.className = "sito-lezione-spiegazione";
    spieg.textContent = lezione.spiegazione;

    const pre = creaPreCodice(doc, lezione.codice);

    const piede = doc.createElement("div");
    piede.className = "sito-lezione-piede";

    const nota = doc.createElement("p");
    nota.className = "sito-lezione-nota";
    nota.textContent = lezione.cosaOsservare;

    const btnProva = doc.createElement("button");
    btnProva.type = "button";
    btnProva.className = "sito-btn sito-btn-primario sito-btn-piccolo";
    btnProva.dataset.provaLezione = lezione.id;
    btnProva.textContent = "Prova in console";
    btnProva.addEventListener("click", () => {
      void provaLezione(lezione.id);
    });

    piede.appendChild(nota);
    piede.appendChild(btnProva);

    card.appendChild(head);
    card.appendChild(h3);
    card.appendChild(sub);
    card.appendChild(spieg);
    card.appendChild(pre);
    card.appendChild(piede);
    grigliaTutorial.appendChild(card);
  }

  tutCont.appendChild(grigliaTutorial);
  sezTutorial.appendChild(tutCont);
  pagina.appendChild(sezTutorial);

  // 5. Sezione Sintassi e Librerie
  const sezSintassi = doc.createElement("section");
  sezSintassi.id = "sintassi";
  sezSintassi.className = "sito-sezione";

  const sintCont = doc.createElement("div");
  sintCont.className = "sito-contenitore";
  sintCont.appendChild(
    creaTestataSezione(
      doc,
      "Riferimento rapido",
      "Mappa del linguaggio e delle librerie",
      "Tutto ciò che serve per orientarsi a colpo d'occhio: parole chiave, tipi, operazioni matematiche, figure bidimensionali e regole per gli agenti.",
    ),
  );

  const notaFilosofia = doc.createElement("p");
  notaFilosofia.className = "sito-nota-filosofia";
  notaFilosofia.textContent = NOTA_SENZA_CLASSI;
  sintCont.appendChild(notaFilosofia);

  const barraTab = doc.createElement("div");
  barraTab.className = "sito-barra-tab";
  barraTab.setAttribute("role", "tablist");
  barraTab.setAttribute("aria-label", "Sezioni della guida alla sintassi");

  const pannelloSintassi = doc.createElement("div");
  pannelloSintassi.className = "sito-pannello-sintassi";
  pannelloSintassi.setAttribute("role", "tabpanel");

  const bottoniTab = new Map<IdSezioneSintassi, HTMLButtonElement>();

  const renderizzaTabSintassi = (idAttivo: IdSezioneSintassi): void => {
    for (const [id, btn] of bottoniTab) {
      const attivo = id === idAttivo;
      btn.classList.toggle("sito-tab--attivo", attivo);
      btn.setAttribute("aria-selected", attivo ? "true" : "false");
    }

    const sezione =
      SEZIONI_SINTASSI.find((s) => s.id === idAttivo) ?? SEZIONI_SINTASSI[0];
    pannelloSintassi.textContent = "";

    const intro = doc.createElement("p");
    intro.className = "sito-sintassi-intro";
    intro.textContent = sezione.introduzione;
    pannelloSintassi.appendChild(intro);

    const avvolgi = doc.createElement("div");
    avvolgi.className = "sito-tabella-avvolgi";

    const tabella = doc.createElement("table");
    tabella.className = "sito-tabella";

    const thead = doc.createElement("thead");
    const trHead = doc.createElement("tr");
    for (const col of ["Forma / Comando", "A cosa serve", "Esempio"]) {
      const th = doc.createElement("th");
      th.textContent = col;
      trHead.appendChild(th);
    }
    thead.appendChild(trHead);
    tabella.appendChild(thead);

    const tbody = doc.createElement("tbody");
    for (const voce of sezione.voci) {
      const tr = doc.createElement("tr");

      const tdForma = doc.createElement("td");
      const codeForma = doc.createElement("code");
      codeForma.textContent = voce.forma;
      tdForma.appendChild(codeForma);

      const tdDesc = doc.createElement("td");
      tdDesc.textContent = voce.descrizione;

      const tdEsempio = doc.createElement("td");
      const codeEs = doc.createElement("code");
      codeEs.textContent = voce.esempio;
      tdEsempio.appendChild(codeEs);

      tr.appendChild(tdForma);
      tr.appendChild(tdDesc);
      tr.appendChild(tdEsempio);
      tbody.appendChild(tr);
    }
    tabella.appendChild(tbody);
    avvolgi.appendChild(tabella);
    pannelloSintassi.appendChild(avvolgi);

    if (sezione.id === "grafica") {
      const tavolozza = doc.createElement("div");
      tavolozza.className = "sito-tavolozza";

      const titoloTav = doc.createElement("p");
      titoloTav.className = "sito-tavolozza-titolo";
      titoloTav.textContent = `Tavolozza dei ${Object.keys(COLORI_ITALIANI).length} colori italiani pronti all'uso (validi anche in Agenti):`;
      tavolozza.appendChild(titoloTav);

      const chipWrap = doc.createElement("div");
      chipWrap.className = "sito-tavolozza-chip";
      for (const [nome, colore] of Object.entries(COLORI_ITALIANI)) {
        const chip = doc.createElement("span");
        chip.className = "sito-chip-colore";
        const campione = doc.createElement("span");
        campione.className = "sito-campione-colore";
        campione.style.backgroundColor = `rgba(${colore.r}, ${colore.g}, ${colore.b}, ${colore.a / 255})`;
        const testo = doc.createElement("span");
        testo.textContent = `"${nome}"`;
        chip.appendChild(campione);
        chip.appendChild(testo);
        chipWrap.appendChild(chip);
      }
      tavolozza.appendChild(chipWrap);
      pannelloSintassi.appendChild(tavolozza);
    }
  };

  for (const sez of SEZIONI_SINTASSI) {
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "sito-tab";
    btn.setAttribute("role", "tab");
    btn.dataset.tabSintassi = sez.id;
    btn.textContent = sez.etichetta;
    btn.addEventListener("click", () => renderizzaTabSintassi(sez.id));
    bottoniTab.set(sez.id, btn);
    barraTab.appendChild(btn);
  }

  sintCont.appendChild(barraTab);
  sintCont.appendChild(pannelloSintassi);
  sezSintassi.appendChild(sintCont);
  pagina.appendChild(sezSintassi);
  renderizzaTabSintassi("linguaggio");

  // 6. Sezione Galleria Esempi (18 esempi condivisi da @calvino/nucleo)
  const sezEsempi = doc.createElement("section");
  sezEsempi.id = "esempi";
  sezEsempi.className = "sito-sezione sito-sezione-alternata";

  const esCont = doc.createElement("div");
  esCont.className = "sito-contenitore";
  esCont.appendChild(
    creaTestataSezione(
      doc,
      "Galleria di esperimenti",
      `Diciotto programmi pronti da esplorare`,
      "Matematica, informatica, fisica, biologia e una sezione dedicata alle idee scientifiche che attraversano Tutte le cosmicomiche: ogni programma si legge riga per riga e parte nella console con un clic.",
    ),
  );

  const barraFiltri = doc.createElement("div");
  barraFiltri.className = "sito-barra-filtri";

  const gruppoFiltri = doc.createElement("div");
  gruppoFiltri.className = "sito-gruppo-filtri";
  gruppoFiltri.setAttribute("role", "group");
  gruppoFiltri.setAttribute("aria-label", "Filtra esempi per categoria");

  const contatoreEsempi = doc.createElement("span");
  contatoreEsempi.className = "sito-contatore-esempi";

  const grigliaEsempi = doc.createElement("div");
  grigliaEsempi.className = "sito-griglia-esempi";

  const bottoniFiltro = new Map<FiltroGalleria, HTMLButtonElement>();

  const creaSchedaEsempio = (es: EsempioDidattico): HTMLElement => {
    const card = doc.createElement("article");
    card.className =
      es.categoria === "cosmicomiche"
        ? "sito-scheda-esempio sito-scheda-esempio--cosmicomiche"
        : "sito-scheda-esempio";
    card.dataset.esempioCard = es.id;

    const badgeRiga = doc.createElement("div");
    badgeRiga.className = "sito-badge-riga";

    const bCat = doc.createElement("span");
    bCat.className =
      es.categoria === "cosmicomiche"
        ? "sito-badge sito-badge--cosmicomiche"
        : "sito-badge sito-badge--categoria";
    bCat.textContent = etichettaCategoria(es.categoria);

    const bLiv = doc.createElement("span");
    bLiv.className = "sito-badge";
    bLiv.textContent = es.livello;

    const bMod = doc.createElement("span");
    bMod.className = "sito-badge";
    bMod.textContent = es.modalita;

    badgeRiga.appendChild(bCat);
    badgeRiga.appendChild(bLiv);
    badgeRiga.appendChild(bMod);

    const h3 = doc.createElement("h3");
    h3.textContent = es.titolo;

    const desc = doc.createElement("p");
    desc.className = "sito-esempio-descrizione";
    desc.textContent = es.descrizione;

    card.appendChild(badgeRiga);
    card.appendChild(h3);
    card.appendChild(desc);

    if (es.riferimento) {
      const rif = doc.createElement("p");
      rif.className = "sito-esempio-riferimento";
      rif.textContent = `Riferimento: «${es.riferimento.racconto}», in ${es.riferimento.libro}. ${es.riferimento.ideaScientifica}`;
      card.appendChild(rif);
    }

    const dettagli = doc.createElement("details");
    dettagli.className = "sito-dettagli-codice";
    const summary = doc.createElement("summary");
    summary.textContent = "Mostra il codice sorgente";
    dettagli.appendChild(summary);
    dettagli.appendChild(creaPreCodice(doc, es.sorgente));
    card.appendChild(dettagli);

    const azioni = doc.createElement("div");
    azioni.className = "sito-esempio-azioni";

    const cmd = doc.createElement("span");
    cmd.className = "sito-esempio-comando";
    cmd.textContent = `/esempio ${es.id}`;

    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "sito-btn sito-btn-primario sito-btn-piccolo";
    btn.dataset.provaEsempio = es.id;
    btn.textContent = "Prova in console";
    btn.addEventListener("click", () => {
      void provaEsempio(es.id);
    });

    azioni.appendChild(cmd);
    azioni.appendChild(btn);
    card.appendChild(azioni);
    return card;
  };

  const renderizzaGalleria = (filtro: FiltroGalleria): void => {
    for (const [chiave, btn] of bottoniFiltro) {
      const attivo = chiave === filtro;
      btn.classList.toggle("sito-tab--attivo", attivo);
      btn.setAttribute("aria-pressed", attivo ? "true" : "false");
    }

    const lista =
      filtro === "tutti" ? CATALOGO_ESEMPI : elencaEsempi(filtro);

    contatoreEsempi.textContent = `Mostrati ${lista.length} di ${CATALOGO_ESEMPI.length} esempi`;
    grigliaEsempi.textContent = "";
    const frammento = doc.createDocumentFragment();
    for (const es of lista) {
      frammento.appendChild(creaSchedaEsempio(es));
    }
    grigliaEsempi.appendChild(frammento);
  };

  const opzioniFiltro: ReadonlyArray<{ id: FiltroGalleria; testo: string }> = [
    { id: "tutti", testo: `Tutti (${CATALOGO_ESEMPI.length})` },
    ...CATEGORIE_ESEMPI.map((c) => ({
      id: c.id as FiltroGalleria,
      testo: `${c.etichetta} (${elencaEsempi(c.id).length})`,
    })),
  ];

  for (const opz of opzioniFiltro) {
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "sito-tab";
    btn.dataset.filtroGalleria = opz.id;
    btn.textContent = opz.testo;
    btn.addEventListener("click", () => renderizzaGalleria(opz.id));
    bottoniFiltro.set(opz.id, btn);
    gruppoFiltri.appendChild(btn);
  }

  barraFiltri.appendChild(gruppoFiltri);
  barraFiltri.appendChild(contatoreEsempi);
  esCont.appendChild(barraFiltri);
  esCont.appendChild(grigliaEsempi);
  sezEsempi.appendChild(esCont);
  pagina.appendChild(sezEsempi);
  renderizzaGalleria("tutti");

  // 7. Sezione Strumenti (CLI e Visual Studio Code)
  const sezStrumenti = doc.createElement("section");
  sezStrumenti.id = "strumenti";
  sezStrumenti.className = "sito-sezione";

  const strCont = doc.createElement("div");
  strCont.className = "sito-contenitore";
  strCont.appendChild(
    creaTestataSezione(
      doc,
      "Oltre il browser",
      "Riga di comando e Visual Studio Code",
      "Quando il foglio si fa ampio, lo stesso interprete ti accompagna nel terminale di sistema e nell'editor Visual Studio Code, con diagnostica in tempo reale e completamento interamente in italiano.",
    ),
  );

  const grigliaStrumenti = doc.createElement("div");
  grigliaStrumenti.className = "sito-griglia-strumenti";

  const cardCli = doc.createElement("article");
  cardCli.className = "sito-scheda-strumento";
  const h3Cli = doc.createElement("h3");
  h3Cli.textContent = "Console da riga di comando (CLI)";
  const pCli = doc.createElement("p");
  pCli.textContent =
    "Esegui file .calvino direttamente dal terminale oppure apri la console interattiva con gli stessi comandi (/aiuto, /esempi, /esempio, /carica, /esegui) della versione web.";
  const preCli = creaPreCodice(
    doc,
    [
      "# Avvia la console interattiva",
      "node packages/cli/dist/bin.js",
      "",
      "# Esegui un file di esempio in modo deterministico",
      "node packages/cli/dist/bin.js esempi/matematica/fibonacci.calvino",
    ].join("\n"),
  );
  cardCli.appendChild(h3Cli);
  cardCli.appendChild(pCli);
  cardCli.appendChild(preCli);

  const cardVscode = doc.createElement("article");
  cardVscode.className = "sito-scheda-strumento";
  const h3Vscode = doc.createElement("h3");
  h3Vscode.textContent = "Plugin per Visual Studio Code";
  const pVscode = doc.createElement("p");
  pVscode.textContent =
    "Evidenziazione della sintassi, errori in tempo reale dal nucleo unico, completamento automatico per Matematica, Grafica e Agenti, guide al passaggio del mouse, 10 frammenti pronti e accesso diretto ai 18 esempi.";
  const preVscode = creaPreCodice(
    doc,
    [
      "# Compila l'estensione e aprila in Visual Studio Code",
      "npm run build",
      'code --extensionDevelopmentPath="$PWD/packages/vscode" esempi/cosmicomiche/spirale_logaritmica.calvino',
    ].join("\n"),
  );
  cardVscode.appendChild(h3Vscode);
  cardVscode.appendChild(pVscode);
  cardVscode.appendChild(preVscode);

  grigliaStrumenti.appendChild(cardCli);
  grigliaStrumenti.appendChild(cardVscode);
  strCont.appendChild(grigliaStrumenti);
  sezStrumenti.appendChild(strCont);
  pagina.appendChild(sezStrumenti);

  // 8. Piè di pagina con nota sul diritto d'autore (Principio VI)
  const footer = doc.createElement("footer");
  footer.className = "sito-footer";

  const footerCont = doc.createElement("div");
  footerCont.className = "sito-contenitore sito-footer-interno";

  const rigaSuperiore = doc.createElement("div");
  rigaSuperiore.className = "sito-footer-riga";

  const infoProgetto = doc.createElement("span");
  infoProgetto.textContent = `Calvino ${VERSIONE_CALVINO} · Progetto educativo open source con licenza MIT`;

  const linkRepo = doc.createElement("a");
  linkRepo.href = "https://github.com/calvinolang/calvinolang.github.io";
  linkRepo.target = "_blank";
  linkRepo.rel = "noopener noreferrer";
  linkRepo.textContent = "Codice sorgente su GitHub";

  rigaSuperiore.appendChild(infoProgetto);
  rigaSuperiore.appendChild(linkRepo);

  const notaDiritto = doc.createElement("p");
  notaDiritto.className = "sito-footer-diritto";
  notaDiritto.textContent =
    "Nota sul diritto d'autore: Calvino è un progetto didattico indipendente che rende omaggio allo scrittore Italo Calvino e alle idee scientifiche che animano le sue opere. Questo sito e i suoi programmi non contengono brani, citazioni né immagini delle opere protette, e non implicano alcuna approvazione, affiliazione o patrocinio da parte degli eredi o degli editori.";

  footerCont.appendChild(rigaSuperiore);
  footerCont.appendChild(notaDiritto);
  footer.appendChild(footerCont);
  pagina.appendChild(footer);

  contenitore.appendChild(pagina);

  return {
    console: istanzaConsole,
    selezionaFiltroGalleria: renderizzaGalleria,
    selezionaTabSintassi: renderizzaTabSintassi,
    impostaConsoleEspansa,
    provaEsempio,
    provaLezione,
    distruggi(): void {
      impostaConsoleEspansa(false);
      istanzaConsole.distruggi();
      pagina.remove();
    },
  };
}
