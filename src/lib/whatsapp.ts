import { CAMBIO_LABEL } from "./localizacao";
import { WHATSAPP_NUMERO } from "./config";
import { formatBRL, formatPercentual, formatPlaca } from "./format";
import { temPrecificacao, type CotacaoSnapshot } from "./leads/types";
import type { TipoVeiculo } from "./types";

/** Ícone do veículo por categoria, só para leitura rápida pelo consultor. */
const EMOJI_VEICULO: Record<TipoVeiculo, string> = {
  carros: "🚘",
  motos: "🏍️",
  caminhoes: "🚚",
};

/**
 * Serviço de WhatsApp.
 *
 * Sempre usa o número da configuração central e monta a mensagem a partir do
 * snapshot da cotação que o usuário acabou de fazer — nada de veículo, FIPE,
 * plano ou valor fixo no código.
 */
export class WhatsAppService {
  constructor(private readonly numero: string = WHATSAPP_NUMERO) {}

  get numeroConfigurado(): string {
    return this.numero;
  }

  montarMensagem(cotacao: CotacaoSnapshot): string {
    if (!cotacao.placa) {
      throw new Error("A mensagem do WhatsApp exige a placa do veículo.");
    }

    if (cotacao.cidade && cotacao.uf) {
      const p = cotacao.respostasQuestionario;
      const prioridades = {guincho:"Guincho e assistência 24h",roubo:"Roubo e furto",colisao:"Colisão",terceiros:"Proteção a terceiros",completa:"Proteção completa"};
      const linhas = ["Olá! Fiz uma simulação no *Vem Pra Magna* e quero confirmar minha cotação.", "", "*MEUS DADOS*", `Nome: ${cotacao.nome}`, `Cidade/UF: ${cotacao.cidade} - ${cotacao.uf}`, "", "*VEÍCULO*", `Placa: ${formatPlaca(cotacao.placa)}`, `Modelo: ${cotacao.marca} ${cotacao.modelo} ${cotacao.ano}`, `FIPE: ${formatBRL(cotacao.valorFipe)} (${cotacao.codigoFipe})`];
      if (cotacao.tipoVeiculo !== "motos" && cotacao.cambio) linhas.push(`Câmbio: ${CAMBIO_LABEL[cotacao.cambio]}`);
      if (cotacao.usoDeclarado) linhas.push(`Uso: ${cotacao.usoDeclarado}`);
      if (p) {
        linhas.push(`Prioridade: ${prioridades[p.prioridade]}`);
        if(cotacao.tipoVeiculo === "carros" && p.carroReserva !== "nao-preciso") linhas.push("Tenho interesse em carro reserva.");
        if(p.viagens === "frequencia") linhas.push("Viajo com frequência.");
        if(p.terceiros === "alta") linhas.push("Quero maior proteção para terceiros.");
        if(cotacao.tipoVeiculo === "carros" && p.vidros === "sim") linhas.push("Tenho interesse em proteção de vidros.");
      }
      if (temPrecificacao(cotacao)) {
        linhas.push("", "*PRÉVIA DA COTAÇÃO*", `Plano: ${cotacao.planoEscolhido.toUpperCase()}`, `Mensalidade estimada: ${formatBRL(cotacao.mensalidade)}/mês`, `Coparticipação estimada: ${cotacao.percentualParticipacao===null?"zero no primeiro evento":formatPercentual(cotacao.percentualParticipacao)+" — "+formatBRL(cotacao.valorParticipacao)}`, `Adesão estimada: ${formatBRL(cotacao.adesao)}`);
        if(cotacao.rastreador) linhas.push(`Rastreador incluso: ${formatBRL(cotacao.rastreador.mensalidade)}/mês; instalação estimada: ${formatBRL(cotacao.rastreador.instalacao)}`);
      } else linhas.push("", "Gostaria de uma análise personalizada para este veículo.");
      linhas.push("", "Cotação " + cotacao.codigo, "Entendo que é apenas uma prévia e os valores e condições podem mudar após análise.", "Podemos confirmar a proposta?");
      return linhas.join("\n");
    }

    const linhas: string[] = [
      "Olá! Fiz uma simulação pelo site e gostaria de continuar meu atendimento.",
      "",
      // A placa é a informação mais importante para o consultor: vem primeiro.
      "🚗 PLACA",
      formatPlaca(cotacao.placa),
      "",
      "👤 CLIENTE",
      cotacao.nome,
      "",
      `${EMOJI_VEICULO[cotacao.tipoVeiculo]} VEÍCULO`,
      `${cotacao.marca} ${cotacao.modelo}`,
      String(cotacao.ano),
      "",
      "📊 FIPE",
      `Código: ${cotacao.codigoFipe}`,
      `Valor: ${formatBRL(cotacao.valorFipe)}`,
      `Referência: ${cotacao.mesReferenciaFipe}`,
      "",
    ];

    // Para motocicletas a finalidade não é perguntada; não inventamos um uso.
    if (cotacao.usoDeclarado) linhas.push("USO", cotacao.usoDeclarado, "");

    if (!temPrecificacao(cotacao)) {
      // Veículo sem regra de precificação automática: nenhum valor é inventado.
      linhas.push(
        "Código da simulação:",
        cotacao.codigo,
        "",
        "Gostaria de receber uma cotação para este veículo.",
      );
      return linhas.join("\n");
    }

    const participacao =
      cotacao.percentualParticipacao === null
        ? {
            percentual: "Sem participação no 1º evento coberto",
            valor: `${formatBRL(cotacao.valorParticipacao)} no 1º evento coberto`,
          }
        : {
            percentual: formatPercentual(cotacao.percentualParticipacao),
            valor: `${formatBRL(cotacao.valorParticipacao)} por evento coberto`,
          };

    linhas.push(
      "PLANO",
      cotacao.planoEscolhido.toUpperCase(),
      "",
      "MENSALIDADE",
      `${formatBRL(cotacao.mensalidade)}/mês`,
      "",
      "PARTICIPAÇÃO",
      `${cotacao.modalidadeParticipacao} — ${participacao.percentual}`,
      participacao.valor,
      "",
      "ADESÃO",
      formatBRL(cotacao.adesao),
      "",
      "Código da simulação:",
      cotacao.codigo,
      "",
      "Gostaria de continuar o atendimento.",
    );

    return linhas.join("\n");
  }

  montarLink(cotacao: CotacaoSnapshot): string {
    return this.montarLinkComTexto(this.montarMensagem(cotacao));
  }

  /** Link para conversas que não partem de uma cotação fechada. */
  montarLinkComTexto(mensagem: string): string {
    return `https://wa.me/${this.numero}?text=${encodeURIComponent(mensagem)}`;
  }
}

export const whatsAppService = new WhatsAppService();
