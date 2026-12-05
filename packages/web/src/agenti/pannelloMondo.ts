import type { StatoPannelloMondo } from "../tipi.js";

export interface OpzioniPannelloMondo {
  readonly doc: Document;
  readonly suAvvia: () => void;
  readonly suPausa: () => void;
  readonly suPassoSingolo: () => void;
  readonly suSalvaImmagine: () => void;
  readonly suChiudi: () => void;
}

export interface PannelloMondoDom {
  readonly elemento: HTMLElement;
  readonly areaMondo: HTMLElement;
  aggiorna(stato: StatoPannelloMondo): void;
  distruggi(): void;
}

export function creaPannelloMondo(opzioni: OpzioniPannelloMondo): PannelloMondoDom {
  const { doc } = opzioni;

  const elemento = doc.createElement("aside");
  elemento.className = "calvino-pannello-tela calvino-pannello-mondo calvino-pannello-tela--nascosto";
  elemento.setAttribute("aria-label", "Simulazione ad agenti di Calvino");

  const barra = doc.createElement("div");
  barra.className = "calvino-barra-tela";

  const titolo = doc.createElement("span");
  titolo.className = "calvino-titolo-tela calvino-titolo-mondo";
  titolo.textContent = "Mondo";

  const azioni = doc.createElement("div");
  azioni.className = "calvino-azioni-tela";

  const btnAvviaPausa = doc.createElement("button");
  btnAvviaPausa.type = "button";
  btnAvviaPausa.className = "calvino-pulsante-tela calvino-pulsante-tela--nascosto";
  btnAvviaPausa.textContent = "Pausa";

  const btnPassoSingolo = doc.createElement("button");
  btnPassoSingolo.type = "button";
  btnPassoSingolo.className = "calvino-pulsante-tela calvino-pulsante-tela--nascosto";
  btnPassoSingolo.textContent = "Passo singolo";
  btnPassoSingolo.setAttribute("aria-label", "Esegui un solo passo della simulazione");

  const btnSalva = doc.createElement("button");
  btnSalva.type = "button";
  btnSalva.className = "calvino-pulsante-tela";
  btnSalva.textContent = "Salva immagine";
  btnSalva.setAttribute("aria-label", "Salva l'immagine della simulazione in formato PNG");

  const btnChiudi = doc.createElement("button");
  btnChiudi.type = "button";
  btnChiudi.className = "calvino-pulsante-tela";
  btnChiudi.textContent = "Chiudi mondo";
  btnChiudi.setAttribute("aria-label", "Chiudi la simulazione ad agenti");

  azioni.appendChild(btnAvviaPausa);
  azioni.appendChild(btnPassoSingolo);
  azioni.appendChild(btnSalva);
  azioni.appendChild(btnChiudi);
  barra.appendChild(titolo);
  barra.appendChild(azioni);

  const palco = doc.createElement("div");
  palco.className = "calvino-palco-tela";

  const areaMondo = doc.createElement("div");
  areaMondo.className = "calvino-contenitore-p5";
  palco.appendChild(areaMondo);

  elemento.appendChild(barra);
  elemento.appendChild(palco);

  let inPausaCorrente = false;

  const suClickAvviaPausa = (): void => {
    if (inPausaCorrente) {
      opzioni.suAvvia();
    } else {
      opzioni.suPausa();
    }
  };

  const suClickPassoSingolo = (): void => {
    opzioni.suPassoSingolo();
  };

  const suClickSalva = (): void => {
    opzioni.suSalvaImmagine();
  };

  const suClickChiudi = (): void => {
    opzioni.suChiudi();
  };

  btnAvviaPausa.addEventListener("click", suClickAvviaPausa);
  btnPassoSingolo.addEventListener("click", suClickPassoSingolo);
  btnSalva.addEventListener("click", suClickSalva);
  btnChiudi.addEventListener("click", suClickChiudi);

  return {
    elemento,
    areaMondo,

    aggiorna(stato: StatoPannelloMondo): void {
      elemento.classList.toggle("calvino-pannello-tela--nascosto", !stato.visibile);
      titolo.textContent = stato.visibile
        ? `Mondo ${stato.larghezza} × ${stato.altezza} · Passo ${stato.passo} · Agenti: ${stato.numeroAgenti}`
        : "Mondo";

      inPausaCorrente = stato.inPausa;
      btnAvviaPausa.classList.toggle(
        "calvino-pulsante-tela--nascosto",
        !stato.haPassoAutomatico,
      );
      btnAvviaPausa.textContent = stato.inPausa ? "Avvia" : "Pausa";
      btnAvviaPausa.setAttribute(
        "aria-label",
        stato.inPausa ? "Avvia la simulazione ad agenti" : "Metti in pausa la simulazione ad agenti",
      );

      btnPassoSingolo.classList.toggle(
        "calvino-pulsante-tela--nascosto",
        !stato.haPassoAutomatico,
      );
    },

    distruggi(): void {
      btnAvviaPausa.removeEventListener("click", suClickAvviaPausa);
      btnPassoSingolo.removeEventListener("click", suClickPassoSingolo);
      btnSalva.removeEventListener("click", suClickSalva);
      btnChiudi.removeEventListener("click", suClickChiudi);
      elemento.remove();
    },
  };
}
