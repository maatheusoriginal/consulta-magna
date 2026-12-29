import { ETAPAS } from "@/lib/wizard";
import { Check } from "lucide-react";

export function ProgressBar({ etapaAtual }: { etapaAtual: number }) {
  return <ol className="stages" aria-label={`Etapa ${etapaAtual+1} de ${ETAPAS.length}`}>
    {ETAPAS.map((nome,i)=><li key={nome} aria-current={i===etapaAtual?"step":undefined} className={i<etapaAtual?"passed":""}>
      <span>{i<etapaAtual ? <Check size={13} strokeWidth={3}/> : i+1}</span>{nome}
    </li>)}
  </ol>;
}
