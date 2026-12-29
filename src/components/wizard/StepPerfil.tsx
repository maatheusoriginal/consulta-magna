"use client";

import { ArrowRight, CarFront, CarTaxiFront, Car, Check, ChevronRight, CircleParking, Eye, KeyRound, MapPin, Milestone, Route, Shield, ShieldCheck, ShieldPlus, Truck, Users, Zap, type LucideIcon } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { OPCIONAIS, perguntasDoVeiculo } from "@/lib/perfil";
import type { PerfilRespostas } from "@/lib/types";
import { useWizard } from "@/lib/wizard";

type Questao = {
  [K in keyof PerfilRespostas]: {
    titulo: string;
    opcoes: [PerfilRespostas[K], string, LucideIcon][];
  };
};

const perguntas: Questao = {
  finalidade: {
    titulo: "Como você usa seu veículo?",
    opcoes: [
      ["particular", "Uso particular", CarFront],
      ["aplicativo", "Aplicativo ou táxi", CarTaxiFront],
    ],
  },
  prioridade: {
    titulo: "O que é mais importante pra você?",
    opcoes: [
      ["guincho","Guincho e assistência 24h",Truck],
      ["roubo","Roubo e furto",KeyRound],
      ["colisao","Colisão e acidentes",Zap],
      ["terceiros","Proteção para terceiros",Users],
      ["completa","Uma proteção mais completa",ShieldPlus],
    ],
  },
  viagens: {
    titulo: "Costuma viajar ou rodar longas distâncias?",
    opcoes: [
      ["quase-nunca","Quase nunca",MapPin],
      ["as-vezes","De vez em quando",Milestone],
      ["frequencia","Viajo com frequência",Route],
    ],
  },
  carroReserva: {
    titulo: "Se o seu carro parar, você precisa de carro reserva?",
    opcoes: [
      ["nao-preciso","Não preciso",CircleParking],
      ["interessante","Seria interessante",Car],
      ["muito-importante","É indispensável",KeyRound],
    ],
  },
  terceiros: {
    titulo: "Que proteção você busca para danos a terceiros?",
    opcoes: [
      ["nao-prioridade","Não é prioridade",Shield],
      ["intermediaria","Proteção intermediária",ShieldCheck],
      ["alta","A maior proteção disponível",ShieldPlus],
    ],
  },
  vidros: {
    titulo: "Quer proteger vidros, faróis e retrovisores?",
    opcoes: [
      ["nao","Não preciso",CarFront],
      ["um-pouco","Talvez, depende do preço",Eye],
      ["sim","Sim, é importante pra mim",ShieldCheck],
    ],
  },
};

export function StepPerfil() {
  const { veiculo, perfil, pergunta, responder } = useWizard();
  const ordem = perguntasDoVeiculo(veiculo?.tipo ?? "carros");
  const indice = Math.max(0, Math.min(pergunta, ordem.length - 1));
  const campo = ordem[indice];
  const opcional = campo !== "prioridade" && campo !== "finalidade";
  const ultima = indice === ordem.length - 1;
  const titulo = useRef<HTMLHeadingElement>(null);
  const ultimoToque = useRef(0);

  useLayoutEffect(() => {
    window.scrollTo({top: 0, behavior: "instant"});
    titulo.current?.focus({preventScroll: true});
  }, [campo]);

  function selecionar(valor?: string) {
    const agora = Date.now();
    if (agora - ultimoToque.current < 260) return;
    ultimoToque.current = agora;
    const resposta = valor ? { [campo]: valor } : {};
    const fim = ultima || !valor;
    responder(fim ? { ...OPCIONAIS, ...perfil, ...resposta } : resposta, fim);
  }

  return (
    <section className="question" aria-labelledby="pergunta">
      <div className="question-status">
        <span>Pergunta {indice + 1} de {ordem.length}</span>
        <div aria-hidden="true">{ordem.map((id, i) => <i key={id} className={i <= indice ? "done" : ""} />)}</div>
      </div>
      <div key={campo} className="question-enter">
        <h1 tabIndex={-1} ref={titulo} id="pergunta">{perguntas[campo].titulo}</h1>
        <p>Toque em uma opção para avançar.{opcional && " Esta pergunta é opcional."}</p>
        <div className="answers">
          {perguntas[campo].opcoes.map(([valor, label, Icone]) => {
            const marcado = perfil[campo] === valor;
            return <button key={valor} type="button" onClick={() => selecionar(valor)} aria-pressed={marcado}>
              <Icone size={20} aria-hidden />
              <span>{label}</span>
              {marcado ? <Check size={18} aria-hidden/> : <ChevronRight size={18} aria-hidden/>}
            </button>;
          })}
        </div>
        {opcional && <button type="button" className="skip-profile" onClick={() => selecionar()}>
          Ver planos com as respostas atuais <ArrowRight size={16} aria-hidden/>
        </button>}
      </div>
    </section>
  );
}
