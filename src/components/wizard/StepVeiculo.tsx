"use client";

import {
  ArrowRight,
  Motorbike,
  Car,
  CircleAlert,
  CircleCheck,
  Loader2,
  PenLine,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { SelectionCard } from "@/components/SelectionCard";
import { Select } from "@/components/Select";
import { getJson } from "@/lib/client-api";
import { formatBRL, formatPlaca, isPlacaValida, normalizePlaca, titleCase } from "@/lib/format";
import type { FipeItem, FipeVeiculo, TipoVeiculo } from "@/lib/types";
import { pricingProvider } from "@/lib/pricing";
import { categoriaDoTipo } from "@/lib/types";
import { useWizard } from "@/lib/wizard";

interface RespostaPlaca {
  configurado: boolean;
  dados?: { marca?: string; modelo?: string; ano?: number };
  /** `true` quando o provedor não informou a categoria e precisamos perguntar. */
  precisaTipoVeiculo?: boolean;
  /** Versões compatíveis. A escolha é sempre do usuário — nunca automática. */
  candidatos: FipeVeiculo[];
}

const TIPOS: Array<{ id: TipoVeiculo; label: string }> = [
  { id: "carros", label: "Carro" },
  { id: "motos", label: "Moto" },
  { id: "caminhoes", label: "Caminhão" },
];

/** Categorias oferecidas quando a placa não informou o tipo do veículo. */
const TIPOS_PLACA = [
  { id: "carros" as const, label: "Carro", texto: "Automóvel de passeio", icone: Car },
  { id: "motos" as const, label: "Moto", texto: "Motocicleta ou ciclomotor", icone: Motorbike },
];

export function StepVeiculo({
  placaInicial = "",
  modoInicial = "placa",
  tipoInicial = "carros",
}: {
  placaInicial?: string;
  tipoInicial?: TipoVeiculo;
  modoInicial?: "placa" | "manual";
}) {
  const { veiculo, placa: placaSalva, semPrecificacao, setVeiculo, setPlaca, irPara } = useWizard();

  const [modo, setModo] = useState<"placa" | "manual">(modoInicial);
  const [placa, setPlacaLocal] = useState(normalizePlaca(placaInicial || placaSalva));
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [consultando, setConsultando] = useState(false);

  const [tipo, setTipo] = useState<TipoVeiculo>(tipoInicial);
  const [marcas, setMarcas] = useState<FipeItem[]>([]);
  const [modelos, setModelos] = useState<FipeItem[]>([]);
  const [anos, setAnos] = useState<FipeItem[]>([]);
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [carregando, setCarregando] = useState<"marcas" | "modelos" | "anos" | null>(null);
  const [candidatos, setCandidatos] = useState<FipeVeiculo[]>([]);
  const [perguntarTipo, setPerguntarTipo] = useState(false);

  const buscarPreco = useCallback(
    async (t: TipoVeiculo, ma: string, mo: string, an: string) => {
      setConsultando(true);
      setErro(null);
      try {
        const { veiculo: encontrado } = await getJson<{ veiculo: FipeVeiculo }>(
          `/api/fipe/preco?tipo=${t}&marca=${ma}&modelo=${mo}&ano=${an}`,
        );
        setVeiculo({ ...encontrado, placa: placa || undefined });
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível consultar a tabela FIPE.");
      } finally {
        setConsultando(false);
      }
    },
    [placa, setVeiculo],
  );

  // Carrega as marcas assim que a busca manual é aberta (ou o tipo muda).
  useEffect(() => {
    if (modo !== "manual") return;
    const controlador = new AbortController();

    setCarregando("marcas");
    setMarcas([]);
    setModelos([]);
    setAnos([]);
    setMarca("");
    setModelo("");
    setAno("");

    getJson<{ marcas: FipeItem[] }>(`/api/fipe/marcas?tipo=${tipo}`, controlador.signal)
      .then((r) => setMarcas(r.marcas))
      .catch((e: unknown) => {
        if (controlador.signal.aborted) return;
        setErro(e instanceof Error ? e.message : "Não foi possível carregar as marcas.");
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCarregando(null);
      });

    return () => controlador.abort();
  }, [modo, tipo]);

  async function selecionarMarca(codigo: string) {
    setMarca(codigo);
    setModelo("");
    setAno("");
    setModelos([]);
    setAnos([]);
    if (!codigo) return;

    setCarregando("modelos");
    try {
      const r = await getJson<{ modelos: FipeItem[] }>(
        `/api/fipe/modelos?tipo=${tipo}&marca=${codigo}`,
      );
      setModelos(r.modelos);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar os modelos.");
    } finally {
      setCarregando(null);
    }
  }

  async function selecionarModelo(codigo: string) {
    setModelo(codigo);
    setAno("");
    setAnos([]);
    if (!codigo) return;

    setCarregando("anos");
    try {
      const r = await getJson<{ anos: FipeItem[] }>(
        `/api/fipe/anos?tipo=${tipo}&marca=${marca}&modelo=${codigo}`,
      );
      setAnos(r.anos);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar os anos.");
    } finally {
      setCarregando(null);
    }
  }

  async function selecionarAno(codigo: string) {
    setAno(codigo);
    if (codigo) await buscarPreco(tipo, marca, modelo, codigo);
  }

  const buscarPorPlaca = useCallback(async (tipoInformado?: TipoVeiculo) => {
    if (consultando) return;
    setErro(null);
    setAviso(null);
    setCandidatos([]);
    setConsultando(true);

    try {
      const query = new URLSearchParams({ placa: normalizePlaca(placa) });
      if (tipoInformado) query.set("tipo", tipoInformado);
      const resposta = await getJson<RespostaPlaca>(`/api/placa?${query}`);

      if (!resposta.configurado) {
        setAviso(
          "A consulta automática por placa não está disponível. Selecione marca, modelo e ano — o valor FIPE é buscado na hora.",
        );
        setPerguntarTipo(false);
        setModo("manual");
        return;
      }

      // Sem categoria não pesquisamos: uma moto não pode ser procurada na
      // tabela de carros. Perguntamos ao cliente antes de qualquer busca.
      if (resposta.precisaTipoVeiculo) {
        setPerguntarTipo(true);
        return;
      }

      // A correspondência com a FIPE é aproximada: quem confirma a versão é o
      // usuário. Nunca avançamos direto para uma FIPE escolhida por nós.
      setPerguntarTipo(false);
      if (resposta.candidatos.length > 0) {
        setCandidatos(resposta.candidatos);
        return;
      }

      setAviso(
        resposta.dados
          ? `Encontramos ${[resposta.dados.marca, resposta.dados.modelo].filter(Boolean).join(" ") || "o veículo"}, mas não conseguimos identificar a versão na tabela FIPE. Selecione marca, modelo e ano.`
          : "Não foi possível localizar o veículo pela placa agora. Você pode continuar a simulação por marca, modelo e ano.",
      );
      setModo("manual");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível consultar a placa.");
    } finally {
      setConsultando(false);
    }
  }, [consultando, placa]);

  const jaConsultou = useRef(false);
  useEffect(() => {
    if (jaConsultou.current || !placaInicial || modo !== "placa" || veiculo) return;
    jaConsultou.current = true;
    void buscarPorPlaca();
  }, [placaInicial, modo, veiculo, buscarPorPlaca]);

  async function consultarPlaca(evento: React.FormEvent) {
    evento.preventDefault();

    if (!isPlacaValida(placa)) {
      setErro("Informe uma placa válida (ABC1234 ou ABC1D23).");
      return;
    }

    // A placa fica guardada no wizard desde já e acompanha toda a cotação.
    setPlaca(placa);
    await buscarPorPlaca();
  }

  if (consultando && modo === "placa") {
    return <div className="plate-search" role="status" aria-live="polite">
      <div className="plate scanning"><span>BRASIL</span><b>{placa}</b></div>
      <h1>Consultando sua placa…</h1>
      <p>Buscando versões compatíveis na tabela FIPE.</p>
    </div>;
  }

  // -------------------------------------------- categoria não informada pela placa
  if (!veiculo && perguntarTipo) {
    return (
      <div className="animate-fade-in-up space-y-6">
        <header>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-subtle px-3 py-1.5 text-xs font-semibold text-primary">
            <CircleCheck size={14} strokeWidth={2} aria-hidden />
            Placa {formatPlaca(placa)}
          </span>
          <h1 className="mt-4 text-[28px] font-bold leading-tight md:text-[36px]">
            Que tipo de veículo é?
          </h1>
          <p className="mt-2 text-base text-text-secondary">
            A consulta da placa não informou a categoria. Precisamos dela para procurar o veículo
            na tabela certa.
          </p>
        </header>

        <div role="radiogroup" aria-label="Tipo de veículo" className="grid gap-3 sm:grid-cols-2">
          {TIPOS_PLACA.map((item) => (
            <SelectionCard
              key={item.id}
              selecionado={false}
              onSelect={() => {
                setTipo(item.id);
                setPerguntarTipo(false);
                void buscarPorPlaca(item.id);
              }}
              ariaLabel={item.label}
            >
              <item.icone size={22} strokeWidth={1.8} aria-hidden className="text-text-secondary" />
              <p className="mt-3 pr-8 text-base font-semibold">{item.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">{item.texto}</p>
            </SelectionCard>
          ))}
        </div>

        {consultando ? (
          <p className="flex items-center gap-2 text-sm text-text-secondary">
            <Loader2 size={16} className="animate-spin" aria-hidden />
            Consultando a tabela FIPE…
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => {
            setPerguntarTipo(false);
            setModo("manual");
          }}
          className="btn-ghost w-full"
        >
          <Search size={16} strokeWidth={1.8} aria-hidden />
          Prefiro buscar por marca e modelo
        </button>
      </div>
    );
  }

  // ------------------------------------------------ confirmação da versão FIPE
  if (!veiculo && candidatos.length > 0) {
    return (
      <div className="animate-fade-in-up space-y-6">
        <header>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-subtle px-3 py-1.5 text-xs font-semibold text-primary">
            <CircleCheck size={14} strokeWidth={2} aria-hidden />
            Placa {formatPlaca(placa)}
          </span>
          <h1 className="mt-4 text-[28px] font-bold leading-tight md:text-[36px]">
            {candidatos.length === 1 ? "Confirme a versão do veículo" : "Selecione a versão correta"}
          </h1>
          <p className="mt-2 text-base text-text-secondary">
            {candidatos.length === 1
              ? "Encontramos uma versão compatível. Confirme se é a versão correta do seu veículo."
              : "Encontramos mais de uma versão compatível. Confirme qual é a do seu veículo."}
          </p>
        </header>

        <div role="radiogroup" aria-label="Versões compatíveis" className="space-y-3">
          {candidatos.map((candidato) => (
            <SelectionCard
              key={`${candidato.modeloCodigo}-${candidato.anoCodigo}`}
              selecionado={false}
              onSelect={() => {
                setVeiculo({...candidato, placa});
                const ids = pricingProvider.getAvailablePlanIds(categoriaDoTipo(candidato.tipo), candidato);
                irPara(ids.length ? "perfil" : "plano");
              }}
              ariaLabel={`${candidato.marca} ${candidato.modelo}, ${candidato.anoModelo}, FIPE ${formatBRL(candidato.valor)}`}
            >
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-text-muted">
                {candidato.marca}
              </p>
              <p className="mt-1 pr-8 text-base font-semibold leading-snug">{candidato.modelo}</p>
              <p className="mt-1 text-sm text-text-secondary">
                {candidato.anoModelo} · {titleCase(candidato.combustivel)}
              </p>
              <p className="mt-3 text-sm font-bold">
                FIPE {formatBRL(candidato.valor)}
                <span className="ml-2 text-xs font-normal text-text-muted">
                  Cód. {candidato.codigoFipe}
                </span>
              </p>
            </SelectionCard>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setCandidatos([]);
            setModo("manual");
          }}
          className="btn-ghost w-full"
        >
          <Search size={16} strokeWidth={1.8} aria-hidden />
          Nenhuma dessas? Buscar por marca e modelo
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------- resultado
  if (veiculo) {
    return (
      <div className="animate-fade-in-up space-y-6">
        <header>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-subtle px-3 py-1.5 text-xs font-semibold text-primary">
            <CircleCheck size={14} strokeWidth={2} aria-hidden />
            Consulta concluída
          </span>
          <h1 className="mt-4 text-[28px] font-bold leading-tight md:text-[36px]">
            Identificamos o seu veículo
          </h1>
          <p className="mt-2 text-base text-text-secondary">
            Confira os dados de referência da tabela FIPE para continuar.
          </p>
        </header>

        <article className="rounded-card-xl border border-border-subtle bg-white p-6 shadow-card-elevated">
          {veiculo.placa ? (
            <p className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-primary">
              <CircleCheck size={14} strokeWidth={2} aria-hidden />
              Placa {formatPlaca(veiculo.placa)}
            </p>
          ) : null}

          <p className="text-xs font-bold uppercase tracking-[0.12em] text-text-muted">
            {veiculo.marca}
          </p>
          <h2 className="mt-1 text-2xl font-bold leading-tight md:text-[28px]">{veiculo.modelo}</h2>
          <p className="mt-2 text-sm text-text-secondary">
            {veiculo.anoModelo} · {titleCase(veiculo.combustivel)}
          </p>

          <div className="mt-6 rounded-card-lg bg-bg-secondary p-5">
            <p className="text-sm font-medium text-text-secondary">Valor de referência FIPE</p>
            <p className="mt-1 text-[34px] font-extrabold leading-none tracking-[-0.03em]">
              {formatBRL(veiculo.valor)}
            </p>
            <p className="mt-3 text-xs text-text-muted">
              Cód. FIPE: {veiculo.codigoFipe}
              {veiculo.mesReferencia ? ` · Referência ${veiculo.mesReferencia}` : ""}
            </p>
          </div>
        </article>

        <div className="space-y-3">
          <button
            type="button"
            // Veículo sem precificação automática não passa pelo questionário:
            // vai direto para a explicação e a captura do lead.
            onClick={() => irPara(semPrecificacao ? "plano" : "perfil")}
            className="btn-primary"
          >
            Confirmar e continuar
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => {
              setVeiculo(null);
              setCandidatos([]);
              setAviso(null);
              setErro(null);
            }}
            className="btn-ghost w-full"
          >
            <PenLine size={16} strokeWidth={1.8} aria-hidden />
            Não é este veículo? Consultar novamente
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ consulta
  return (
    <div className="animate-fade-in-up space-y-6">
      <header>
        <h1 className="text-[28px] font-bold leading-tight md:text-[36px]">
          Vamos identificar o seu veículo
        </h1>
        <p className="mt-2 text-base text-text-secondary">
          Consultamos o valor de referência FIPE para calcular a sua proteção.
        </p>
      </header>

      {aviso ? (
        <div className="aviso">
          <CircleAlert size={18} strokeWidth={1.8} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          <p>{aviso}</p>
        </div>
      ) : null}

      {modo === "placa" ? (
        <form onSubmit={consultarPlaca} noValidate className="space-y-5">
          <div>
            <label htmlFor="placa" className="field-label">
              Placa do veículo
            </label>
            <div className="flex items-stretch overflow-hidden rounded-input border border-border-input focus-within:border-primary">
              <span className="flex w-14 shrink-0 items-center justify-center bg-[#1B3FAE] text-[10px] font-bold text-white">
                BR
              </span>
              <input
                id="placa"
                value={placa}
                onChange={(e) => {
                  setPlacaLocal(normalizePlaca(e.target.value));
                  setErro(null);
                }}
                placeholder="ABC1D23"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={10}
                aria-invalid={Boolean(erro)}
                className="h-14 w-full bg-white px-4 text-lg font-semibold tracking-[0.18em] placeholder:font-normal placeholder:tracking-normal placeholder:text-text-muted focus:outline-none"
              />
            </div>
            <p className="mt-2 text-xs text-text-muted">Padrão Mercosul ou Brasil — sem traços.</p>
          </div>

          {erro ? (
            <p className="flex items-center gap-1.5 text-sm text-primary" role="alert">
              <CircleAlert size={15} strokeWidth={1.8} aria-hidden />
              {erro}
            </p>
          ) : null}

          <button type="submit" disabled={consultando} className="btn-primary">
            {consultando ? (
              <>
                <Loader2 size={18} className="animate-spin" aria-hidden />
                Consultando…
              </>
            ) : (
              <>
                Consultar veículo
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setModo("manual");
              setErro(null);
              setAviso(null);
            }}
            className="btn-ghost w-full"
          >
            <Search size={16} strokeWidth={1.8} aria-hidden />
            Não sabe a placa? Consultar por marca e modelo
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="field-label">Tipo de veículo</p>
            <div role="radiogroup" aria-label="Tipo de veículo" className="flex gap-2">
              {TIPOS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={tipo === item.id}
                  onClick={() => setTipo(item.id)}
                  className={`flex-1 rounded-btn border px-1 py-3 text-sm transition-all duration-200 ${
                    tipo === item.id
                      ? "border-primary bg-red-subtle font-semibold text-primary"
                      : "border-border-subtle bg-white font-medium text-text-secondary hover:bg-bg-secondary"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <Select
            id="marca"
            label="Marca"
            valor={marca}
            opcoes={marcas}
            onChange={selecionarMarca}
            placeholder="Selecione a marca"
            carregando={carregando === "marcas"}
          />
          <Select
            id="modelo"
            label="Modelo"
            valor={modelo}
            opcoes={modelos}
            onChange={selecionarModelo}
            placeholder="Selecione o modelo"
            disabled={!marca}
            carregando={carregando === "modelos"}
          />
          <Select
            id="ano"
            label="Ano e combustível"
            valor={ano}
            opcoes={anos}
            onChange={selecionarAno}
            placeholder="Selecione o ano"
            disabled={!modelo}
            carregando={carregando === "anos"}
          />

          {erro ? (
            <p className="flex items-center gap-1.5 text-sm text-primary" role="alert">
              <CircleAlert size={15} strokeWidth={1.8} aria-hidden />
              {erro}
            </p>
          ) : null}

          {consultando ? (
            <p className="flex items-center gap-2 text-sm text-text-secondary">
              <Loader2 size={16} className="animate-spin" aria-hidden />
              Consultando a tabela FIPE…
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => {
              setModo("placa");
              setErro(null);
              setAviso(null);
            }}
            className="btn-ghost w-full"
          >
            <Car size={16} strokeWidth={1.8} aria-hidden />
            Prefiro consultar pela placa
          </button>
        </div>
      )}
    </div>
  );
}
