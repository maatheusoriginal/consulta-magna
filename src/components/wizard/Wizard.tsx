"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { MetaPixel } from "@/components/MetaPixel";
import { ProgressBar } from "@/components/ProgressBar";
import { WizardHeader } from "@/components/WizardHeader";
import { isPlacaValida, normalizePlaca } from "@/lib/format";
import { consumirEntradaInicial } from "@/lib/placa-inicial";
import { syncMetaPage } from "@/lib/meta-pixel";
import { TELAS, useWizard } from "@/lib/wizard";
import { StepComparar } from "./StepComparar";
import { StepParticipacao } from "./StepParticipacao";
import { StepPerfil } from "./StepPerfil";
import { StepPlano } from "./StepPlano";
import { StepResumo } from "./StepResumo";
import { StepVeiculo } from "./StepVeiculo";
import { StepWhatsApp } from "./StepWhatsApp";

export function Wizard() {
  const parametros = useSearchParams();
  const { tela, veiculo, perfilCompleto, semPrecificacao, snapshot, hidratado, irPara, reiniciar, setPlaca } =
    useWizard();

  const [entrada, setEntrada] = useState<"manual" | "placa" | null>(null);
  const preparada = useRef(false);
  const [consultaInicial, setConsultaInicial] = useState("");
  useEffect(() => {
    if (!hidratado || preparada.current) return;
    preparada.current = true;
    const url = new URL(window.location.href);
    const legado = normalizePlaca(url.searchParams.get("placa") ?? "");
    const { placa: pendente, novaEntrada } = consumirEntradaInicial();
    const placa = isPlacaValida(legado) ? legado : pendente;
    const modo = parametros.get("modo") === "manual" ? "manual" : "placa";
    if (url.searchParams.has("placa")) {
      url.searchParams.delete("placa");
      window.history.replaceState(window.history.state, "", url.href);
    }
    if (placa) {
      reiniciar();
      setPlaca(placa);
      if (pendente && !legado && modo === "placa") setConsultaInicial(pendente);
    } else if (modo === "manual" && novaEntrada) {
      // Uma busca iniciada na página inicial limpa a anterior. Recarregar preserva a etapa.
      reiniciar();
    }
    setEntrada(modo);
    syncMetaPage();
  }, [hidratado, parametros, reiniciar, setPlaca]);

  // Impede telas órfãs quando o usuário chega por link direto ou recarrega a página.
  useEffect(() => {
    if (!hidratado || !entrada) return;
    if (tela !== "veiculo" && !veiculo) irPara("veiculo");
    else if (semPrecificacao && ["perfil", "comparar", "participacao"].includes(tela)) {
      // Veículo sem precificação automática não passa pelo questionário nem
      // pela comparação: vai do veículo direto para a análise individual.
      irPara("plano");
    } else if (
      !semPrecificacao &&
      ["plano", "comparar", "participacao", "resumo", "whatsapp"].includes(tela) &&
      !perfilCompleto
    ) {
      irPara("perfil");
    } else if (tela === "whatsapp" && !snapshot) {
      // A tela final só existe depois que o lead foi capturado e persistido.
      irPara("resumo");
    }
  }, [hidratado, tela, veiculo, perfilCompleto, semPrecificacao, snapshot, irPara, entrada]);

  useEffect(() => {
    if (tela !== "veiculo") setConsultaInicial("");
  }, [tela]);

  const etapaAtual = TELAS.find((t) => t.id === tela)?.etapa ?? 0;
  const largura = tela === "comparar" ? "max-w-compare" : "max-w-wizard";

  if (!hidratado || !entrada) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <span className="sr-only">Carregando…</span>
        <span
          aria-hidden
          className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-primary"
        />
      </div>
    );
  }

  return (
    <div className="wizard flex min-h-dvh flex-col" data-step={tela}>
      <WizardHeader largura={largura} />

      {tela !== "whatsapp" ? (
        <div className="border-b border-border-subtle bg-white">
          <div className={`mx-auto ${largura} px-5 py-4`}>
            <ProgressBar etapaAtual={etapaAtual} />
          </div>
        </div>
      ) : null}

      <main className={`mx-auto w-full flex-1 ${largura} px-5 py-8 md:py-10`}>
        {tela === "veiculo" ? (
          <StepVeiculo modoInicial={entrada} placaInicial={consultaInicial} tipoInicial={parametros.get("veiculo")==="moto" ? "motos" : "carros"} />
        ) : null}
        {tela === "perfil" ? <StepPerfil /> : null}
        {tela === "plano" ? <StepPlano /> : null}
        {tela === "comparar" ? <StepComparar /> : null}
        {tela === "participacao" ? <StepParticipacao /> : null}
        {tela === "resumo" ? <StepResumo /> : null}
        {tela === "whatsapp" ? <StepWhatsApp /> : null}
      </main>
      <MetaPixel/>
    </div>
  );
}
