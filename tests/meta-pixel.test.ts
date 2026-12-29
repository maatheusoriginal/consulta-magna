import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let url: URL;
let storage: Map<string, string>;
let append: ReturnType<typeof vi.fn>;
let browser: Record<string, unknown>;

beforeEach(() => {
  vi.resetModules();
  url = new URL("https://consulta-magna.vercel.app/");
  storage = new Map();
  append = vi.fn();
  browser = {
    get location() { return url; },
    history: { state: {}, replaceState: (_s: unknown, _t: unknown, href: string) => { url = new URL(href); } },
    localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, val: string) => storage.set(key, val) },
  };
  vi.stubGlobal("window", browser);
  vi.stubGlobal("document", { createElement: () => ({}), head: { appendChild: append }, cookie: "" });
  vi.stubGlobal("sessionStorage", { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, val: string) => storage.set(key, val), removeItem: (key: string) => storage.delete(key) });
});

afterEach(() => vi.unstubAllGlobals());

const queue = () => (browser.fbq as { queue: unknown[][] } | undefined)?.queue ?? [];

describe("Meta Pixel com consentimento", () => {
  it("não carrega script nem envia eventos antes de aceitar ou depois de recusar", async () => {
    const pixel = await import("@/lib/meta-pixel");
    pixel.syncMetaPage();
    pixel.trackMetaEvent("Lead");
    pixel.setMarketingConsent("declined");
    pixel.syncMetaPage();
    expect(append).not.toHaveBeenCalled();
    expect(queue()).toEqual([]);
  });

  it("limpa parâmetros antes da inicialização, desabilita autoConfig e usa ID correto", async () => {
    url = new URL("https://consulta-magna.vercel.app/?nome=Teste&fbclid=abc123456789");
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    pixel.syncMetaPage();
    expect(url.search).toBe("?fbclid=abc123456789");
    expect(append).toHaveBeenCalledTimes(1);
    expect(queue()).toEqual([
      ["set", "autoConfig", false, "1174743868590278"],
      ["consent", "grant"],
      ["init", "1174743868590278"],
      ["track", "PageView"],
    ]);
  });

  it("espera remoção da placa em um link legado antes de iniciar", async () => {
    url = new URL("https://consulta-magna.vercel.app/cotacao?placa=ABC1D23");
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    expect(append).not.toHaveBeenCalled();
    url = new URL("https://consulta-magna.vercel.app/cotacao");
    pixel.syncMetaPage();
    expect(queue()).toContainEqual(["trackCustom", "StartQuote"]);
  });

  it("conta navegação e conversões sem parâmetros pessoais e sem duplicar", async () => {
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    url = new URL("https://consulta-magna.vercel.app/cotacao?modo=manual");
    pixel.syncMetaPage();
    pixel.syncMetaPage();
    pixel.trackMetaEvent("QuoteCompleted");
    pixel.trackMetaEvent("QuoteCompleted");
    pixel.trackMetaEvent("Lead");
    pixel.trackMetaEvent("Lead");
    pixel.trackMetaEvent("WhatsAppClick");
    expect(queue().slice(4)).toEqual([
      ["track", "PageView"], ["trackCustom", "StartQuote"], ["trackCustom", "QuoteCompleted"],
      ["track", "Lead"], ["trackCustom", "WhatsAppClick"],
    ]);
    pixel.setMarketingConsent("declined");
    pixel.trackMetaEvent("WhatsAppClick");
    expect(queue().at(-1)).toEqual(["consent", "revoke"]);
  });
  it("registra a intenção antes da navegação e evita repetição ao entrar na cotação", async () => {
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    pixel.trackMetaEvent("StartQuote");
    pixel.trackMetaEvent("StartQuote");
    url = new URL("https://consulta-magna.vercel.app/cotacao/?modo=manual");
    pixel.syncMetaPage();
    pixel.trackMetaEvent("StartQuote");
    expect(url.pathname).toBe("/cotacao");
    expect(queue().slice(4)).toEqual([
      ["trackCustom", "StartQuote"], ["track", "PageView"],
    ]);
  });

  it("permite uma nova cotação no mesmo wizard sem duplicar eventos da anterior", async () => {
    url = new URL("https://consulta-magna.vercel.app/cotacao");
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    pixel.trackMetaEvent("QuoteCompleted");
    pixel.trackMetaEvent("Lead");
    pixel.restartMetaQuote();
    pixel.trackMetaEvent("QuoteCompleted");
    pixel.trackMetaEvent("Lead");
    expect(queue().slice(4)).toEqual([
      ["trackCustom", "StartQuote"], ["trackCustom", "QuoteCompleted"], ["track", "Lead"],
      ["trackCustom", "StartQuote"], ["trackCustom", "QuoteCompleted"], ["track", "Lead"],
    ]);
  });

});

describe("transferência local da placa", () => {
  it("distingue uma nova busca manual de uma recarga sem apagar a seleção", async () => {
    const transfer = await import("@/lib/placa-inicial");
    transfer.guardarPlacaInicial("");
    expect(transfer.consumirEntradaInicial()).toEqual({ placa: "", novaEntrada: true });
    expect(transfer.consumirEntradaInicial()).toEqual({ placa: "", novaEntrada: false });
  });

  it("consome placa válida uma única vez sem usar URL", async () => {
    const transfer = await import("@/lib/placa-inicial");
    transfer.guardarPlacaInicial("ABC-1D23");
    expect(transfer.consumirEntradaInicial()).toEqual({ placa: "ABC1D23", novaEntrada: true });
    expect(transfer.consumirEntradaInicial()).toEqual({ placa: "", novaEntrada: false });
    expect(url.search).toBe("");
  });
});

describe("links de campanha por veículo", () => {
  it("mantém a categoria da moto e o destino de vistoria sem dados pessoais", async () => {
    url = new URL("https://www.vempramagna.com.br/?tipo=moto&nome=Teste#vistoria");
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    expect(url.search + url.hash).toBe("?veiculo=moto#vistoria");
    expect(queue().filter(event => event[1] === "PageView")).toHaveLength(1);
  });
  it("ignora tipos de veículo fora da lista permitida", async () => {
    url = new URL("https://www.vempramagna.com.br/?veiculo=desconhecido");
    const pixel = await import("@/lib/meta-pixel");
    pixel.setMarketingConsent("accepted");
    expect(url.search).toBe("");
  });
});
