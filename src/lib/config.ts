/**
 * Configuração central da marca e do canal de atendimento.
 *
 * Nenhum outro módulo deve montar link de WhatsApp por conta própria: use
 * sempre o `whatsAppService` (`src/lib/whatsapp.ts`), que lê daqui.
 */

/** WhatsApp comercial confirmado do Vem Pra Magna: +55 34 99931-7079. */
const WHATSAPP_PADRAO = "5534999317079";

export const WHATSAPP_NUMERO = (
  process.env.NEXT_PUBLIC_VEM_PRAMAGNA_WHATSAPP || WHATSAPP_PADRAO
).replace(/\D/g, "");

export const MARCA = {
  nome: "Vem Pra Magna",
  nomeCompleto: "Vem Pra Magna",
  descricao:
    "Proteção veicular com transparência nas coberturas, participações e carências.",
};

/**
 * Link da Política de Privacidade, exibido junto ao consentimento.
 *
 * Vazio por padrão: sem URL definitiva o site não inventa uma política.
 */
export const URL_POLITICA_PRIVACIDADE = (
  process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL ?? ""
).trim();

/**
 * Versão do texto de consentimento exibido na captura do lead.
 *
 * Fica gravada no snapshot para que seja possível saber, no futuro, qual texto
 * cada cliente aceitou. Ao mudar o texto, incremente a versão.
 */
export const VERSAO_CONSENTIMENTO = "lead-contact-v1";
export const VERSAO_CONSENTIMENTO_PREVIA = "vem-pra-magna-preview-v1";
export const INSTAGRAM_URL = "https://www.instagram.com/vempramagna/";
export const INSTAGRAM_HANDLE = "@vempramagna";

/** Texto exibido enquanto a mensalidade vier de regra inferida. */
export const AVISO_SIMULACAO_ESTIMADA =
  "Prévia de cotação, sem compromisso. Valores, coberturas e condições podem mudar após análise e confirmação do consultor.";
