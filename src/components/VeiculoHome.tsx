"use client";

import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";

const ContextoVeiculo = createContext<{
  moto: boolean;
  selecionar: (moto: boolean) => void;
} | null>(null);

export function VeiculoHome({ motoInicial, children }: { motoInicial: boolean; children: ReactNode }) {
  const [moto, setMoto] = useState(motoInicial);

  function selecionar(proxima: boolean) {
    if (moto === proxima) return;
    setMoto(proxima);
    // Mantém a escolha em recargas e links compartilhados, sem incluir a placa.
    const url = new URL(window.location.href);
    url.searchParams.delete("tipo");
    url.searchParams.delete("placa");
    url.searchParams.set("veiculo", proxima ? "moto" : "carro");
    window.history.replaceState(null, "", url);
  }

  return <ContextoVeiculo.Provider value={{ moto, selecionar }}>{children}</ContextoVeiculo.Provider>;
}

export function useVeiculoHome() {
  const contexto = useContext(ContextoVeiculo);
  if (!contexto) throw new Error("Seletor de veículo fora da página inicial.");
  return contexto;
}

export function FotoVistoria() {
  const { moto } = useVeiculoHome();
  return <Image src={moto ? "/hero-moto.webp" : "/hero-veiculo.webp"} width={320} height={180} unoptimized alt="" />;
}

export function SomenteCarro({ children }: { children: ReactNode }) {
  return useVeiculoHome().moto ? null : children;
}
