import type { PlanoId } from "../types";
import type { VeiculoParaPreco } from "./types";

type Valores = Record<PlanoId, number>;
const ids: PlanoId[] = ["essencial", "bronze", "prata", "ouro", "premium"];
const valores = (a: number[]): Valores => Object.fromEntries(ids.map((id,i)=>[id,a[i]])) as Valores;
const ref = (codigo: string, ano: number, fipe: number, diesel: boolean, p: number[], rastreador = false, comercial?: number[]) => ({
  codigo, ano, fipe, diesel, planos: valores(p), rastreador, comercial: comercial ? valores(comercial) : undefined,
});
// Dados das capturas fornecidas pelo consultor. Não constituem tabela oficial.
export const CRM_REFERENCIAS = [
  ref("023160-6",2019,126360,true,[347.44,363.59,388.39,419.79,433.29]),
  ref("001530-0",2023,92571,false,[230.43,246.57,271.37,302.77,316.27]),
  ref("002141-5",2023,242664,true,[616.70,632.85,657.65,689.05,702.55],true),
  ref("004413-0",2022,128502,true,[352.22,368.37,393.16,424.57,438.07]),
  ref("017048-8",2019,82011,false,[210.55,226.70,251.50,282.90,296.40]),
  ref("002111-3",2023,121449,false,[244.66,260.81,285.61,317.01,330.51]),
  ref("002111-3",2019,100011,false,[216.42,232.57,257.36,288.76,302.26]),
  ref("017072-0",2023,107704,false,[229.01,245.16,269.95,301.36,314.86],false,[267.19,286.02,314.95,351.58,367.33]),
];

export function estimativaContextual(v: VeiculoParaPreco) {
  const fipe = v.valor;
  const exata = CRM_REFERENCIAS.find(r=>r.codigo===v.codigoFipe && r.ano===v.anoModelo);
  if (exata && Math.abs(fipe/exata.fipe-1)<=0.08) {
    const delta = (fipe-exata.fipe)*(exata.diesel ? 0.002232 : 0.001395);
    return { planos: valores(ids.map(id=>exata.planos[id]+delta)), diesel:exata.diesel,
      rastreador:exata.rastreador, comercial: fipe===exata.fipe ? exata.comercial : undefined };
  }
  const diesel = /diesel/i.test(v.combustivel+" "+v.modelo) || /\b(?:tdi|bi-tb die)\b/i.test(v.modelo);
  if (diesel) {
    // Only estimate comparable midsize diesel pickups within the observed range.
    if (!/frontier|s10|hilux|ranger|amarok|l200/i.test(v.modelo) || fipe<115000 || fipe>140000) return null;
    const base = 347.44 + (fipe-126360)*0.002232;
    return { planos: valores([base,base+16.15,base+40.95,base+72.35,base+85.85]), diesel:true, rastreador:false, comercial: undefined };
  }
  if (!/flex|gasolina|álcool|alcool|etanol/i.test(v.combustivel) || fipe<25000 || fipe>130000) return null;
  // Broad approximation for flex/gasoline, with uncertainty outside known models.
  const base = 52.25 + fipe*0.001395;
  const pontos = [
    {fipe:51630,base:52.25+51630*0.001395},
    {fipe:82011,base:210.55},
    {fipe:100011,base:216.42},
    {fipe:107704,base:229.01},
    {fipe:121449,base:244.66},
  ];
  let b=base;
  if(fipe>51630) {
    const i=pontos.findIndex(p=>p.fipe>=fipe);
    const a=i<0?pontos[pontos.length-2]:pontos[Math.max(0,i-1)];
    const z=i<0?pontos[pontos.length-1]:pontos[i];
    b=a.base+(fipe-a.fipe)*(z.base-a.base)/(z.fipe-a.fipe);
  }
  return {planos:valores([b,b+16.15,b+40.95,b+72.35,b+85.85]),diesel:false,rastreador:false,comercial:undefined};
}
