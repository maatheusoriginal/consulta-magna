"use client";
import { ArrowRight, CarFront, Check, LoaderCircle, Motorbike, ScanLine, Search } from "lucide-react";
import Image from "next/image";
import { useVeiculoHome } from "./VeiculoHome";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { isPlacaValida, normalizePlaca } from "@/lib/format";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { guardarPlacaInicial } from "@/lib/placa-inicial";

export function PlacaHeroForm() {
  const router = useRouter();
  const { moto, selecionar } = useVeiculoHome();
  const [placa, setPlaca] = useState("");
  const [erro, setErro] = useState(false);
  const [carregando, iniciar] = useTransition();
  const tipo = moto ? "moto" : "carro";
  const destino = "/cotacao?veiculo=" + tipo;

  useEffect(() => { router.prefetch(destino); }, [destino,router]);

  function trocarVeiculo(proxima: boolean) {
    if (moto === proxima) return;
    setPlaca("");
    setErro(false);
    selecionar(proxima);
  }

  function simular(manual: boolean) {
    if (carregando) return;
    if (!manual && !isPlacaValida(placa)) {
      setErro(true);
      document.getElementById("placa-hero")?.focus();
      return;
    }
    guardarPlacaInicial(manual ? "" : placa);
    trackMetaEvent("StartQuote");
    iniciar(() => router.push(destino + (manual ? "&modo=manual" : "")));
  }

  return <section className="hero" aria-labelledby="title">
    <div className="bound hero-grid">
      <div className="hero-heading">
        <p className="eyebrow"><i/>Proteção veicular</p>
        <h1 id="title">Quanto custa<br/> proteger <em>{moto ? "sua moto" : "seu carro"}?</em></h1>
        <p className="intro">Simule pela placa, compare os planos e veja sua mensalidade estimada.</p>
      </div>
      <div className="hero-visual" aria-hidden>
        <Image key={tipo} src={moto ? "/hero-moto.webp" : "/hero-veiculo.webp"} alt="" width={1440} height={810} priority unoptimized />
      </div>
      <div className="quote-form">
        <div className="vehicle-switch" role="group" aria-label="Veículo da simulação">
          <button type="button" aria-pressed={!moto} onClick={()=>trocarVeiculo(false)} disabled={carregando}><CarFront size={19}/>Carro</button>
          <button type="button" aria-pressed={moto} onClick={()=>trocarVeiculo(true)} disabled={carregando}><Motorbike size={20}/>Moto</button>
        </div>
        <form onSubmit={e=>{ e.preventDefault(); simular(false); }} noValidate>
          <label htmlFor="placa-hero" className="plate-label">Digite a placa {moto ? "da moto" : "do carro"}</label>
          <div className="plate-action">
            <div className={`plate${carregando && placa ? " scanning" : ""}`}>
              <span aria-hidden><ScanLine size={13}/>BRASIL<i className="flag"/></span>
              <input id="placa-hero" value={placa} onChange={e=>{setPlaca(normalizePlaca(e.target.value));setErro(false);}}
                maxLength={10} autoCapitalize="characters" autoComplete="off" inputMode="text" enterKeyHint="go" spellCheck={false} readOnly={carregando}
                aria-invalid={erro} aria-describedby={erro?"placa-erro":undefined} placeholder="ABC1D23"/>
            </div>
            <button type="submit" className="action" disabled={carregando}>
              {carregando ? <>Abrindo <LoaderCircle className="animate-spin" size={21}/></> : <>Simular agora <ArrowRight size={21}/></>}
            </button>
          </div>
          {erro && <p id="placa-erro" role="alert">Confira a placa. Use o formato ABC1234 ou ABC1D23.</p>}
          <button type="button" disabled={carregando} className="by-model" onClick={()=>simular(true)}><Search size={15}/>Não sei a placa. <u>Buscar por modelo</u></button>
        </form>
        <div className="assurances"><span><Check size={15}/>Grátis e sem compromisso</span><a href="#vistoria"><Check size={15}/>Vistoria pelo celular</a></div>
      </div>
    </div>
  </section>;
}
