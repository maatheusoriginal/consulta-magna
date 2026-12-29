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
    <aside aria-label="Preferências de cookies" className="cookie-line">
      <div className="bound">
        <p><strong>Cookies opcionais.</strong> Com sua permissão, o Pixel da Meta recebe eventos de navegação e identificadores do navegador para medir anúncios. Recusar não impede a simulação.</p>
        <div>
          <button type="button" onClick={() => choose("declined")}>Recusar</button>
          <button type="button" onClick={() => choose("accepted")}>Aceitar</button>
        </div>
      </div>
    </aside>
  ) : <button type="button" onClick={()=>setOpen(true)} className="cookie-edit">Preferências de cookies</button>;
}
