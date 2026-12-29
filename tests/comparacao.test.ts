import { describe, expect, it } from "vitest";
import { diferencaMensal, mudancasDeCobertura } from "@/lib/comparacao";
import { getPlano } from "@/lib/planos";
import { itemDeCarro } from "@/lib/perfil";

describe("comparação imediata",()=>{
  it("usa a recomendação como referência e compara os centavos exibidos",()=>{
    expect(diferencaMensal(207.04, 182.24)).toBe("R$ 24,80 a mais");
    expect(diferencaMensal(182.24, 207.04)).toBe("R$ 24,80 a menos");
    expect(diferencaMensal(80,80)).toBe("Mesmo valor");
    expect(diferencaMensal(null,80)).toBe("Sob consulta");
  });
  it("mostra ganhos, perdas e condições",()=>{
    const prata=getPlano("prata"), ouro=getPlano("ouro");
    expect(mudancasDeCobertura(ouro,prata,"carros")).toContain("Carro reserva 15 dias (carência 7 dias)");
    expect(mudancasDeCobertura(prata,ouro,"carros")).toContain("Sem carro reserva");
    expect(mudancasDeCobertura(ouro,prata,"carros")).toContain("Guincho 500 km");
    expect(mudancasDeCobertura(getPlano("essencial"),ouro,"carros").join()).toContain("confirmar");
  });
  it("omite itens exclusivos de carro inclusive se o catálogo mudar",()=>{
    expect(mudancasDeCobertura(getPlano("premium"),getPlano("prata"),"motos").join()).not.toMatch(/reserva|faróis|vidros|retrovisores/i);
    expect(getPlano("bronze").coberturas.filter(c=>itemDeCarro(c.label))).toHaveLength(3);
  });
});
