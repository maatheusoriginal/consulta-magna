"use client";
import { Menu, X, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { whatsAppService } from "@/lib/whatsapp";
import { Logo } from "./Logo";

const links = [
  ["#como-funciona", "Como funciona"],
  ["#planos", "Benefícios"],
  ["#vistoria", "Vistoria"],
  ["#magna", "A Magna"],
  ["#duvidas", "Dúvidas"],
];

export function Header() {
  const [aberto, setAberto] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberto) return;
    function fechar(e: KeyboardEvent) {
      if (e.key === "Escape") { setAberto(false); toggle.current?.focus(); }
    }
    function fora(e: Event) {
      if (!menu.current?.contains(e.target as Node)) setAberto(false);
    }
    document.addEventListener("keydown", fechar);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    return () => {
      document.removeEventListener("keydown", fechar);
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
    };
  },[aberto]);
  return <header ref={menu} className="mast">
    <div className="bound nav-content">
      <a href="#simular" aria-label="Vem Pra Magna, início" onClick={()=>setAberto(false)}><Logo /></a>
      <button className="menu-toggle" type="button" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-controls="nav-links" aria-expanded={aberto} ref={toggle} onClick={()=>setAberto(!aberto)}>
        {aberto ? <X/> : <Menu/>}
      </button>
      <nav id="nav-links" className={aberto?"expanded":""} aria-label="Navegação principal">
        {links.map(([href,nome])=><a key={href} href={href} onClick={()=>setAberto(false)}>{nome}</a>)}
      </nav>
      <a className="talk-link" data-meta-contact target="_blank" rel="noreferrer" href={whatsAppService.montarLinkComTexto("Olá! Vim pelo Vem Pra Magna e tenho uma dúvida sobre a proteção do meu veículo.")}>
        <MessageCircle size={18} aria-hidden/><span>Falar no </span>WhatsApp
      </a>
    </div>
  </header>;
}
