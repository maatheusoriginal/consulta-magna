import { NextResponse } from "next/server";
import { reconstruirCotacao } from "@/lib/cotacao-servidor";
import { aplicarRateLimit, REGRAS } from "@/lib/rate-limit";

/** Prévia sem cadastro obrigatório nem persistência de dados pessoais. */
export async function POST(request: Request) {
  const limite = await aplicarRateLimit(request, REGRAS.lead);
  if (limite) return limite;
  let bruto: unknown;
  try { bruto = await request.json(); } catch {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }
  const resultado = await reconstruirCotacao(bruto, true);
  if (!resultado.ok) return NextResponse.json({ erro: resultado.erro }, { status: resultado.status });
  return NextResponse.json({ snapshot: resultado.snapshot }, { headers: { "Cache-Control": "no-store" } });
}
