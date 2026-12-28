import { NextResponse } from "next/server";

import { tratarErro, erro } from "@/lib/api";
import { REGRAS, aplicarRateLimit } from "@/lib/rate-limit";
import { isTipoVeiculo, listarModelos } from "@/lib/fipe";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limite = await aplicarRateLimit(request, REGRAS.fipe);
  if (limite) return limite;

  const params = new URL(request.url).searchParams;
  const tipo = params.get("tipo") ?? "carros";
  const marca = params.get("marca");

  if (!isTipoVeiculo(tipo)) return erro("Tipo de veículo inválido.");
  if (!marca) return erro("Informe a marca.");

  try {
    return NextResponse.json({ modelos: await listarModelos(tipo, marca) });
  } catch (e) {
    return tratarErro(e);
  }
}
