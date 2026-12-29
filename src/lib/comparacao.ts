import { formatBRL } from "./format";
import { itemDeCarro } from "./perfil";
import type { Plano, TipoVeiculo } from "./types";

export function diferencaMensal(valor: number | null, referencia: number | null) {
  if (valor == null || referencia == null) return "Sob consulta";
  const centavos = Math.round(valor * 100) - Math.round(referencia * 100);
  if (!centavos) return "Mesmo valor";
  return formatBRL(Math.abs(centavos) / 100) + (centavos > 0 ? " a mais" : " a menos");
}

const rotulos: Record<string, string> = {
  "Danos materiais a terceiros": "Terceiros",
  "Assistência 24h (guincho)": "Guincho",
  "Colisão e capotamento": "Colisão",
  "Incêndio, explosão e fenômenos da natureza": "Incêndio",
  "Vidros e para-brisas": "Vidros",
  "Faróis, lanternas e retrovisores": "Faróis e retrovisores",
};

// Compara o catálogo, sem presumir que um preço maior equivale a mais benefícios.
export function mudancasDeCobertura(opcao: Plano, referencia: Plano, tipo: TipoVeiculo) {
  if ([opcao.id,referencia.id].includes("essencial")) return ["Coberturas e limites a confirmar com o consultor"];
  return opcao.coberturas.flatMap(item => {
    if (tipo === "motos" && itemDeCarro(item.label)) return [];
    const original = referencia.coberturas.find(c=>c.label===item.label);
    if (!original || (original.valor === item.valor && original.nota === item.nota)) return [];
    const titulo = rotulos[item.label] ?? item.label;
    if (item.valor === false) return ["Sem " + titulo.toLowerCase()];
    if (item.valor === true) return [titulo];
    return [titulo + " " + item.valor + (item.nota ? " (" + item.nota + ")" : "")];
  });
}
