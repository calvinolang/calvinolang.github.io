import type { EventoGrafico } from "@calvino/nucleo";
import type { StatoPannelloTela } from "../tipi.js";

export interface OpzioniPannelloTela {
  readonly doc: Document;
  readonly suPausa: () => void;
  readonly suRiprendi: () => void;
  readonly suSalvaImmagine: () => void;
  readonly suChiudi: () => void;
  readonly suEventoTastiera: (evento: EventoGrafico) => void;
}

export interface PannelloTelaDom {
  readonly elemento: HTMLElement;
  readonly areaTela: HTMLElement;
  aggiorna(stato: StatoPannelloTela): void;
  distruggi(): void;
}

const TASTI_SCORRIMENTO = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  " ",
]);

export function creaPannelloTela(opzioni: OpzioniPannelloTela): PannelloTelaDom {
  const { doc } = opzioni;

  const elemento = doc.createElement("aside");
  elemento.className = "calvino-pannello-tela calvino-pannello-tela--nascosto";
  elemento.setAttribute("aria-label", "Tela grafica di Calvino");

  const barra = doc.createElement("div");
  barra.className = "calvino-barra-tela";

  const titolo = doc.createElement("span");
  titolo.className = "calvino-titolo-tela";
  titolo.textContent = "Tela";

  const azioni = doc.createElement("div");
  azioni.className = "calvino-azioni-tela";

  const btnPausaRiprendi = doc.createElement("button");
  btnPausaRiprendi.type = "button";
  btnPausaRiprendi.className = "calvino-pulsante-tela calvino-pulsante-tela--nascosto";
  btnPausaRiprendi.textContent = "Pausa";

  const btnSalva = doc.createElement("button");
  btnSalva.type = "button";
  btnSalva.className = "calvino-pulsante-tela";
  btnSalva.textContent = "Salva immagine";
  btnSalva.setAttribute("aria-label", "Salva l'immagine della tela in formato PNG");

  const btnChiudi = doc.createElement("button");
  btnChiudi.type = "button";
  btnChiudi.className = "calvino-pulsante-tela";
  btnChiudi.textContent = "Chiudi tela";
  btnChiudi.setAttribute("aria-label", "Chiudi la tela grafica");

  azioni.appendChild(btnPausaRiprendi);
  azioni.appendChild(btnSalva);
  azioni.appendChild(btnChiudi);
  barra.appendChild(titolo);
  barra.appendChild(azioni);

  const palco = doc.createElement("div");
  palco.className = "calvino-palco-tela";
  palco.tabIndex = 0;
  palco.setAttribute(
    "aria-label",
    "Area di disegno interattiva: clicca sulla tela per usare la tastiera con il programma grafico",
  );

  const areaTela = doc.createElement("div");
  areaTela.className = "calvino-contenitore-p5";
  palco.appendChild(areaTela);

  const nota = doc.createElement("div");
  nota.className = "calvino-nota-tela";
  nota.textContent = "Clicca sulla tela per inviare i tasti al disegno grafico.";

  elemento.appendChild(barra);
  elemento.appendChild(palco);
  elemento.appendChild(nota);

  let inPausaCorrente = false;

  const suClickPausaRiprendi = (): void => {
    if (inPausaCorrente) {
      opzioni.suRiprendi();
    } else {
      opzioni.suPausa();
    }
  };

  const suClickSalva = (): void => {
    opzioni.suSalvaImmagine();
  };

  const suClickChiudi = (): void => {
    opzioni.suChiudi();
  };

  const suClickPalco = (): void => {
    palco.focus();
  };

  const suKeyDownPalco = (evento: KeyboardEvent): void => {
    if (TASTI_SCORRIMENTO.has(evento.key)) {
      evento.preventDefault();
    }
    opzioni.suEventoTastiera({ tipo: "tastoPremuto", tasto: evento.key });
  };

  const suKeyUpPalco = (evento: KeyboardEvent): void => {
    opzioni.suEventoTastiera({ tipo: "tastoRilasciato", tasto: evento.key });
  };

  btnPausaRiprendi.addEventListener("click", suClickPausaRiprendi);
  btnSalva.addEventListener("click", suClickSalva);
  btnChiudi.addEventListener("click", suClickChiudi);
  palco.addEventListener("click", suClickPalco);
  palco.addEventListener("keydown", suKeyDownPalco);
  palco.addEventListener("keyup", suKeyUpPalco);

  return {
    elemento,
    areaTela,

    aggiorna(stato: StatoPannelloTela): void {
      elemento.classList.toggle("calvino-pannello-tela--nascosto", !stato.visibile);
      titolo.textContent = stato.visibile
        ? `Tela ${stato.larghezza} × ${stato.altezza}`
        : "Tela";

      inPausaCorrente = stato.inPausa;
      btnPausaRiprendi.classList.toggle(
        "calvino-pulsante-tela--nascosto",
        !stato.haAnimazione,
      );
      btnPausaRiprendi.textContent = stato.inPausa ? "Riprendi" : "Pausa";
      btnPausaRiprendi.setAttribute(
        "aria-label",
        stato.inPausa ? "Riprendi l'animazione grafica" : "Metti in pausa l'animazione grafica",
      );
    },

    distruggi(): void {
      btnPausaRiprendi.removeEventListener("click", suClickPausaRiprendi);
      btnSalva.removeEventListener("click", suClickSalva);
      btnChiudi.removeEventListener("click", suClickChiudi);
      palco.removeEventListener("click", suClickPalco);
      palco.removeEventListener("keydown", suKeyDownPalco);
      palco.removeEventListener("keyup", suKeyUpPalco);
      elemento.remove();
    },
  };
}
