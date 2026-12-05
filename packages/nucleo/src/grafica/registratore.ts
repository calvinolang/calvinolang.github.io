import {
  FPS_PREDEFINITO,
  type ComandoGrafico,
  type DriverGraficoRegistratore,
} from "./tipiGrafica.js";

export function creaDriverGraficoRegistratore(): DriverGraficoRegistratore {
  const comandi: ComandoGrafico[] = [];
  let telaCreata = false;
  let animazioneAttiva = false;
  let fotogrammiAlSecondo = FPS_PREDEFINITO;

  return {
    get comandi(): readonly ComandoGrafico[] {
      return comandi;
    },

    haCreatoTela(): boolean {
      return telaCreata;
    },

    get animazioneAttiva(): boolean {
      return animazioneAttiva;
    },

    get fotogrammiAlSecondo(): number {
      return fotogrammiAlSecondo;
    },

    eseguiComando(comando: ComandoGrafico): void {
      if (comando.tipo === "creaTela") {
        telaCreata = true;
      }
      comandi.push(comando);
    },

    impostaAnimazione(attiva: boolean, fps: number): void {
      animazioneAttiva = attiva;
      fotogrammiAlSecondo = fps;
    },

    impostaFotogrammiAlSecondo(fps: number): void {
      fotogrammiAlSecondo = fps;
    },

    fermaCiclo(): void {
      animazioneAttiva = false;
    },

    riprendiCiclo(): void {
      animazioneAttiva = true;
    },

    ridisegna(): void {
      // Nessuna operazione asincrona in modalità headless
    },

    azzera(): void {
      comandi.length = 0;
      telaCreata = false;
      animazioneAttiva = false;
      fotogrammiAlSecondo = FPS_PREDEFINITO;
    },

    pulisciRegistrazione(): void {
      comandi.length = 0;
    },
  };
}
