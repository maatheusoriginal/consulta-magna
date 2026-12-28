import type { NextConfig } from "next";

// Aviso de build: em produção os leads precisam de uma persistência real.
if (process.env.NODE_ENV === "production" && !process.env.LEAD_WEBHOOK_URL?.trim()) {
  console.warn(
    "\n[build] ATENÇÃO: LEAD_WEBHOOK_URL não está configurada.\n" +
      "        O endpoint legado /api/lead não persistirá dados — o ConsoleLeadRepository apenas\n" +
      "        registra um resumo no log do servidor. Configure uma persistência\n" +
      "        real se quiser usar o endpoint legado. A prévia via WhatsApp não depende desse webhook.\n",
  );
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};

export default nextConfig;
