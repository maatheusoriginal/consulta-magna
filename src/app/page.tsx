import { ArrowRight, ArrowUpRight, CarFront, Check, ChevronDown, CircleCheck, Handshake, MessageCircle, ScanLine, ShieldCheck, Siren, Truck, UserRoundCheck } from "lucide-react";
import { FotoVistoria, SomenteCarro, VeiculoHome } from "@/components/VeiculoHome";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MetaPixel } from "@/components/MetaPixel";
import { PlacaHeroForm } from "@/components/PlacaHeroForm";
import { MetasMagna } from "@/components/MetasMagna";
import { Mutualismo } from "@/components/Mutualismo";
import { whatsAppService } from "@/lib/whatsapp";

const beneficios = [
  [ShieldCheck,"Roubo e furto","Confira as condições para indenização do seu veículo."],
  [Truck,"Guincho e assistência 24h","Veja o limite de quilometragem de cada plano."],
  [CarFront,"Colisão e perda total","Compare as coberturas para danos ao seu veículo."],
  [Handshake,"Danos a terceiros","Escolha entre os limites de proteção disponíveis."],
] as const;
const como = [
  [ScanLine,"Identifique o veículo","Use a placa ou busque por marca, modelo e ano."],
  [CircleCheck,"Compare os planos","Conte o que importa pra você e confira as diferenças de preço e cobertura."],
  [MessageCircle,"Converse pelo WhatsApp","Revise o resumo e envie a mensagem para confirmar os valores com o consultor."],
] as const;
const faq = [
  ["É preciso pagar para simular?", "A simulação é gratuita e sem compromisso. Você decide se quer seguir com o atendimento."],
  ["Consigo simular sem a placa?", "Sim. Escolha “Buscar por modelo” e preencha os dados do veículo. Ao solicitar a confirmação pelo WhatsApp, informe a placa."],
  ["O valor da simulação pode mudar?", "Sim. É uma prévia baseada no veículo e nas suas escolhas. O consultor confirma a proposta. Depois da adesão, a contribuição pode variar conforme o rateio das despesas do grupo."],
  ["Qual é a diferença entre adesão e coparticipação?", "A adesão é o valor de entrada. A coparticipação é a parte da despesa que pode ficar com você em um evento coberto, conforme o regulamento e a modalidade escolhida."],
  ["Uso meu carro para Uber ou táxi. Posso simular?", "Sim. Selecione “Aplicativo ou táxi” ao responder como usa o carro. A estimativa e as opções de coparticipação consideram esse uso.", "carro"],
  ["A assistência funciona em outros estados?", "A Magna oferece assistência 24h em todo o Brasil. Confira com o consultor a disponibilidade para adesão na sua cidade, os serviços e os limites do seu plano."],
  ["Quando começa a proteção?", "A simulação não ativa a proteção. Aguarde a aprovação da vistoria e a confirmação da vigência conforme as condições da adesão."],
] as const;

export default async function Home({ searchParams }: { searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const params = await searchParams;
  const moto = params.veiculo === "moto" || (!params.veiculo && params.tipo === "moto");
  const contato = whatsAppService.montarLinkComTexto("Olá! Vim pelo Vem Pra Magna e queria tirar uma dúvida sobre a cotação.");
  return <div className="home" id="simular">
    <Header/>
    <main>
      <VeiculoHome motoInicial={moto}>
        <PlacaHeroForm />
        <Suspense fallback={null}><MetaPixel /></Suspense>
        <MetasMagna/>
        <div className="bound"><Mutualismo/></div>
        <section className="bound section-pad" id="como-funciona">
          <p className="eyebrow"><i/>Como funciona</p>
          <h2>Sua simulação em três passos<span>.</span></h2>
          <ol className="road">
            {como.map(([Icone,titulo,desc],i)=><li key={titulo}>
              <div><Icone size={24}/><span>0{i+1}</span></div>
              <h3>{titulo}</h3><p>{desc}</p>
            </li>)}
          </ol>
        </section>
        <section id="planos" className="benefits section-pad">
          <div className="bound two-col">
            <div>
              <p className="eyebrow"><i/>Benefícios</p>
              <h2>O que importa na sua rotina<span>?</span></h2>
              <p className="section-copy">Veja o que pode fazer parte da sua proteção. Os benefícios, limites e carências variam por plano e veículo.</p>
              <a className="action" href="#simular">Simular minha proteção <ArrowRight size={19}/></a>
            </div>
            <div className="benefit-list">
              {beneficios.map(([Icone,titulo,desc])=><div key={titulo}>
                <Icone size={26}/><div><h3>{titulo}</h3><p>{desc}</p></div>
              </div>)}
            </div>
          </div>
        </section>
        <section id="vistoria" className="bound two-col section-pad">
          <div className="inspection-visual" aria-hidden>
            <div className="phone">
              <i/><div><ScanLine size={17}/>Vistoria digital</div>
              <div className="camera-shot"><FotoVistoria/><b/></div>
              <div><Check size={16}/>Fotos do veículo</div>
              <div><Check size={16}/>Vídeo do veículo</div>
            </div>
          </div>
          <div>
            <p className="eyebrow"><i/>Vistoria digital</p>
            <h2>Você faz pelo celular<span>.</span></h2>
            <ol className="inspect-steps">
              <li>Receba o link e o código de acesso do consultor.</li>
              <li>Abra o link no celular e siga as instruções para tirar as fotos e gravar os vídeos.</li>
              <li>Envie tudo para análise e aguarde a aprovação e a confirmação da vigência.</li>
            </ol>
          </div>
        </section>
        <section id="magna" className="about">
          <div className="bound two-col">
            <div>
              <p className="eyebrow"><i/>A Magna</p>
              <h2>De Uberlândia para a estrada<span>.</span></h2>
              <p className="section-copy">Com matriz em Uberlândia e mais de 15 regionais, a Magna tem presença em Minas Gerais, Goiás e São Paulo. A assistência 24h atende em todo o Brasil, nos limites de cada plano.</p>
              <a href="https://magnaprotecao.com/a-magna.html" target="_blank" rel="noreferrer">Conheça a associação <ArrowUpRight size={16}/></a>
            </div>
            <div className="region">
              <Logo/>
              <p><UserRoundCheck size={20}/>Atendimento regional em MG, GO e SP</p>
              <p><Siren size={20}/>Assistência 24h em todo o país</p>
            </div>
          </div>
        </section>
        <section id="duvidas" className="bound two-col section-pad faq">
          <div><p className="eyebrow"><i/>Dúvidas frequentes</p><h2>Antes de decidir<span>.</span></h2>
            <a href={contato} target="_blank" rel="noreferrer" data-meta-contact><MessageCircle size={18}/>Tirar uma dúvida no WhatsApp</a>
          </div>
          <div>{faq.map(([titulo, resposta, restricao]) => {
            const item = <details key={titulo}>
              <summary>{titulo}<ChevronDown size={18} aria-hidden/></summary><p>{resposta}</p>
            </details>;
            return restricao === "carro" ? <SomenteCarro key={titulo}>{item}</SomenteCarro> : item;
          })}</div>
        </section>
        <div className="end-quote"><div className="bound">
          <h2>Descubra sua mensalidade estimada.</h2>
          <a className="action" href="#simular">Simular agora <ArrowRight size={20}/></a>
        </div></div>
      </VeiculoHome>
    </main>
    <Footer/>
  </div>;
}
