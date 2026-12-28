import "server-only";

import { unstable_cache } from "next/cache";

import { consultarPreco, listarAnos, listarMarcas, listarModelos } from "./fipe";
import { normalizePlaca } from "./format";
import type { FipeItem, FipeVeiculo, TipoVeiculo } from "./types";

/**
 * Consulta de placa: API Placas legada (token somente no servidor) ou
 * provedor genérico. O valor FIPE é sempre confirmado pela fonte FIPE.
 */
/** Quantidade máxima de versões oferecidas para o usuário escolher. */
const MAX_CANDIDATOS = 8;

export interface DadosPlaca {
  placa: string;
  marca?: string;
  modelo?: string;
  ano?: number;
  combustivel?: string;
  /** Categoria informada pelo provedor, já normalizada. */
  tipo?: TipoVeiculo;
}

interface ReferenciaFipe {
  tipo: TipoVeiculo;
  marca: string;
  modelo: string;
  codigoFipe: string;
  ano: number;
  score: number;
}

interface DadosProvedor extends DadosPlaca {
  referencias?: ReferenciaFipe[];
}

export interface ResultadoPlaca {
  configurado: boolean;
  dados?: DadosPlaca;
  /**
   * `true` quando nem o provedor nem quem chamou informaram a categoria do
   * veículo. A interface precisa perguntar antes de buscar na FIPE — assumir
   * "carros" faria uma moto ser pesquisada na tabela de carros.
   */
  precisaTipoVeiculo?: boolean;
  /** Versões compatíveis. A escolha é sempre do usuário — nunca automática. */
  candidatos: FipeVeiculo[];
}

/**
 * Normaliza a categoria devolvida pelo provedor de placa para o vocabulário da
 * FIPE. Devolve `undefined` quando não reconhece — nunca chuta "carros".
 */
export function normalizarTipoVeiculoPlaca(valor: unknown): TipoVeiculo | undefined {
  if (valor === null || valor === undefined) return undefined;

  const texto = String(valor)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  if (!texto) return undefined;

  const CARROS = ["CARRO", "CARROS", "AUTOMOVEL", "AUTOMOVEIS", "AUTO", "CAR", "PASSEIO", "PICAPE", "CAMINHONETE", "CAMIONETA", "UTILITARIO", "SUV", "1"];
  const MOTOS = [
    "MOTO",
    "MOTOS",
    "MOTOCICLETA",
    "MOTOCICLO",
    "MOTORCYCLE",
    "CICLOMOTOR",
    "TRICICLO",
    "2",
  ];
  const CAMINHOES = [
    "CAMINHAO",
    "CAMINHOES",
    "TRUCK",
    "CAMINHAOTRATOR",
    "ONIBUS",
    "MICROONIBUS",
    "3",
  ];

  if (CARROS.includes(texto)) return "carros";
  if (MOTOS.includes(texto)) return "motos";
  if (CAMINHOES.includes(texto)) return "caminhoes";
  return undefined;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Fração dos termos de `alvo` presentes em `candidato` (0 a 1). */
function pontuar(alvo: string, candidato: string): number {
  const termosAlvo = normalizarTexto(alvo).split(" ").filter(Boolean);
  const termosCandidato = new Set(normalizarTexto(candidato).split(" ").filter(Boolean));
  if (termosAlvo.length === 0) return 0;

  let acertos = 0;
  for (const termo of termosAlvo) {
    if (termosCandidato.has(termo)) acertos += 1;
  }
  return acertos / termosAlvo.length;
}

function ordenarPorAderencia(alvo: string | undefined, itens: FipeItem[]): FipeItem[] {
  if (!alvo) return [];
  return itens
    .map((item) => ({ item, nota: pontuar(alvo, item.nome) }))
    .filter(({ nota }) => nota > 0)
    .sort((a, b) => b.nota - a.nota)
    .map(({ item }) => item);
}

function registro(valor: unknown): Record<string, unknown> {
  return valor && typeof valor === "object" && !Array.isArray(valor)
    ? valor as Record<string, unknown> : {};
}

function texto(...valores: unknown[]): string | undefined {
  for (const valor of valores) {
    if (typeof valor === "string" && valor.trim()) return valor.trim().slice(0, 160);
    if (typeof valor === "number" && Number.isFinite(valor)) return String(valor);
  }
  return undefined;
}

function anoValido(...valores: unknown[]): number | undefined {
  for (const valor of valores) {
    const ano = Number(texto(valor));
    if (Number.isInteger(ano) && ano > 1900 && ano <= new Date().getFullYear() + 2) return ano;
  }
  return undefined;
}

function normalizarApiPlacas(placa: string, resposta: unknown): DadosProvedor {
  const bruto = registro(resposta);
  const extra = registro(bruto.extra);
  const fipe = registro(bruto.fipe);
  const linhas = Array.isArray(fipe.dados) ? fipe.dados.map(registro) : [];
  const ano = anoValido(bruto.anoModelo, extra.ano_modelo, bruto.ano_modelo, bruto.ano);
  const referencias = linhas.flatMap((item): ReferenciaFipe[] => {
    const tipo = normalizarTipoVeiculoPlaca(item.tipo_modelo);
    const marca = texto(item.codigo_marca);
    const modelo = texto(item.codigo_modelo);
    const codigoFipe = texto(item.codigo_fipe);
    const anoRef = anoValido(item.ano_modelo);
    if (!tipo || !marca || !/^\d+$/.test(marca) || !modelo || !/^\d+$/.test(modelo) ||
        !codigoFipe || !/^\d{6}-\d$/.test(codigoFipe) || !anoRef ||
        (ano && anoRef !== ano)) return [];
    return [{ tipo, marca, modelo, codigoFipe, ano: anoRef, score: Number(item.score) || 0 }];
  }).sort((a, b) => b.score - a.score).slice(0, MAX_CANDIDATOS);
  const tipos = new Set(referencias.map((r) => r.tipo));
  const anos = new Set(referencias.map((r) => r.ano));
  const dados: DadosProvedor = {
    placa,
    marca: texto(bruto.MARCA, bruto.marca, linhas[0]?.texto_marca),
    modelo: texto(bruto.MODELO, bruto.modelo, bruto.SUBMODELO, linhas[0]?.texto_modelo),
    ano: ano ?? (anos.size === 1 ? referencias[0].ano : undefined),
    combustivel: texto(extra.combustivel, bruto.combustivel),
    tipo: normalizarTipoVeiculoPlaca(extra.tipo_veiculo) ??
      normalizarTipoVeiculoPlaca(extra.segmento) ??
      (tipos.size === 1 ? referencias[0].tipo : undefined),
    referencias,
  };
  if (!dados.marca && !dados.modelo && !referencias.length) throw new Error("Consulta sem dados.");
  return dados;
}

async function consultarApiPlacasLegada(placa: string): Promise<DadosProvedor> {
  const token = process.env.API_PLACAS_TOKEN?.trim();
  if (!token) throw new Error("Provedor indisponível.");
  try {
    // Não armazenar a resposta bruta nem a URL que contém o token.
    const resposta = await fetch(
      `https://wdapi2.com.br/consulta/${encodeURIComponent(placa)}/${encodeURIComponent(token)}`,
      { headers: { Accept: "application/json" }, cache: "no-store", redirect: "error",
        signal: AbortSignal.timeout(12_000) },
    );
    if (!resposta.ok) throw new Error("Consulta indisponível.");
    return normalizarApiPlacas(placa, await resposta.json());
  } catch {
    // Não propagar erros que possam conter a URL autenticada.
    throw new Error("Consulta de placa indisponível.");
  }
}

// Cache de sete dias somente dos campos normalizados, nunca do retorno bruto.
// A FIPE continua sendo consultada separadamente; seu preço não fica neste cache.
const consultarApiPlacasCache = unstable_cache(
  consultarApiPlacasLegada, ["api-placas-normal-v1"], { revalidate: 604800 },
);
const emAndamento = new Map<string, Promise<DadosProvedor>>();

async function consultarApiPlacas(placa: string): Promise<DadosProvedor> {
  const pendente = emAndamento.get(placa);
  if (pendente) return pendente;
  const consulta = (process.env.NODE_ENV === "production"
    ? consultarApiPlacasCache(placa)
    : consultarApiPlacasLegada(placa)).finally(() => emAndamento.delete(placa));
  emAndamento.set(placa, consulta);
  return consulta;
}

async function consultarProvedor(placa: string): Promise<DadosProvedor | null> {
  if (process.env.API_PLACAS_TOKEN?.trim()) return consultarApiPlacas(placa);
  const urlConfigurada = process.env.PLACA_API_URL;
  if (!urlConfigurada) return null;

  const headers: Record<string, string> = { Accept: "application/json" };
  const nomeHeader = process.env.PLACA_API_AUTH_HEADER;
  const valorHeader = process.env.PLACA_API_AUTH_VALUE;
  if (nomeHeader && valorHeader) headers[nomeHeader] = valorHeader;

  const resposta = await fetch(urlConfigurada.replace("{placa}", encodeURIComponent(placa)), {
    headers,
    signal: AbortSignal.timeout(15_000),
  });
  if (!resposta.ok) return null;

  const bruto = (await resposta.json()) as Record<string, unknown>;
  const texto = (chaves: string[]): string | undefined => {
    for (const chave of chaves) {
      const valor = bruto[chave];
      if (typeof valor === "string" && valor.trim()) return valor.trim();
    }
    return undefined;
  };

  const anoBruto =
    texto(["ano", "anoModelo", "ano_modelo"]) ?? String(bruto.ano ?? bruto.anoModelo ?? "");
  const ano = Number.parseInt(anoBruto, 10);

  const dados: DadosPlaca = {
    placa,
    marca: texto(["marca", "brand", "fabricante"]),
    modelo: texto(["modelo", "model"]),
    ano: Number.isFinite(ano) && ano > 1900 ? ano : undefined,
    combustivel: texto(["combustivel", "fuel"]),
    tipo: normalizarTipoVeiculoPlaca(
      bruto.tipoVeiculo ?? bruto.tipo ?? bruto.categoria ?? bruto.segmento ?? bruto.especie,
    ),
  };

  return dados.marca || dados.modelo ? dados : null;
}

/**
 * Monta a lista de versões da FIPE compatíveis com os dados da placa.
 *
 * Considera TODAS as entradas do ano informado — um mesmo ano pode ter Gasolina,
 * Flex e Diesel — e usa o combustível da placa apenas para priorizar, nunca para
 * decidir sozinho. Nenhuma mensalidade é calculada aqui.
 */
async function montarCandidatos(dados: DadosProvedor, tipo: TipoVeiculo): Promise<FipeVeiculo[]> {
  // Sem o ano não dá para apurar valor FIPE: a busca manual é o caminho.
  if (!dados.ano) return [];

  // Preferir os identificadores específicos do provedor e validar o código FIPE
  // no catálogo corrente. Nunca usar o preço informado pela API de placas.
  if (dados.referencias?.length) {
    const refs = dados.referencias.filter((r) => r.tipo === tipo && r.ano === dados.ano);
    const unicas = [...new Map(refs.map((r) => [`${r.marca}/${r.modelo}/${r.codigoFipe}`, r])).values()];
    const listas = await Promise.all(unicas.map(async (r) => {
      try {
        const anos = await listarAnos(tipo, r.marca, r.modelo);
        const doAno = anos.filter((a) => a.nome.startsWith(`${r.ano} `) || a.nome === String(r.ano));
        return await Promise.all(doAno.map(async (a) => {
          try {
            const v = await consultarPreco(tipo, r.marca, r.modelo, a.codigo);
            return v.codigoFipe === r.codigoFipe && v.anoModelo === r.ano ? v : null;
          } catch { return null; }
        }));
      } catch { return []; }
    }));
    const exatos = listas.flat().filter((v): v is FipeVeiculo => v !== null);
    if (exatos.length) return [...new Map(exatos.map((v) => [
      `${v.marcaCodigo}/${v.modeloCodigo}/${v.anoCodigo}`, v
    ])).values()].slice(0, MAX_CANDIDATOS).map((v) => ({ ...v, placa: dados.placa }));
  }

  const marcas = await listarMarcas(tipo);
  const marca = ordenarPorAderencia(dados.marca, marcas)[0];
  if (!marca) return [];

  const modelos = await listarModelos(tipo, marca.codigo);
  const compativeis = ordenarPorAderencia(dados.modelo, modelos).slice(0, MAX_CANDIDATOS);
  if (compativeis.length === 0) return [];

  const listas = await Promise.all(
    compativeis.map(async (modelo) => {
      try {
        const anos = await listarAnos(tipo, marca.codigo, modelo.codigo);
        // Todas as entradas daquele ano, não apenas a primeira.
        const doAno = anos.filter((a) => a.nome.startsWith(`${dados.ano} `) || a.nome === String(dados.ano));

        return await Promise.all(
          doAno.map(async (ano) => {
            try {
              return await consultarPreco(tipo, marca.codigo, modelo.codigo, ano.codigo);
            } catch {
              return null;
            }
          }),
        );
      } catch {
        // Uma versão que falhou não pode derrubar as demais.
        return [];
      }
    }),
  );

  const candidatos = listas.flat().filter((c): c is FipeVeiculo => c !== null);

  // O combustível da placa só prioriza a ordem; nada é descartado por causa dele.
  const alvoCombustivel = dados.combustivel ? normalizarTexto(dados.combustivel) : null;
  const ordenados = alvoCombustivel
    ? [...candidatos].sort(
        (a, b) =>
          pontuar(alvoCombustivel, b.combustivel) - pontuar(alvoCombustivel, a.combustivel),
      )
    : candidatos;

  return ordenados.slice(0, MAX_CANDIDATOS).map((c) => ({ ...c, placa: dados.placa }));
}

export async function consultarPlaca(
  placaBruta: string,
  tipoInformado?: TipoVeiculo,
): Promise<ResultadoPlaca> {
  const placa = normalizePlaca(placaBruta);
  let dados: DadosProvedor | null;
  try {
    dados = await consultarProvedor(placa);
  } catch {
    return { configurado: Boolean(process.env.API_PLACAS_TOKEN || process.env.PLACA_API_URL), candidatos: [] };
  }

  if (!dados) return { configurado: Boolean(process.env.API_PLACAS_TOKEN || process.env.PLACA_API_URL), candidatos: [] };
  // O navegador recebe apenas dados necessários à identificação.
  const publico: DadosPlaca = {
    placa: dados.placa, marca: dados.marca, modelo: dados.modelo,
    ano: dados.ano, combustivel: dados.combustivel, tipo: dados.tipo,
  };

  // Sem categoria conhecida não pesquisamos: a interface pergunta ao usuário.
  const tipo = tipoInformado ?? dados.tipo;
  if (!tipo) return { configurado: true, dados: publico, precisaTipoVeiculo: true, candidatos: [] };

  try {
    return { configurado: true, dados: publico, candidatos: await montarCandidatos(dados, tipo) };
  } catch {
    return { configurado: true, dados: publico, candidatos: [] };
  }
}
