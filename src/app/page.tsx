import { ArrowRight, Car, CheckCircle, Clock, HeartHandshake, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PlacaHeroForm } from "@/components/PlacaHeroForm";
import { whatsAppService } from "@/lib/whatsapp";

const beneficios = [
  { icon: ShieldCheck, titulo:"Proteção que faz sentido", texto:"Encontre uma opção de acordo com o seu veículo e o que você mais precisa.", },
  { icon: Truck, titulo:"Assistência na estrada", texto:"Conheça os planos com assistência 24h e opções de guincho.", },
  { icon: HeartHandshake, titulo:"Atendimento de verdade", texto:"Fale diretamente com um consultor para confirmar valores e tirar dúvidas.", },
];
const perguntas = [
  ["O valor da simulação é definitivo?", "Não. É uma estimativa baseada no valor FIPE, perfil do veículo e referências de cotações. A proposta final depende da análise do consultor."],
  ["Posso simular sem saber a placa?", "Sim. Você pode selecionar a categoria, marca, modelo e ano para obter o valor FIPE. Informe a placa ao continuar o atendimento."],
  ["Uso meu carro para Uber ou táxi. Posso simular?", "Sim. Informe o uso de trabalho. O simulador considera uma estimativa específica para essa finalidade, com coparticipação diferenciada."],
  ["O que é coparticipação?", "É o valor que pode ser pago pelo associado em caso de evento coberto, conforme as condições do plano. A modalidade zero, quando disponível, aplica-se ao primeiro evento, conforme confirmação."],
  ["Preciso pagar alguma coisa para simular?", "Não. Você pode fazer a prévia sem compromisso e decidir se quer conversar com um consultor."],
];
export default function Home() {
  const contato = whatsAppService.montarLinkComTexto("Olá! Vim pelo site Vem Pra Magna e gostaria de uma cotação de proteção veicular.");
  return <div className="min-h-screen bg-white">
    <Header/>
    <main>
      <section id="simular" className="hero-magna relative isolate overflow-hidden bg-[#101116] text-white">
        <div className="hero-photo absolute inset-0 -z-20" />
        <div className="hero-shade absolute inset-0 -z-10"/>
        <div className="mx-auto grid max-w-compare items-center gap-10 px-5 pb-12 pt-14 md:min-h-[620px] md:grid-cols-[1.2fr_0.8fr] md:px-8 md:py-20 lg:gap-20">
          <div className="max-w-[620px]">
            <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-white/80"><span className="h-2 w-2 rounded-full bg-primary"/> Proteção veicular</p>
            <h1 className="text-[43px] font-extrabold leading-[0.99] tracking-[-0.05em] sm:text-[62px] lg:text-[74px]">Seu caminho.<br/>Sua tranquilidade.<br/><span className="text-[#ff3946]">Vem Pra Magna.</span></h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/80">Descubra a proteção ideal para o seu veículo e receba uma prévia personalizada em poucos passos.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/90"><span className="flex items-center gap-2"><CheckCircle size={17} className="text-[#ff5260]"/> Sem compromisso</span><span className="flex items-center gap-2"><Clock size={17} className="text-[#ff5260]"/> Consulta rápida</span></div>
          </div>
          <div className="rounded-[24px] bg-white p-6 text-text-primary shadow-2xl sm:p-8">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-subtle text-primary"><Car size={25}/></div>
            <h2 className="text-[26px] font-extrabold leading-tight">Quanto custa proteger seu veículo?</h2>
            <p className="mb-6 mt-2 text-sm leading-relaxed text-text-secondary">Comece pela placa ou escolha o modelo do veículo.</p>
            <PlacaHeroForm/>
            <p className="mt-4 border-t border-border-subtle pt-4 text-xs leading-relaxed text-text-secondary">Os valores são estimativas e podem mudar após confirmação da proposta.</p>
          </div>
        </div>
      </section>
      <section className="border-b border-border-subtle bg-white"><div className="mx-auto grid max-w-compare gap-5 px-5 py-7 sm:grid-cols-3 md:px-8">{beneficios.map(({icon:Icon,titulo,texto})=><div key={titulo} className="flex gap-4"><Icon size={28} className="shrink-0 text-primary"/><div><h3 className="font-bold">{titulo}</h3><p className="mt-1 text-sm leading-relaxed text-text-secondary">{texto}</p></div></div>)}</div></section>
      <section id="como-funciona" className="mx-auto max-w-compare px-5 py-16 md:px-8 md:py-24">
        <div className="max-w-2xl"><h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Da consulta à proposta, sem complicação.</h2><p className="mt-3 text-text-secondary">Faça sua prévia no seu ritmo e confirme com um consultor.</p></div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[["Identifique seu veículo","Consulte pela placa ou selecione a versão e o ano para encontrar a FIPE."],["Escolha suas prioridades","Informe como utiliza o veículo e quais proteções fazem mais sentido para você."],["Converse com a gente","Receba uma recomendação e envie seus dados e a prévia pelo WhatsApp."]].map(([titulo,desc],i)=><article key={titulo} className="rounded-[22px] border border-border-subtle bg-[#f8f8fa] p-7"><span className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-white">{i+1}</span><h3 className="text-xl font-bold">{titulo}</h3><p className="mt-3 text-sm leading-relaxed text-text-secondary">{desc}</p></article>)}
        </div>
      </section>
      <section id="planos" className="bg-[#f5f5f7]"><div className="mx-auto grid max-w-compare gap-10 px-5 py-14 md:grid-cols-2 md:items-center md:px-8 md:py-20">
        <div><h2 className="text-3xl font-extrabold sm:text-5xl">Proteção do seu jeito.</h2><p className="mt-5 max-w-md leading-relaxed text-text-secondary">Da assistência e proteção contra roubo à cobertura mais completa, conheça as possibilidades e descubra qual opção combina com sua rotina.</p><Link href="/cotacao?modo=manual" className="mt-7 inline-flex items-center gap-2 rounded-btn bg-primary px-6 py-4 font-semibold text-white hover:bg-primary-hover">Encontrar meu plano <ArrowRight size={18}/></Link></div>
        <div className="grid gap-2 sm:grid-cols-2">{["Roubo e furto","Colisão e perda total","Guincho e assistência 24h","Proteção a terceiros","Carro reserva (planos de carro)","Proteção para vidros"].map(x=><div key={x} className="flex items-center gap-3 rounded-2xl bg-white p-4 text-sm font-semibold"><CheckCircle size={19} className="shrink-0 text-primary"/>{x}</div>)}<p className="sm:col-span-2 mt-2 text-xs text-text-secondary">Benefícios variam conforme plano, elegibilidade e condições confirmadas pelo consultor.</p></div>
      </div></section>
      <section id="duvidas" className="mx-auto max-w-compare px-5 py-16 md:px-8 md:py-20"><div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr]"><div><h2 className="text-3xl font-extrabold sm:text-4xl">Dúvidas frequentes</h2><p className="mt-3 text-text-secondary">O que você precisa saber antes de simular.</p></div><div className="divide-y divide-border-subtle border-y border-border-subtle">{perguntas.map(([q,a])=><details key={q} className="group py-5"><summary className="cursor-pointer list-none font-semibold flex justify-between gap-4">{q}<span className="text-primary group-open:rotate-45 transition-transform">+</span></summary><p className="mt-3 text-sm leading-relaxed text-text-secondary">{a}</p></details>)}</div></div></section>
      <section className="bg-[#111217] text-white"><div className="mx-auto flex max-w-compare flex-wrap items-center justify-between gap-6 px-5 py-12 md:px-8"><div><h2 className="text-3xl font-extrabold">Prefere falar com alguém?</h2><p className="mt-2 text-white/70">Estamos à disposição para ajudar você.</p></div><a data-meta-contact href={contato} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-btn bg-[#12823d] px-6 py-4 font-semibold text-white"><MessageCircle size={20}/> Falar no WhatsApp</a></div></section>
    </main>
    <Footer/>
    <a data-meta-contact href={contato} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#12823d] text-white shadow-lg transition hover:scale-105"><MessageCircle size={27}/></a>
  </div>;
}
