"use client";

import { ArrowRight, Check, Minus, Star } from "lucide-react";
import { useState } from "react";

import { Mutualismo } from "@/components/Mutualismo";
import { Preco } from "@/components/Preco";
import { VeiculoResumo } from "@/components/VeiculoResumo";
import { AVISO_SIMULACAO_ESTIMADA } from "@/lib/config";
import { formatBRL } from "@/lib/format";
import { itemDeCarro } from "@/lib/perfil";
import { ITENS_COMPARACAO } from "@/lib/planos";
import type { CoberturaItem, PlanoId } from "@/lib/types";
import { useWizard } from "@/lib/wizard";

function ValorCobertura({ item }: { item: CoberturaItem | undefined }) {
  if (!item || item.valor === false) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-text-muted">
        <Minus size={16} strokeWidth={2} aria-hidden />
        <span className="sr-only">Não incluso</span>
      </span>
    );
  }

  if (item.valor === true) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-primary">
        <Check size={16} strokeWidth={2.5} aria-hidden />
        <span className="sr-only">Incluso</span>
      </span>
    );
  }

  return (
    <span className="block">
      <span className="text-sm font-semibold text-text-primary">{item.valor}</span>
      {item.nota ? <span className="mt-0.5 block text-[11px] text-text-muted">{item.nota}</span> : null}
    </span>
  );
}

export function StepComparar() {
  const { veiculo, recomendado, planoSelecionado, planosOfertados, precosPorPlano, setPlano, irPara } =
    useWizard();
  const [aba, setAba] = useState<PlanoId>(planoSelecionado?.id ?? "ouro");

  if (!veiculo || !planoSelecionado || planosOfertados.length === 0) return null;

  const itens = ITENS_COMPARACAO.filter((item) => veiculo.tipo !== "motos" || !itemDeCarro(item));
  const idRecomendado = recomendado?.plano.id;
  const planoAba = planosOfertados.find((p) => p.id === aba) ?? planosOfertados[0];
  const valorAba = precosPorPlano[planoAba.id];

  function escolher(id: PlanoId) {
    setPlano(id);
    irPara("participacao");
  }

  return (
    <div className="compare-stage animate-fade-in-up space-y-6">
      <header>
        <h1 className="text-[28px] font-bold leading-tight md:text-[36px]">
          Compare os planos
        </h1>
        <p className="mt-2 text-base text-text-secondary">
          A mensalidade é uma estimativa e pode variar com o rateio do grupo.
        </p>
      </header>

      <VeiculoResumo veiculo={veiculo} />

      {/* Mobile: abas + card único (DESIGN.md §19) */}
      <div className="compare-mobile lg:hidden">
        <div
          role="group"
          aria-label="Planos"
          className="plan-tabs"
        >
          {planosOfertados.map((plano) => (
            <button
              key={plano.id}
              type="button"
              aria-pressed={planoAba.id === plano.id}
              aria-controls="detalhe-plano"
              onClick={() => setAba(plano.id)}
              className={`rounded-btn border px-2 py-2.5 text-sm transition-all duration-200 ${
                planoAba.id === plano.id
                  ? "border-primary bg-red-subtle font-semibold text-primary"
                  : "border-border-subtle bg-white font-medium text-text-secondary"
              }`}
            >
              {plano.nome}
              {plano.id === idRecomendado && <><Star size={12} fill="currentColor" aria-hidden/><span className="sr-only"> recomendado</span></>}
            </button>
          ))}
        </div>

        <article id="detalhe-plano" aria-label={planoAba.nome}
          className={`mt-2 rounded-card-xl border bg-white p-4 sm:p-6 ${
            planoAba.id === idRecomendado
              ? "border-2 border-primary shadow-card-primary"
              : "border-border-subtle shadow-card"
          }`}
        >
          {planoAba.id === idRecomendado ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
              <Star size={11} strokeWidth={2.5} aria-hidden />
              Recomendado
            </span>
          ) : null}

          <h2 aria-live="polite" className="text-xl font-bold">{planoAba.nome}</h2>
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
            {planoAba.subtitulo}
          </p>
          {valorAba != null ? (
            <Preco valor={valorAba} tamanho="md" className="mt-3" />
          ) : null}
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">{planoAba.descricao}</p>

          <dl className="mt-5 divide-y divide-border-subtle border-y border-border-subtle">
            {itens.map((rotulo) => {
              const item = planoAba.coberturas.find((c) => c.label === rotulo) ?? (planoAba.id === "essencial" ? {label:rotulo,valor:"A confirmar"} : undefined);
              return (
                <div key={rotulo} className="flex items-center justify-between gap-2 py-3">
                  <dt className="text-sm text-text-secondary">{rotulo}</dt>
                  <dd className="max-w-[46%] shrink-0 text-right">
                    <ValorCobertura item={item} />
                  </dd>
                </div>
              );
            })}
          </dl>
        </article>
        <div className="compare-choice">
          <span aria-live="polite">
            <small>Estimativa mensal</small>
            <b>{valorAba == null ? "Sob consulta" : formatBRL(valorAba)}</b>
          </span>
          <button type="button" className="btn-primary" disabled={valorAba == null}
            onClick={() => escolher(planoAba.id)}>
            Escolher {planoAba.nome} <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </div>

      {/* Desktop: tabela (DESIGN.md §19 e §29) */}
      <div className="hidden lg:block">
        <div className="compare-grid overflow-hidden rounded-card-xl border border-border-subtle">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Comparação de coberturas entre os planos</caption>
            <thead>
              <tr className="bg-bg-secondary">
                <th scope="col" className="w-[26%] p-4 text-sm font-semibold">
                  Cobertura
                </th>
                {planosOfertados.map((plano) => (
                  <th
                    key={plano.id}
                    scope="col"
                    className={`p-4 align-top ${plano.id === idRecomendado ? "bg-red-subtle" : ""}`}
                  >
                    <span className="block text-base font-bold">{plano.nome}</span>
                    {plano.id === idRecomendado ? (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        <Star size={10} strokeWidth={2.5} aria-hidden />
                        Recomendado
                      </span>
                    ) : null}
                    <span className="mt-2 block text-xl font-extrabold tracking-[-0.02em]">
                      {precosPorPlano[plano.id] !== null
                        ? formatBRL(precosPorPlano[plano.id]!)
                        : "—"}
                      <span className="ml-1 text-xs font-medium text-text-secondary">/mês</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {itens.map((rotulo, indice) => (
                <tr key={rotulo} className={indice % 2 === 1 ? "bg-bg-secondary/50" : ""}>
                  <th scope="row" className="p-4 text-sm font-medium text-text-secondary">
                    {rotulo}
                  </th>
                  {planosOfertados.map((plano) => (
                    <td
                      key={plano.id}
                      className={`p-4 ${plano.id === idRecomendado ? "bg-red-subtle/50" : ""}`}
                    >
                      <ValorCobertura item={(plano.coberturas.find((c) => c.label === rotulo) ?? (plano.id === "essencial" ? {label:rotulo,valor:"A confirmar"} : undefined))} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-4" />
                {planosOfertados.map((plano) => (
                  <td key={plano.id} className="p-4 align-top">
                    <button
                      type="button"
                      disabled={precosPorPlano[plano.id] == null}
                      onClick={() => escolher(plano.id)}
                      className={`h-12 w-full rounded-btn px-3 text-sm font-semibold transition-colors ${
                        plano.id === planoSelecionado.id
                          ? "bg-primary text-white hover:bg-primary-hover"
                          : "border border-border-subtle bg-white text-text-primary hover:bg-bg-secondary"
                      }`}
                    >
                      {plano.id === planoSelecionado.id ? "Continuar" : "Selecionar"}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-sm text-text-secondary">{AVISO_SIMULACAO_ESTIMADA}</p>
      <Mutualismo/>
      <button type="button" onClick={() => irPara("plano")} className="btn-ghost w-full">
        Voltar para a recomendação
      </button>
    </div>
  );
}
