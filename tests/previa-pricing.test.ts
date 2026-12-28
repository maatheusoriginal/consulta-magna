import { describe,expect,it } from "vitest";
import { CRM_REFERENCIAS } from "../src/lib/pricing/referencias-crm";
import { EstimatedPricingProvider } from "../src/lib/pricing/estimated-pricing-provider";
import { inferirCambio } from "../src/lib/localizacao";
import type { PlanoId } from "../src/lib/types";
const provider=new EstimatedPricingProvider();
const vehicle=(r:typeof CRM_REFERENCIAS[number])=>({codigoFipe:r.codigo,anoModelo:r.ano,valor:r.fipe,modelo:"Modelo de referência",marca:"Marca",combustivel:r.diesel?"Diesel":"Flex"});
describe("prévia calibrada com as cotações de referência",()=>{
  for(const r of CRM_REFERENCIAS) {
    it(`reproduz os cinco valores de ${r.codigo}/${r.ano}`,()=>{
      for(const [planoId,valor] of Object.entries(r.planos)){
        const p=provider.precificar({categoria:"CAR",veiculo:vehicle(r),valorFipe:r.fipe,planoId:planoId as PlanoId,usoComercial:false});
        expect(p.status).toBe("ESTIMATED"); if(p.status==="UNAVAILABLE") throw Error(p.motivo);
        expect(p.mensalidadeBase).toBe(valor);
        expect(p.participacoes[0].percentual).toBe(r.diesel?.15:.12);
      }
    });
  }
  it("reproduz comercial do Compass, com coparticipação fixa",()=>{
    const r=CRM_REFERENCIAS[7]; 
    for(const [planoId,valor] of Object.entries(r.comercial!)){
      const p=provider.precificar({categoria:"CAR",veiculo:vehicle(r),valorFipe:r.fipe,planoId:planoId as PlanoId,usoComercial:true});
      if(p.status==="UNAVAILABLE") throw Error(p.motivo);
      expect(p.mensalidadeBase).toBe(valor);
      expect(p.participacoes).toHaveLength(1);expect(p.participacoes[0].valor).toBe(12924.48);
    }
  });
  it("não multiplica o rastreador obrigatório da Hilux",()=>{
    const r=CRM_REFERENCIAS[2];const p=provider.precificar({categoria:"CAR",veiculo:vehicle(r),valorFipe:r.fipe,planoId:"premium",usoComercial:false});
    if(p.status==="UNAVAILABLE") throw Error(p.motivo);
    expect(p.rastreador).toEqual({mensalidade:34.9,instalacao:150,obrigatorio:true});
    expect(p.participacoes.find(x=>x.id==="reduzida")?.mensalidade).toBeCloseTo(739.64,2);
  });
  it("não extrapola para veículo de alto valor não calibrado",()=>{
    const v={codigoFipe:"000000-0",anoModelo:2025,valor:250000,modelo:"Outro",marca:"Outra",combustivel:"Flex"};
    expect(provider.getAvailablePlanIds("CAR",v)).toEqual([]);
    expect(provider.precificar({categoria:"CAR",veiculo:v,valorFipe:v.valor,planoId:"ouro",usoComercial:false}).status).toBe("UNAVAILABLE");
  });
  it("infere câmbio apenas quando identificado",()=>{
    expect(inferirCambio("Compass 2.0 Flex Aut.")).toBe("automatico");
    expect(inferirCambio("S10 Diesel Mec.")).toBe("manual");
    expect(inferirCambio("Strada Flex")).toBeNull();
  });
});
