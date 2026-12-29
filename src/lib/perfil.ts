import type { PerfilRespostas, TipoVeiculo } from "./types";

export const OPCIONAIS: Pick<PerfilRespostas, "viagens" | "carroReserva" | "terceiros" | "vidros"> = {
  viagens: "quase-nunca",
  carroReserva: "nao-preciso",
  terceiros: "nao-prioridade",
  vidros: "nao",
};

// Neutraliza também respostas vindas de sessões antigas ou de outro veículo.
export function adequarPerfil(tipo: TipoVeiculo, perfil: PerfilRespostas): PerfilRespostas;
export function adequarPerfil(tipo: TipoVeiculo, perfil: Partial<PerfilRespostas>): Partial<PerfilRespostas>;
export function adequarPerfil(tipo: TipoVeiculo, perfil: Partial<PerfilRespostas>): Partial<PerfilRespostas> {
  return tipo === "motos" ? {
    ...perfil, finalidade: "particular", carroReserva: "nao-preciso", vidros: "nao",
  } : perfil;
}

export function perguntasDoVeiculo(tipo: TipoVeiculo): (keyof PerfilRespostas)[] {
  if (tipo === "motos") return ["prioridade", "viagens", "terceiros"];
  return ["finalidade", "prioridade", "viagens", "carroReserva", "terceiros", "vidros"];
}

export function itemDeCarro(label: string) {
  return ["Carro reserva", "Vidros e para-brisas", "Faróis, lanternas e retrovisores"].includes(label);
}
