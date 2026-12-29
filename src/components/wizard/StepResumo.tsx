"use client";
import { Mutualismo } from "@/components/Mutualismo";
import { ArrowRight, Loader2, MessageCircle, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { AVISO_SIMULACAO_ESTIMADA, URL_POLITICA_PRIVACIDADE } from "@/lib/config";
import { formatBRL, formatPlaca, isPlacaValida, normalizePlaca } from "@/lib/format";
import { UFS, inferirCambio } from "@/lib/localizacao";
import type { Cambio, PerfilRespostas } from "@/lib/types";
import type { CotacaoSnapshot } from "@/lib/leads/types";
import type { PrecificacaoDaCotacao } from "@/lib/cotacao";
import { postJson } from "@/lib/client-api";
import { useWizard } from "@/lib/wizard";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { whatsAppService } from "@/lib/whatsapp";

export function StepResumo() {
  const { veiculo, perfilCompleto, recomendado, planoSelecionado, preco, participacao, semPrecificacao, placa, setPlaca, concluir, irPara, lead: leadAnterior } = useWizard();
  const [nome,setNome]=useState(leadAnterior?.nome ?? "");
  const [cidade,setCidade]=useState(leadAnterior?.cidade ?? "");
  const [uf,setUf]=useState(leadAnterior?.uf ?? "");
  const [placaDigitada,setPlacaDigitada]=useState(placa);
  const [cambio,setCambio]=useState<Cambio>(inferirCambio(veiculo?.modelo ?? "") ?? "nao-informado");
  const [finalidade,setFinalidade]=useState<PerfilRespostas["finalidade"]>("particular");
  const [prioridade,setPrioridade]=useState<PerfilRespostas["prioridade"]>("completa");
  const [consentimento,setConsentimento]=useState(false);
  const [enviando,setEnviando]=useState(false);
  const [erroEnvio,setErroEnvio]=useState("");
  const precificacao: PrecificacaoDaCotacao | null = preco && preco.status !== "UNAVAILABLE" && planoSelecionado && participacao && recomendado
    ? {status:preco.status,planoRecomendado:recomendado.plano.id,planoEscolhido:planoSelecionado.id,participacao,taxaAdesao:participacao.taxaAdesao,rastreador:preco.rastreador} : null;
  const cotacaoCalculada = Boolean(veiculo && precificacao);
  useEffect(() => { if (cotacaoCalculada) trackMetaEvent("QuoteCompleted"); }, [cotacaoCalculada]);
  if(!veiculo || (!precificacao && !semPrecificacao)) return null;
  const placaFinal=normalizePlaca(placaDigitada);
  const podeConcluir=nome.trim().length>=2 && cidade.trim().length>=2 && UFS.includes(uf) && isPlacaValida(placaFinal) && consentimento;
  async function enviar(e:React.FormEvent) {
    e.preventDefault();
    if (!podeConcluir || !veiculo || enviando) return;
    setErroEnvio(""); setEnviando(true); setPlaca(placaFinal);
    const lead={nome:nome.trim(),whatsapp:"",cidade:cidade.trim(),uf,cambio};
    const solicitacao={
      ...lead, placa:placaFinal, consentimento:true, veiculo,
      perfil: precificacao ? perfilCompleto : {finalidade,prioridade,viagens:"quase-nunca",carroReserva:"nao-preciso",terceiros:"nao-prioridade",vidros:"nao"},
      planoEscolhido: precificacao ? precificacao.planoEscolhido : null,
      participacaoId: precificacao ? precificacao.participacao.id : null,
    };
    try {
      const resposta=await postJson<{snapshot:CotacaoSnapshot}>("/api/pre-cotacao",solicitacao);
      concluir(lead, resposta.snapshot);
      irPara("whatsapp");
      if (cotacaoCalculada) trackMetaEvent("QuoteCompleted");
      trackMetaEvent("Lead");
      trackMetaEvent("WhatsAppClick");
      window.location.assign(whatsAppService.montarLink(resposta.snapshot));
    } catch(e) { setErroEnvio(e instanceof Error?e.message:"Não foi possível confirmar a prévia. Tente novamente."); }
    finally { setEnviando(false); }
  }
  return <div className="animate-fade-in-up space-y-6">
    <header><h1 className="text-3xl font-bold md:text-4xl">Confira sua simulação</h1><p className="mt-2 text-text-secondary">Revise os dados e confirme as condições com o consultor pelo WhatsApp.</p></header>
    <article className="card p-5">
      <p className="font-semibold">{veiculo.marca} {veiculo.modelo} {veiculo.anoModelo}</p>
      <p className="mt-1 text-sm text-text-secondary">FIPE {formatBRL(veiculo.valor)} · {veiculo.codigoFipe}</p>
      {precificacao ? <><div className="mt-4 rounded-card-lg bg-red-subtle p-4"><p className="text-sm font-semibold">Plano {planoSelecionado?.nome} · mensalidade estimada</p><p className="mt-1 text-4xl font-extrabold">{formatBRL(precificacao.participacao.mensalidade)} <span className="text-sm font-medium">/mês</span></p></div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-text-secondary">Coparticipação estimada</dt><dd className="font-semibold">{precificacao.participacao.percentual===null?"Zero no 1º evento":formatBRL(precificacao.participacao.valor)}</dd></div><div><dt className="text-text-secondary">Adesão estimada</dt><dd className="font-semibold">{formatBRL(precificacao.taxaAdesao)}</dd></div></dl>
      {precificacao.rastreador && <p className="mt-3 text-sm">Rastreador já incluso na estimativa mensal ({formatBRL(precificacao.rastreador.mensalidade)}). Instalação estimada: {formatBRL(precificacao.rastreador.instalacao)}.</p>}</> : <p className="mt-3 text-sm font-medium">Seu veículo precisa de análise individual. O consultor vai confirmar os valores.</p>}
      <p className="mt-4 text-xs text-text-secondary">{precificacao && "A mensalidade pode variar com o rateio do grupo. "}{AVISO_SIMULACAO_ESTIMADA}</p>
    </article>
    <Mutualismo/>
    <form onSubmit={enviar} className="card space-y-4 p-5 md:p-6">
      <h2 className="text-xl font-bold">Seus dados</h2>
      <label className="block"><span className="field-label">Nome completo</span><input className="field-input" autoComplete="name" required maxLength={120} value={nome} onChange={e=>setNome(e.target.value)} placeholder="Como podemos chamar você?"/></label>
      <div className="grid grid-cols-[1fr_100px] gap-3"><label><span className="field-label">Cidade</span><input className="field-input" required maxLength={100} autoComplete="address-level2" value={cidade} onChange={e=>setCidade(e.target.value)} placeholder="Sua cidade"/></label><label><span className="field-label">Estado</span><select className="field-input" required value={uf} onChange={e=>setUf(e.target.value)}><option value="">UF</option>{UFS.map(u=><option key={u}>{u}</option>)}</select></label></div>
      <label className="block"><span className="field-label">Placa do veículo</span><input className="field-input uppercase" required value={formatPlaca(placaDigitada)} onChange={e=>setPlacaDigitada(normalizePlaca(e.target.value).slice(0,7))} placeholder="ABC1D23"/></label>
      {veiculo.tipo !== "motos" && <label className="block"><span className="field-label">Câmbio do veículo</span><select className="field-input" value={cambio} onChange={e=>setCambio(e.target.value as Cambio)}><option value="nao-informado">Não sei / a confirmar</option><option value="automatico">Automático</option><option value="manual">Manual</option></select><span className="mt-1 block text-xs text-text-secondary">Preenchido automaticamente quando identificado na versão FIPE.</span></label>}
      {semPrecificacao && <>{veiculo.tipo !== "motos" && <label className="block"><span className="field-label">Uso do veículo</span><select className="field-input" value={finalidade} onChange={e=>setFinalidade(e.target.value as PerfilRespostas["finalidade"])}><option value="particular">Particular</option><option value="aplicativo">Trabalho (Uber / 99 / táxi)</option></select></label>}<label className="block"><span className="field-label">O que mais importa?</span><select className="field-input" value={prioridade} onChange={e=>setPrioridade(e.target.value as PerfilRespostas["prioridade"])}><option value="completa">Proteção completa</option><option value="guincho">Guincho / assistência</option><option value="roubo">Roubo e furto</option><option value="colisao">Colisão</option><option value="terceiros">Terceiros</option></select></label></>}
      <aside className="inspect-note"><Smartphone size={22} aria-hidden/><div><h3>Como será a vistoria?</h3><p>Se decidir seguir com a adesão, você recebe um link e um código. Pelo celular, tire as fotos, grave os vídeos solicitados e envie para análise. Aguarde a aprovação e a confirmação do início da proteção.</p></div></aside>
      <label className="flex items-start gap-3 rounded-card border border-border-subtle p-3 text-sm text-text-secondary"><input type="checkbox" checked={consentimento} onChange={e=>setConsentimento(e.target.checked)} className="mt-1 h-4 w-4 accent-primary" required/><span>Concordo em enviar esses dados ao consultor pelo WhatsApp para receber atendimento e confirmação da prévia. {URL_POLITICA_PRIVACIDADE && <a href={URL_POLITICA_PRIVACIDADE} target="_blank" rel="noreferrer" className="underline">Política de privacidade</a>}</span></label>
      {erroEnvio && <p role="alert" className="text-sm text-primary">{erroEnvio}</p>}
      <button type="submit" disabled={!podeConcluir || enviando} className="btn-whatsapp">{enviando?<Loader2 className="animate-spin" size={19}/>:<MessageCircle size={19}/>} {enviando?"Preparando sua mensagem":"Confirmar pelo WhatsApp"} <ArrowRight size={18}/></button>
      <p className="text-center text-xs text-text-muted">A mensagem abre pronta. Você revisa e envia no WhatsApp.</p>
    </form>
  </div>;
}
