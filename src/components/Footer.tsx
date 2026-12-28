import { INSTAGRAM_HANDLE, INSTAGRAM_URL, MARCA } from "@/lib/config";
import { whatsAppService } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { Camera, MessageCircle } from "lucide-react";

export function Footer() {
  return <footer className="border-t border-border-subtle bg-white"><div className="mx-auto max-w-compare px-5 py-10 md:px-8">
    <div className="flex flex-wrap items-start justify-between gap-6"><div><Logo/><p className="mt-3 max-w-md text-sm text-text-secondary">{MARCA.descricao}</p></div><div className="space-y-3 text-sm font-semibold"><a className="flex items-center gap-2 hover:text-primary" href={INSTAGRAM_URL} target="_blank" rel="noreferrer"><Camera size={18}/>{INSTAGRAM_HANDLE}</a><a className="flex items-center gap-2 hover:text-primary" data-meta-contact href={whatsAppService.montarLinkComTexto("Olá! Gostaria de uma cotação pelo Vem Pra Magna.")} target="_blank" rel="noreferrer"><MessageCircle size={18}/> (34) 99931-7079</a></div></div>
    <p className="mt-8 border-t border-border-subtle pt-5 text-xs leading-relaxed text-text-secondary">Simulador de pré-cotação. Valores e condições são estimados e sujeitos à confirmação, elegibilidade e regulamento aplicável. A simulação não constitui contratação.</p>
    <p className="mt-3 text-xs text-text-secondary">© {new Date().getFullYear()} Vem Pra Magna.</p>
  </div></footer>;
}
