import { Info } from "lucide-react";

export function Mutualismo() {
  return <aside className="mutual" aria-label="Informações sobre a proteção patrimonial mutualista">
    <h3><Info size={17} aria-hidden/> Proteção veicular não é seguro</h3>
    <p>Na proteção patrimonial mutualista, os participantes dividem as despesas previstas no contrato. Essa divisão se chama rateio. As operações de proteção patrimonial mutualista não correspondem a operações de seguros.</p>
    <p><strong>O valor das contribuições pode oscilar e aumentar substancialmente</strong>, especialmente em grupos com reduzido número de itens ativos.</p>
    <p>O contrato de participação não está sujeito a qualquer tipo de análise prévia, aprovação, incentivo ou recomendação de sua comercialização pela Susep.</p>
  </aside>;
}
