import { isPlacaValida, normalizePlaca } from "@/lib/format";

const CHAVE = "vempramagna:placa-inicial";
let pendente: string | null = null;

export function guardarPlacaInicial(value: string) {
  pendente = isPlacaValida(value) ? normalizePlaca(value) : "";
  try { sessionStorage.setItem(CHAVE, pendente); } catch { /* memória da navegação */ }
}

// String vazia indica uma nova busca por modelo. Null é uma recarga ou um link direto.
export function consumirEntradaInicial() {
  let value = pendente;
  pendente = null;
  try {
    value ??= sessionStorage.getItem(CHAVE);
    sessionStorage.removeItem(CHAVE);
  } catch { /* memória da navegação */ }
  return {
    placa: value && isPlacaValida(value) ? normalizePlaca(value) : "",
    novaEntrada: value != null,
  };
}
