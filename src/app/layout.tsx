import type { Metadata, Viewport } from "next";

import "@fontsource-variable/manrope";
import "./globals.css";
import "./magna.css";

export const metadata: Metadata = {
  icons: { icon: "/magna.webp" },
  title: "Vem Pra Magna | Simule sua proteção veicular",
  description:
    "Consulte seu veículo na tabela FIPE, conte o que é importante para você e receba uma recomendação de plano de proteção veicular em poucos minutos.",
  openGraph: {
    title: "Vem Pra Magna | Simule sua proteção veicular",
    description:
      "Cotação de proteção veicular personalizada, com valores da tabela FIPE e comparação transparente entre planos.",
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0d10",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" >
      <body className="min-h-dvh bg-bg-primary font-sans">{children}</body>
    </html>
  );
}
