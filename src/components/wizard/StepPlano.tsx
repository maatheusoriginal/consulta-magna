"use client";

import { ArrowRight, CheckCircle2, Circle, SlidersHorizontal, Star } from "lucide-react";
import { useEffect } from "react";

import { Aviso } from "@/components/Aviso";
import { Mutualismo } from "@/components/Mutualismo";
import { diferencaMensal, mudancasDeCobertura } from "@/lib/comparacao";
import { VeiculoResumo } from "@/components/VeiculoResumo";
import { AVISO_SIMULACAO_ESTIMADA } from "@/lib/config";
import type { PlanoId } from "@/lib/types";
import { formatBRL, formatPercentual } from "@/lib/format";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { useWizard } from "@/lib/wizard";

export function StepPlano() {
  const { veiculo, recomendado, planoSelecionado, planosOfertados, preco, precosPorPlano, setPlano, irPara } =
    useWizard();

  const cotacaoDisponivel = Boolean(veiculo && recomendado && planoSelecionado && preco && preco.status !== "UNAVAILABLE");
  useEffect(() => { if (cotacaoDisponivel) trackMetaEvent("QuoteCompleted"); }, [cotacaoDisponivel]);

  if (!veiculo) return null;

  // Categoria sem regra de precificação (caminhões). Esta verificação vem ANTES
  // de exigir recomendação e plano, que nunca existem aqui — sem isso a tela
  // ficaria em branco.
  if (!preco || preco.status === "UNAVAILABLE") {
    return (
      <div className="animate-fade-in-up space-y-6">
        <header>
          <h1 className="text-[28px] font-bold leading-tight md:text-[36px]">
            Este veículo precisa de uma análise individual
          </h1>
          <p className="mt-2 text-base text-text-secondary">
            {preco?.motivo ??
              "Ainda não há regra de precificação automática para esta categoria de veículo."}
          </p>
        </header>

        <VeiculoResumo veiculo={veiculo} />

        <Aviso titulo="Como funciona a partir daqui">
          Um consultor Magna avalia o veículo e monta a cotação manualmente. Para isso
          precisamos da placa e dos seus dados de contato na próxima tela.
        </Aviso>

        <button type="button" onClick={() => irPara("resumo")} className="btn-primary">
          Solicitar cotação com um consultor
          <ArrowRight size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>
    );
  }

  if (!recomendado || !planoSelecionado) return null;

  const participacaoPadrao = preco.participacoes.find((p) => p.id === "padrao");
  const base = recomendado.plano;
  const valorBase = precosPorPlano[base.id];
  const outros = planosOfertados.filter(p=>p.id!==base.id);
  const comparaveis = [base, ...outros.filter(p=>(precosPorPlano[p.id] ?? 0) > (valorBase ?? 0)), ...outros.filter(p=>(precosPorPlano[p.id] ?? 0) <= (valorBase ?? 0)).reverse()];

  function escolher(id: PlanoId) {
    setPlano(id);
    irPara("participacao");
  }

  return <div className="plan-stage animate-fade-in-up">
    <header>
      <h1>Qual plano combina com você?</h1>
      <p>{veiculo.marca} {veiculo.modelo} · {veiculo.anoModelo}</p>
    </header>
    <div className="picked-plan">
      <span className="recommend"><Star size={14} fill="currentColor" aria-hidden/> Recomendado pra você</span>
      <div className="picked-main"><strong>{base.nome}</strong><span>{valorBase != null ? formatBRL(valorBase) : "Sob consulta"}<small> /mês</small></span></div>
      <small className="rate-note">Estimativa sujeita ao rateio do grupo.</small>
      <p>{recomendado.justificativas[0]} {recomendado.limitadoPelaCategoria && base.nome + " é a opção mais completa disponível para este veículo."}</p>
      <div className="key-benefits">
        {base.destaques.filter(s=> !s.startsWith("Todas as coberturas")).map(item=>
          <span key={item}><CheckCircle2 aria-hidden size={14}/>{item}</span>)}
      </div>
    </div>
    <section className="compare-now">
      <h2>Compare as mensalidades</h2>
      <p>Estimativas com participação padrão{participacaoPadrao?.percentual != null ? " (" + formatPercentual(participacaoPadrao.percentual) + " da FIPE)" : ""}. Diferenças em relação ao {base.nome}. Toque no plano para escolher a coparticipação.</p>
      <div className="offer-list" role="group" aria-label="Escolha o plano">
        {comparaveis.map(plano=>{
          const selecionado = plano.id === planoSelecionado.id;
          const ref = plano.id === base.id;
          const valor = precosPorPlano[plano.id];
          return <button type="button" key={plano.id} aria-pressed={selecionado} disabled={valor==null} onClick={()=>escolher(plano.id)}>
            {selecionado ? <CheckCircle2 aria-hidden size={20}/> : <Circle aria-hidden size={20}/>}
            <span className="offer-label">
              <span className="offer-line">
                <strong>{plano.nome}</strong>
                <b>{valor!=null ? formatBRL(valor) : "Sob consulta"}{valor!=null && <small> /mês</small>}</b>
              </span>
              <span className="offer-diff">{ref ? "Recomendado" : diferencaMensal(valor,valorBase)}</span>
              {!ref && <span className="changes">{mudancasDeCobertura(plano,base,veiculo.tipo).join(" · ")}</span>}
            </span>
          </button>;
        })}
      </div>
      {outros.length>0 && <button className="btn-ghost w-full mt-2" type="button" onClick={()=>irPara("comparar")}>
        <SlidersHorizontal size={16}/> Ver todas as coberturas e carências
      </button>}
    </section>
    {preco.rastreador && <p>Rastreador incluso na estimativa. Instalação de {formatBRL(preco.rastreador.instalacao)} a confirmar.</p>}
    <p>{AVISO_SIMULACAO_ESTIMADA} Na próxima etapa, confira a coparticipação.</p>
    <Mutualismo/>
    <div className="offer-bar">
      <div>
        <span aria-live="polite"><small>{planoSelecionado.nome} · Estimativa</small><b>{formatBRL(preco.mensalidadeBase)}<small> /mês</small></b></span>
        <button className="btn-primary" type="button" onClick={()=>escolher(planoSelecionado.id)}>
          Continuar <ArrowRight size={18} aria-hidden/>
        </button>
      </div>
    </div>
  </div>;
}
