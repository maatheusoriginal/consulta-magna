import { isPlacaValida, normalizePlaca } from "@/lib/format";

const CHAVE = "vempramagna:placa-inicial";
let pendente = "";

export function guardarPlacaInicial(value: string) {
  pendente = isPlacaValida(value) ? normalizePlaca(value) : "";
  try { sessionStorage.setItem(CHAVE, pendente); } catch { /* memória da navegação */ }
}

export function consumirPlacaInicial(): string {
  let value = pendente;
  pendente = "";
  try {
    value ||= sessionStorage.getItem(CHAVE) ?? "";
    sessionStorage.removeItem(CHAVE);
  } catch { /* memória da navegação */ }
  return isPlacaValida(value) ? normalizePlaca(value) : "";
}
