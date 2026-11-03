"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  BedDouble,
  Bath,
  Car,
  Maximize,
  MapPin,
  Tag,
  Video,
  Play,
  X,
  Grid2x2,
  type LucideIcon,
  Wifi,
  Shield,
  Dumbbell,
  Trees,
  Waves,
  Flame,
  Zap,
  Droplets,
} from "lucide-react";
import type { Imovel } from "@/types";
import { formatBRL } from "@/lib/booking";
import { buildMediaItems } from "@/lib/media";
import {
  TIPO_LABEL,
  buildWhatsAppUrl,
  precoLabel,
  tipoNegocioLabel,
} from "@/lib/imovel";
import WhatsAppIcon from "./WhatsAppIcon";
import SecaoLink from "./SecaoLink";

const ICON_MAP: Record<string, LucideIcon> = {
  wifi: Wifi,
  shield: Shield,
  dumbbell: Dumbbell,
  trees: Trees,
  waves: Waves,
  flame: Flame,
  zap: Zap,
  droplets: Droplets,
  car: Car,
  tag: Tag,
};

/** Dado principal logo abaixo do título (quartos, banheiros, vagas, área). */
function Destaque({ icon: Icon, valor, label }: { icon: LucideIcon; valor: string; label: string }) {
  return (
    <div
      className="flex items-center gap-3 rounded-lg px-4 py-3"
      style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
    >
      <Icon size={22} className="shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
      <div className="leading-tight">
        <p className="font-bold text-[var(--color-text)]" style={{ fontSize: "var(--text-base)" }}>
          {valor}
        </p>
        <p className="text-[var(--color-text-muted)]" style={{ fontSize: "var(--text-xs)" }}>
          {label}
        </p>
      </div>
    </div>
  );
}

function Detalhe({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3" style={{ borderBottom: "1px solid var(--color-border)" }}>
      <dt className="text-[var(--color-text-muted)]" style={{ fontSize: "var(--text-sm)" }}>
        {label}
      </dt>
      <dd className="font-semibold text-[var(--color-text)]" style={{ fontSize: "var(--text-sm)" }}>
        {valor}
      </dd>
    </div>
  );
}

function SecaoTitulo({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="mb-5 flex items-center gap-3 font-bold uppercase text-[var(--color-text)]"
      style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", letterSpacing: "0.06em" }}
    >
      <span className="h-5 w-1 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
      {children}
    </h2>
  );
}

/** Classes (estáticas, para o Tailwind enxergar) de cada foto lateral do mosaico. */
function spanLateral(qtd: number, pos: number): string {
  if (qtd === 1) return "md:col-span-2 md:row-span-2";
  if (qtd === 2) return "md:col-span-2";
  if (qtd === 3 && pos === 0) return "md:col-span-2";
  return "";
}

function PrecoCard({ imovel }: { imovel: Imovel }) {
  const isVendaLocacao = imovel.transacao === "venda_locacao";
  const isLocacao = imovel.transacao === "locacao" || isVendaLocacao;

  return (
    <div
      className="rounded-xl p-7"
      style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}
    >
      <p className="text-[var(--color-text-faint)]" style={{ fontSize: "var(--text-xs)" }}>
        {precoLabel(imovel.transacao)}
      </p>
      <p
        className="text-[var(--color-primary)]"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(2.1rem, 4vw, 3rem)",
          fontWeight: 800,
          lineHeight: 1.05,
        }}
      >
        {formatBRL(imovel.preco)}
      </p>
      {isVendaLocacao && (imovel.precoLocacao ?? 0) > 0 && (
        <>
          <p className="text-[var(--color-text-faint)] mt-3" style={{ fontSize: "var(--text-xs)" }}>
            Valor de locação
          </p>
          <p className="text-sky-400" style={{ fontSize: "var(--text-lg)", fontWeight: 700 }}>
            {formatBRL(imovel.precoLocacao ?? 0)}
          </p>
        </>
      )}
      {isLocacao && imovel.condominio ? (
        <p className="text-[var(--color-text-faint)] mt-1" style={{ fontSize: "var(--text-xs)" }}>
          + {formatBRL(imovel.condominio)} cond.
        </p>
      ) : null}
      {imovel.precoNegociavel && (
        <p className="text-amber-400 mt-1 font-semibold" style={{ fontSize: "var(--text-xs)" }}>
          Preço negociável
        </p>
      )}

      <a
        href={buildWhatsAppUrl(imovel)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-md bg-[#25D366] px-6 py-5 font-bold uppercase text-white transition-colors hover:bg-[#1dba58]"
        style={{ fontSize: "var(--text-sm)", letterSpacing: "0.08em" }}
      >
        <WhatsAppIcon />
        Falar com o corretor
      </a>
      <p className="mt-3 text-center text-[var(--color-text-muted)]" style={{ fontSize: "var(--text-xs)" }}>
        Atendimento direto pelo WhatsApp
      </p>
      <p className="mt-1 text-center text-[var(--color-text-faint)]" style={{ fontSize: "var(--text-xs)" }}>
        Cód. {imovel.codigo}
      </p>
    </div>
  );
}

export default function ImovelDetalhe({ imovel }: { imovel: Imovel }) {
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);

  const isVenda = imovel.transacao === "venda";
  const isVendaLocacao = imovel.transacao === "venda_locacao";
  const isLocacao = imovel.transacao === "locacao" || isVendaLocacao;
  const mediaItems = buildMediaItems(imovel);
  const total = mediaItems.length;
  const current = mediaItems[idx];

  const fotos = mediaItems.flatMap((m, i) => (m.kind === "video" ? [] : [{ m, i }]));
  const qtdVideos = total - fotos.length;
  const primeiroVideo = fotos.length; // vídeos vêm depois das fotos
  const laterais = fotos.slice(1, 5);
  const restantes = total - 5;

  const abrir = (i: number) => {
    setIdx(i);
    setZoom(true);
  };

  // Teclado: Esc fecha; setas navegam pela mídia ampliada
  useEffect(() => {
    if (!zoom) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.key === "Escape") setZoom(false);
      else if (total > 1 && e.key === "ArrowRight") setIdx((i) => (i + 1) % total);
      else if (total > 1 && e.key === "ArrowLeft") setIdx((i) => (i - 1 + total) % total);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [zoom, total]);

  // Trava a rolagem da página enquanto a mídia está ampliada
  useEffect(() => {
    if (!zoom) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [zoom]);

  const fallbackFoto = (e: React.SyntheticEvent<HTMLImageElement>, i: number, w: number, h: number) => {
    (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${imovel.id}-${i}/${w}/${h}`;
  };

  const detalhes: { label: string; valor: string }[] = [];
  if (imovel.areaConstruida) detalhes.push({ label: "Área construída", valor: `${imovel.areaConstruida} m²` });
  detalhes.push({ label: "Área total", valor: `${imovel.areaTotal} m²` });
  if (imovel.iptu) detalhes.push({ label: "IPTU", valor: `${formatBRL(imovel.iptu)}/ano` });
  if (isLocacao && imovel.condominio) detalhes.push({ label: "Condomínio", valor: `${formatBRL(imovel.condominio)}/mês` });

  return (
    <div className="container-wide pt-28 pb-20">
      <SecaoLink
        secao="imoveis"
        className="mb-6 inline-flex items-center gap-2 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
        style={{ fontSize: "var(--text-sm)" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Voltar para os imóveis
      </SecaoLink>

      {/* Cabeçalho */}
      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white ${
              isVenda ? "bg-[var(--color-primary)]" : isVendaLocacao ? "bg-sky-600" : "bg-emerald-600"
            }`}
          >
            {tipoNegocioLabel(imovel.transacao)}
          </span>
          {imovel.destaque && (
            <span className="bg-amber-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              Destaque
            </span>
          )}
          <span
            className="font-bold uppercase tracking-widest text-[var(--color-primary)]"
            style={{ fontSize: "var(--text-xs)" }}
          >
            {TIPO_LABEL[imovel.tipo] ?? imovel.tipo}
          </span>
        </div>
        <h1
          className="text-[var(--color-text)]"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.8rem, 4.2vw, 2.9rem)",
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.03em",
            lineHeight: 1.08,
          }}
        >
          {imovel.titulo}
        </h1>
        <p className="mt-3 flex items-center gap-1.5 text-[var(--color-text-muted)]" style={{ fontSize: "var(--text-base)" }}>
          <MapPin size={16} aria-hidden="true" />
          {imovel.bairro}, {imovel.cidade} – {imovel.estado}
        </p>
      </header>

      {/* Galeria em mosaico */}
      {total > 0 && (
        <section aria-label="Galeria de fotos e vídeos" className="relative mb-10">
          <div className="grid gap-2 overflow-hidden rounded-xl md:h-[30rem] md:grid-cols-4 md:grid-rows-2">
            {/* Foto principal */}
            <button
              type="button"
              onClick={() => abrir(fotos[0]?.i ?? primeiroVideo)}
              aria-label={fotos.length > 0 ? "Ampliar foto" : "Abrir vídeo"}
              className={`group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-black md:aspect-auto md:h-full ${
                laterais.length > 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-4 md:row-span-2"
              }`}
            >
              {fotos.length > 0 ? (
                <img
                  src={fotos[0].m.src}
                  alt={`${imovel.titulo} — foto 1`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => fallbackFoto(e, 0, 1200, 900)}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-white">
                  <Play size={48} aria-hidden="true" />
                </span>
              )}
            </button>

            {/* Fotos laterais (só em telas médias para cima) */}
            {laterais.map(({ m, i }, pos) => (
              <button
                type="button"
                key={`${m.src}-${i}`}
                onClick={() => abrir(i)}
                aria-label={`Abrir foto ${i + 1}`}
                className={`group relative hidden cursor-zoom-in overflow-hidden bg-black md:block ${spanLateral(laterais.length, pos)}`}
              >
                <img
                  src={m.src}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => fallbackFoto(e, i, 800, 600)}
                />
                {pos === laterais.length - 1 && restantes > 0 && (
                  <span
                    className="absolute inset-0 flex items-center justify-center font-bold text-white"
                    style={{ background: "rgba(0,0,0,0.55)", fontSize: "var(--text-xl)" }}
                  >
                    +{restantes}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="absolute bottom-3 right-3 flex flex-wrap justify-end gap-2">
            {qtdVideos > 0 && (
              <button
                type="button"
                onClick={() => abrir(primeiroVideo)}
                className="inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-white"
                style={{ background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.25)" }}
              >
                <Video size={14} aria-hidden="true" />
                {qtdVideos > 1 ? `Vídeos (${qtdVideos})` : "Vídeo"}
              </button>
            )}
            {fotos.length > 0 && (
              <button
                type="button"
                onClick={() => abrir(fotos[0].i)}
                className="inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-white"
                style={{ background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.25)" }}
              >
                <Grid2x2 size={14} aria-hidden="true" />
                Ver todas as fotos ({fotos.length})
              </button>
            )}
          </div>
        </section>
      )}

      {/* Mídia ampliada */}
      {zoom && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mídia ampliada"
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/95"
          onClick={() => setZoom(false)}
        >
          <div className="flex max-h-[92vh] max-w-[96vw] items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {current.kind === "video" ? (
              current.platform === "file" ? (
                <video
                  key={current.src}
                  src={current.src}
                  controls
                  playsInline
                  className="max-h-[88vh] max-w-[96vw]"
                />
              ) : current.embedSrc ? (
                <iframe
                  key={current.embedSrc}
                  src={current.embedSrc}
                  className="aspect-video w-[min(96vw,1100px)]"
                  title={`${imovel.titulo} — vídeo`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <a
                  href={current.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-white"
                  style={{ border: "1px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.08)" }}
                >
                  <Video size={16} aria-hidden="true" />
                  Abrir vídeo em nova aba
                </a>
              )
            ) : (
              <img
                src={current.src}
                alt={`${imovel.titulo} — foto ${idx + 1}`}
                className="max-h-[92vh] max-w-[96vw] object-contain"
                onError={(e) => fallbackFoto(e, idx, 1600, 900)}
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setZoom(false)}
            aria-label="Fechar"
            className="absolute right-4 top-4 rounded-full p-2.5 text-white"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)" }}
          >
            <X size={22} />
          </button>
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx((i) => (i - 1 + total) % total);
                }}
                aria-label="Mídia anterior"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full p-3 text-white"
                style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)" }}
              >
                <ChevronLeft size={26} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx((i) => (i + 1) % total);
                }}
                aria-label="Próxima mídia"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-3 text-white"
                style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)" }}
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}
          <span
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-semibold text-white"
            style={{ background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)" }}
          >
            {idx + 1} / {total}
          </span>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          {/* Dados principais */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {imovel.dormitorios > 0 && (
              <Destaque
                icon={BedDouble}
                valor={`${imovel.dormitorios} ${imovel.dormitorios > 1 ? "Dormitórios" : "Dormitório"}`}
                label={imovel.suites > 0 ? `${imovel.suites} suíte${imovel.suites > 1 ? "s" : ""}` : "quartos"}
              />
            )}
            {imovel.banheiros > 0 && (
              <Destaque
                icon={Bath}
                valor={`${imovel.banheiros} ${imovel.banheiros > 1 ? "Banheiros" : "Banheiro"}`}
                label="banheiros"
              />
            )}
            {imovel.vagas > 0 && (
              <Destaque
                icon={Car}
                valor={`${imovel.vagas} ${imovel.vagas > 1 ? "Vagas" : "Vaga"}`}
                label="garagem"
              />
            )}
            <Destaque icon={Maximize} valor={`${imovel.areaTotal} m²`} label="área total" />
          </div>

          {/* Preço (mobile) */}
          <div className="mt-8 lg:hidden">
            <PrecoCard imovel={imovel} />
          </div>

          {/* Descrição */}
          <section className="mt-12">
            <SecaoTitulo>Sobre o imóvel</SecaoTitulo>
            <p
              className="whitespace-pre-line text-[var(--color-text-muted)]"
              style={{ fontSize: "var(--text-base)", lineHeight: 1.85 }}
            >
              {imovel.descricao}
            </p>
          </section>

          {/* Detalhes */}
          <section className="mt-12">
            <SecaoTitulo>Detalhes</SecaoTitulo>
            <dl>
              {detalhes.map((d) => (
                <Detalhe key={d.label} label={d.label} valor={d.valor} />
              ))}
            </dl>
          </section>

          {/* Comodidades */}
          {imovel.atributos.length > 0 && (
            <section className="mt-12">
              <SecaoTitulo>Características e comodidades</SecaoTitulo>
              <div className="flex flex-wrap gap-2.5">
                {imovel.atributos.map((a) => {
                  const Icon = ICON_MAP[a.icon];
                  return (
                    <div
                      key={a.label}
                      className="flex items-center gap-2 rounded-full px-4 py-2 text-[var(--color-text)]"
                      style={{
                        border: "1px solid var(--color-border)",
                        fontSize: "var(--text-sm)",
                        background: "var(--color-surface-2)",
                      }}
                    >
                      {Icon && <Icon size={15} className="text-[var(--color-primary)]" aria-hidden="true" />}
                      {a.label}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Preço + contato (desktop, fixo ao rolar) */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <PrecoCard imovel={imovel} />
          </div>
        </aside>
      </div>
    </div>
  );
}
