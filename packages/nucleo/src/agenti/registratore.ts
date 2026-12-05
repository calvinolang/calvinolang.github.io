import {
  PPS_PREDEFINITO,
  type DriverAgentiRegistratore,
  type IstantaneaMondoAgenti,
} from "./tipiAgenti.js";

export function creaDriverAgentiRegistratore(): DriverAgentiRegistratore {
  let mondoCreato = false;
  let ultimaIstantanea: IstantaneaMondoAgenti | null = null;
  let conteggioAggiornamenti = 0;
  let simulazioneAttiva = false;
  let passiAlSecondo = PPS_PREDEFINITO;

  return {
    haCreatoMondo(): boolean {
      return mondoCreato;
    },

    get ultimaIstantanea(): IstantaneaMondoAgenti | null {
      return ultimaIstantanea;
    },

    get conteggioAggiornamenti(): number {
      return conteggioAggiornamenti;
    },

    get simulazioneAttiva(): boolean {
      return simulazioneAttiva;
    },

    get passiAlSecondo(): number {
      return passiAlSecondo;
    },

    aggiornaMondo(istantanea: IstantaneaMondoAgenti): void {
      if (istantanea.mondoCreato) {
        mondoCreato = true;
      }
      ultimaIstantanea = istantanea;
      conteggioAggiornamenti += 1;
      simulazioneAttiva = istantanea.simulazioneAttiva;
      passiAlSecondo = istantanea.passiAlSecondo;
    },

    impostaCiclo(attiva: boolean, pps: number): void {
      simulazioneAttiva = attiva;
      passiAlSecondo = pps;
    },

    impostaPassiAlSecondo(pps: number): void {
      passiAlSecondo = pps;
    },

    ferma(): void {
      simulazioneAttiva = false;
    },

    riprendi(): void {
      simulazioneAttiva = true;
    },

    azzera(): void {
      mondoCreato = false;
      ultimaIstantanea = null;
      conteggioAggiornamenti = 0;
      simulazioneAttiva = false;
      passiAlSecondo = PPS_PREDEFINITO;
    },
  };
}
