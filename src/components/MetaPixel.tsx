"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getMarketingConsent, setMarketingConsent, syncMetaPage, trackMetaEvent, type MarketingConsent } from "@/lib/meta-pixel";

export function MetaPixel() {
  const pathname = usePathname();
  const query = useSearchParams();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(getMarketingConsent() === null);
    setReady(true);
    function onClick(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      if (e.target.closest("[data-meta-contact]")) trackMetaEvent("WhatsAppClick");
      const link = e.target.closest("a[href]");
      if (link instanceof HTMLAnchorElement && link.origin === window.location.origin &&
          link.pathname === "/cotacao" && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        trackMetaEvent("StartQuote");
      }
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => { syncMetaPage(); }, [pathname, query]);

  function choose(value: MarketingConsent) {
    setMarketingConsent(value);
    setOpen(false);
  }

  if (!ready) return null;

  return open ? (
    <aside aria-label="Preferências de cookies" className="fixed bottom-3 left-3 right-3 z-[60] mx-auto max-w-lg rounded-card-xl border border-border-subtle bg-white p-4 shadow-lg md:bottom-5 md:left-5 md:right-auto md:mx-0">
      <h2 className="text-base font-bold">Sua privacidade</h2>
      <p className="mt-2 text-sm text-text-secondary">Com sua autorização, usamos o Pixel da Meta para medir acessos e resultados de anúncios. A Meta recebe eventos de navegação e identificadores do navegador. Não incluímos seus dados de cotação nesses eventos. Recusar não impede a simulação.</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => choose("declined")} className="rounded-btn border border-border-input px-3 py-2.5 text-sm font-semibold text-text-primary hover:bg-bg-secondary">Recusar opcionais</button>
        <button type="button" onClick={() => choose("accepted")} className="rounded-btn border border-border-input px-3 py-2.5 text-sm font-semibold text-text-primary hover:bg-bg-secondary">Aceitar opcionais</button>
      </div>
    </aside>
  ) : (
    <button type="button" onClick={() => setOpen(true)} className={`fixed left-3 z-40 rounded-full border border-border-subtle bg-white px-3 py-1.5 text-xs font-semibold text-text-secondary shadow-sm ${pathname === "/cotacao" ? "bottom-24" : "bottom-5"}`}>
      Cookies
    </button>
  );
}
