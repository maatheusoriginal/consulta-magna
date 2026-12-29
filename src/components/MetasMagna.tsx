"use client";

import { useEffect, useRef } from "react";
import { Award, CarFront, Headphones, Wrench } from "lucide-react";

// Contadores institucionais divulgados em magnaprotecao.com/index.html.
// Ano de fundação e tempo de atuação do perfil público da Magna. Consulta em 29/12/2026.
const dados = [
  { Icone: Award, numero: 14, sufixo: "anos", nome: "de atuação" },
  { Icone: CarFront, numero: 2, sufixo: "mil", nome: "indenizações integrais" },
  { Icone: Wrench, numero: 30, sufixo: "mil", nome: "indenizações de reparo" },
  { Icone: Headphones, numero: 100, sufixo: "mil", nome: "atendimentos de assistência 24h" },
];

export function MetasMagna() {
  const lista = useRef<HTMLDListElement>(null);
  useEffect(()=>{
    if (!lista.current || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const numeros = Array.from(lista.current.querySelectorAll("b[data-count]"));
    let id = 0;
    const visivel = new IntersectionObserver(([entrada])=>{
      if (!entrada.isIntersecting) return;
      visivel.disconnect();
      const inicio = performance.now();
      function atualizar(tempo: number) {
        const p = Math.max(0,Math.min((tempo-inicio)/850,1));
        numeros.forEach((el,i)=> { el.textContent = String(Math.round(dados[i].numero*(1-(1-p)**3))); });
        if (p<1) id=requestAnimationFrame(atualizar);
      }
      id=requestAnimationFrame(atualizar);
    },{threshold:.15});
    visivel.observe(lista.current);
    return ()=>{visivel.disconnect(); cancelAnimationFrame(id);};
  },[]);
  return <section className="stats" aria-label="A Magna em números">
    <dl ref={lista} className="bound counters">
      {dados.map(({Icone, numero, sufixo,nome},i)=><div key={nome}>
        <dt><Icone size={27} strokeWidth={1.65} aria-hidden/>{nome}</dt>
        <dd><span aria-hidden>{i>0 && "+"}<b data-count>{numero}</b> {sufixo}</span>
          <span className="sr-only">{i>0 && "Mais de "}{numero} {sufixo}</span></dd>
      </div>)}
    </dl>
    <p className="bound sources">Fontes consultadas em 29/12/2026 · <a target="_blank" rel="noreferrer" href="https://magnaprotecao.com/index.html">Magna Proteção Automotiva</a> e <a target="_blank" rel="noreferrer" href="https://br.linkedin.com/company/magnaprotecao">perfil institucional</a></p>
  </section>;
}
