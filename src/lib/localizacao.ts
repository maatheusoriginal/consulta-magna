import type { Cambio } from "./types";

export const UFS: readonly string[] = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR",
  "PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

/** Só preenche o câmbio quando a descrição da versão FIPE contém indicação clara. */
export function inferirCambio(modelo: string): Cambio | null {
  const texto = modelo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  if (/\b(?:AUT(?:OMATIC[OA]|OM)?|AT[4-9]?|CVT|DCT|DSG|TIPTRONIC)\b/.test(texto)) return "automatico";
  if (/\b(?:MEC(?:ANIC[OA])?|MANUAL|MT[4-9]?)\b/.test(texto)) return "manual";
  return null;
}

export const CAMBIO_LABEL: Record<Cambio, string> = {
  automatico: "Automático",
  manual: "Manual",
  "nao-informado": "A confirmar",
};
