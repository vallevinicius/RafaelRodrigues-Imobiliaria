"use client";

import { useEffect, useState } from "react";
import {
  X,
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

// ── WhatsApp ──────────────────────────────────────────────
// Substitua pelo número real do corretor (somente dígitos, com DDI)
const WHATSAPP_NUMBER = "5522988253718";

function buildWhatsAppUrl(imovel: Imovel): string {
  const msg = `Olá! Tenho interesse no imóvel *${imovel.titulo}* (Cód. ${imovel.codigo}) — ${imovel.bairro}, ${imovel.cidade}/${imovel.estado}. Poderia me dar mais informações?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

// ── Ícone WhatsApp ────────────────────────────────────────
function WhatsAppIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      width={22}
      height={22}
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

// ── Mapa de ícones ────────────────────────────────────────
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

const TIPO_LABEL: Record<string, string> = {
  apartamento: "Apartamento",
  casa: "Casa",
  cobertura: "Cobertura",
  terreno: "Terreno",
  comercial: "Comercial",
};

// ── Spec item ─────────────────────────────────────────────
function Spec({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-[var(--color-surface-offset)] text-center">
      <Icon size={18} className="text-[var(--color-primary)]" aria-hidden="true" />
      <span className="text-[var(--color-text-muted)]" style={{ fontSize: "var(--text-xs)", lineHeight: 1.3 }}>
        {label}
      </span>
    </div>
  );
}

// ── Props ─────────────────────────────────────────────────
interface ImovelModalProps {
  open: boolean;
  imovel: Imovel | null;
  onClose: () => void;
}

type MediaItem =
  | { kind: "image"; src: string }
  | {
      kind: "video";
      src: string;
      embedSrc?: string;
      platform: "youtube" | "vimeo" | "instagram" | "file" | "url";
    };

function ensureUrlProtocol(raw: string): string {
  const value = raw.trim();
  if (!value) return value;
  if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
  return `https://${value}`;
}

function getYouTubeId(rawUrl: string): string | null {
  try {
    const normalized = ensureUrlProtocol(rawUrl);
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = url.searchParams.get("v");
      if (v) return v;

      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "embed" && parts[1]) return parts[1];
      if (parts[0] === "shorts" && parts[1]) return parts[1];
      if (parts[0] === "live" && parts[1]) return parts[1];
    }

    return null;
  } catch {
    return null;
  }
}

function getVimeoId(rawUrl: string): string | null {
  try {
    const normalized = ensureUrlProtocol(rawUrl);
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^\d+$/.test(id) ? id : null;
    }

    if (host === "player.vimeo.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "video" && parts[1] && /^\d+$/.test(parts[1])) return parts[1];
    }

    return null;
  } catch {
    return null;
  }
}

function getInstagramEmbedUrl(rawUrl: string): string | null {
  try {
    const normalized = ensureUrlProtocol(rawUrl);
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host !== "instagram.com" && host !== "instagr.am") return null;

    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;

    const contentType = parts[0].toLowerCase();
    const shortcode = parts[1];
    if (!["reel", "p", "tv"].includes(contentType) || !shortcode) return null;

    return `https://www.instagram.com/${contentType}/${shortcode}/embed`;
  } catch {
    return null;
  }
}

function isDirectVideoUrl(rawUrl: string): boolean {
  try {
    const normalized = ensureUrlProtocol(rawUrl);
    const url = new URL(normalized, "http://localhost");
    return /\.(mp4|webm|ogg|mov|m4v)$/i.test(url.pathname);
  } catch {
    return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(rawUrl);
  }
}

function toVideoMedia(url: string): MediaItem {
  const clean = url.trim();

  const ytId = getYouTubeId(clean);
  if (ytId) {
    return {
      kind: "video",
      src: clean,
      embedSrc: `https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`,
      platform: "youtube",
    };
  }

  const vimeoId = getVimeoId(clean);
  if (vimeoId) {
    return {
      kind: "video",
      src: clean,
      embedSrc: `https://player.vimeo.com/video/${vimeoId}`,
      platform: "vimeo",
    };
  }

  const instagramEmbedUrl = getInstagramEmbedUrl(clean);
  if (instagramEmbedUrl) {
    return {
      kind: "video",
      src: clean,
      embedSrc: instagramEmbedUrl,
      platform: "instagram",
    };
  }

  if (isDirectVideoUrl(clean)) {
    return {
      kind: "video",
      src: clean,
      platform: "file",
    };
  }

  return {
    kind: "video",
    src: clean,
    platform: "url",
  };
}

export default function ImovelModal({ open, imovel, onClose }: ImovelModalProps) {
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    if (open) setImgIdx(0);
  }, [open, imovel?.id]);

  // Travar scroll do body
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Fechar com Escape e navegar mídia com setas
  useEffect(() => {
    if (!open) return;
    const mediaCount = [
      ...(imovel?.images ?? []).filter((u) => u.trim() !== ""),
      ...((imovel?.videos ?? []).filter((u) => u.trim() !== "")),
    ].length;

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (mediaCount <= 1) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setImgIdx((i) => (i - 1 + mediaCount) % mediaCount);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setImgIdx((i) => (i + 1) % mediaCount);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose, imovel]);

  if (!open || !imovel) return null;

  const isVenda = imovel.transacao === "venda";
  const isVendaLocacao = imovel.transacao === "venda_locacao";
  const isLocacao = imovel.transacao === "locacao" || isVendaLocacao;
  const tipoNegocioLabel = isVendaLocacao ? "Venda e Locação" : isVenda ? "Venda" : imovel.transacao === "temporada" ? "Temporada" : "Locação";
  const mediaItems: MediaItem[] = [
    ...imovel.images.filter((u) => u.trim() !== "").map((src) => ({ kind: "image" as const, src })),
    ...(imovel.videos ?? []).filter((u) => u.trim() !== "").map(toVideoMedia),
  ];
  const totalMedia = mediaItems.length;
  const currentMedia = mediaItems[imgIdx];
  const isCurrentVideo = currentMedia?.kind === "video";
  const mediaKindLabel = isCurrentVideo ? "Vídeo" : "Foto";

  function prev() { setImgIdx((i) => (i - 1 + totalMedia) % totalMedia); }
  function next() { setImgIdx((i) => (i + 1) % totalMedia); }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-4 md:p-8">
      {/* Backdrop */}
      <button
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Fechar"
        tabIndex={-1}
      />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-4xl mx-auto my-auto rounded-xl overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.8)]"
        style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
        role="dialog"
        aria-modal="true"
        aria-label={imovel.titulo}
      >
        {/* Botão fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
          aria-label="Fechar"
        >
          <X size={18} />
        </button>

        {/* ── Galeria de mídia ── */}
        <div
          className="relative"
          style={{
            background: "radial-gradient(circle at top left, rgba(255,255,255,0.08), rgba(0,0,0,0.92) 58%)",
          }}
        >
          <div className="relative" style={{ aspectRatio: "16/9" }}>
            {currentMedia?.kind === "video" ? (
              <div
              className="w-full h-full p-3 sm:p-4 md:p-6 flex items-center justify-center cursor-pointer group"
              onClick={() => window.open(currentMedia.src, "_blank", "noopener,noreferrer")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  window.open(currentMedia.src, "_blank", "noopener,noreferrer");
                }
              }}
              title="Clique para abrir em nova aba"
            >
              <div
                className="w-full h-full overflow-hidden rounded-lg relative"
                style={{
                  border: "1px solid rgba(255,255,255,0.14)",
                  boxShadow: "0 24px 44px rgba(0,0,0,0.38)",
                  background: "#000",
                }}
              >
                {currentMedia.platform === "file" ? (
                  <video
                    key={`video-file-${currentMedia.src}`}
                    src={currentMedia.src}
                    controls
                    playsInline
                    className="w-full h-full object-contain pointer-events-none"
                  />
                ) : currentMedia.embedSrc ? (
                  <iframe
                    key={`video-embed-${currentMedia.embedSrc}`}
                    src={currentMedia.embedSrc}
                    className="w-full h-full pointer-events-none"
                    title={`${imovel.titulo} — vídeo ${imgIdx + 1}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center text-white/90">
                    <div
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md"
                      style={{ border: "1px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.08)" }}
                    >
                      <Video size={16} aria-hidden="true" />
                      Link de vídeo não compatível para player embutido
                    </div>
                  </div>
                )}

                {/* Hint visual de clique */}
                <div
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: "rgba(0,0,0,0.4)",
                    pointerEvents: "none",
                  }}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center mb-2 mx-auto" style={{ background: "rgba(255,255,255,0.15)" }}>
                      <Play size={28} className="text-white" style={{ marginLeft: "2px" }} />
                    </div>
                    <span className="text-white text-sm font-semibold">Abrir em nova aba</span>
                  </div>
                </div>
              </div>
            </div>
            ) : (
              <img
                src={currentMedia?.src ?? imovel.images[0]}
                alt={`${imovel.titulo} — foto ${imgIdx + 1}`}
                className="w-full h-full object-cover transition-opacity duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${imovel.id}-${imgIdx}/1200/675`;
                }}
              />
            )}
          </div>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2 z-10">
            <span
              className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-lg ${
                isVenda ? "bg-[var(--color-primary)]" : isVendaLocacao ? "bg-sky-600" : "bg-emerald-600"
              }`}
            >
              {tipoNegocioLabel}
            </span>
            {imovel.destaque && (
              <span className="px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white bg-amber-500 shadow-lg">
                Destaque
              </span>
            )}
          </div>

          {/* Tipo de mídia + contador */}
          <div className="absolute top-4 right-14 z-10 flex items-center gap-2">
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-white flex items-center gap-1.5"
              style={{ background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.15)" }}
            >
              {isCurrentVideo ? <Video size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
              {mediaKindLabel}
            </span>
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-white"
              style={{ background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.15)" }}
            >
              {imgIdx + 1} / {totalMedia}
            </span>
          </div>

          {/* Setas navegação */}
          {totalMedia > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full text-white transition-colors"
                style={{ background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.2)" }}
                aria-label="Mídia anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full text-white transition-colors"
                style={{ background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.2)" }}
                aria-label="Próxima mídia"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Thumbnails */}
          {totalMedia > 1 && (
            <div
              className="px-3 py-3 md:px-4 md:py-4 flex items-center gap-2.5 overflow-x-auto"
              style={{
                background: "linear-gradient(180deg, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.45) 100%)",
                borderTop: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {mediaItems.map((media, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  aria-label={media.kind === "video" ? `Ver vídeo ${i + 1}` : `Ver foto ${i + 1}`}
                  className="shrink-0 rounded-md overflow-hidden transition-all"
                  style={{
                    width: "62px",
                    height: "44px",
                    border: i === imgIdx ? "2px solid var(--color-primary)" : "1px solid rgba(255,255,255,0.18)",
                    transform: i === imgIdx ? "translateY(-1px)" : "translateY(0)",
                    boxShadow: i === imgIdx ? "0 8px 18px rgba(242,98,10,0.35)" : "none",
                    opacity: i === imgIdx ? 1 : 0.75,
                  }}
                >
                  {media.kind === "video" ? (
                    <div className="w-full h-full flex items-center justify-center bg-black text-white">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.14)" }}>
                        <Video size={12} aria-hidden="true" />
                      </div>
                    </div>
                  ) : (
                    <img src={media.src} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Conteúdo / Detalhes ── */}
        <div className="p-6 md:p-8">
          {/* Cabeçalho: tipo + título + preço */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className="text-[var(--color-primary)] font-bold uppercase tracking-widest"
                  style={{ fontSize: "var(--text-xs)" }}
                >
                  {TIPO_LABEL[imovel.tipo] ?? imovel.tipo}
                </span>
                <span className="text-[var(--color-text-faint)]" style={{ fontSize: "var(--text-xs)" }}>
                  · Cód. {imovel.codigo}
                </span>
              </div>
              <h2
                className="text-[var(--color-text)]"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.4rem, 3vw, 2rem)",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.03em",
                  lineHeight: 1.1,
                }}
              >
                {imovel.titulo}
              </h2>
              <p
                className="flex items-center gap-1 text-[var(--color-text-muted)] mt-2"
                style={{ fontSize: "var(--text-sm)" }}
              >
                <MapPin size={13} aria-hidden="true" />
                {imovel.bairro}, {imovel.cidade} – {imovel.estado}
              </p>
            </div>

            <div className="text-right shrink-0">
              <p className="text-[var(--color-text-faint)]" style={{ fontSize: "var(--text-xs)" }}>
                {isVendaLocacao ? "Valor de venda" : isVenda ? "Valor de venda" : imovel.transacao === "temporada" ? "Diária / Semana" : "Aluguel mensal"}
              </p>
              <p
                className="text-[var(--color-primary)]"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.6rem, 3.5vw, 2.4rem)",
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                {formatBRL(imovel.preco)}
              </p>
              {isVendaLocacao && (imovel.precoLocacao ?? 0) > 0 && (
                <>
                  <p className="text-[var(--color-text-faint)] mt-1" style={{ fontSize: "var(--text-xs)" }}>
                    Valor de locação
                  </p>
                  <p className="text-sky-400" style={{ fontSize: "var(--text-base)", fontWeight: 700 }}>
                    {formatBRL(imovel.precoLocacao ?? 0)}
                  </p>
                </>
              )}
              {isLocacao && imovel.condominio && (
                <p className="text-[var(--color-text-faint)] mt-0.5" style={{ fontSize: "var(--text-xs)" }}>
                  + {formatBRL(imovel.condominio)} cond.
                </p>
              )}
              {imovel.precoNegociavel && (
                <p className="text-amber-400 mt-0.5 font-semibold" style={{ fontSize: "var(--text-xs)" }}>
                  Preço negociável
                </p>
              )}
            </div>
          </div>

          {/* Grid de especificações */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-6">
            {imovel.dormitorios > 0 && (
              <Spec
                icon={BedDouble}
                label={`${imovel.dormitorios} Dormitório${imovel.dormitorios > 1 ? "s" : ""}${
                  imovel.suites > 0 ? ` (${imovel.suites} suíte${imovel.suites > 1 ? "s" : ""})` : ""
                }`}
              />
            )}
            {imovel.banheiros > 0 && (
              <Spec icon={Bath} label={`${imovel.banheiros} Banheiro${imovel.banheiros > 1 ? "s" : ""}`} />
            )}
            {imovel.vagas > 0 && (
              <Spec icon={Car} label={`${imovel.vagas} Vaga${imovel.vagas > 1 ? "s" : ""} garagem`} />
            )}
            <Spec icon={Maximize} label={`${imovel.areaTotal} m² área total`} />
            {imovel.areaConstruida && (
              <Spec icon={Maximize} label={`${imovel.areaConstruida} m² construídos`} />
            )}
            {imovel.iptu && (
              <Spec icon={Tag} label={`IPTU: ${formatBRL(imovel.iptu)}/ano`} />
            )}
            {isLocacao && imovel.condominio && (
              <Spec icon={Tag} label={`Cond.: ${formatBRL(imovel.condominio)}/mês`} />
            )}
          </div>

          {/* Descrição */}
          <div className="mb-6">
            <h3
              className="mb-2 text-[var(--color-text-muted)] uppercase tracking-widest font-bold"
              style={{ fontSize: "var(--text-xs)" }}
            >
              Descrição
            </h3>
            <p
              className="text-[var(--color-text-muted)]"
              style={{ fontSize: "var(--text-sm)", lineHeight: 1.75 }}
            >
              {imovel.descricao}
            </p>
          </div>

          {/* Atributos / comodidades */}
          {imovel.atributos.length > 0 && (
            <div className="mb-8">
              <h3
                className="mb-3 text-[var(--color-text-muted)] uppercase tracking-widest font-bold"
                style={{ fontSize: "var(--text-xs)" }}
              >
                Características e Comodidades
              </h3>
              <div className="flex flex-wrap gap-2">
                {imovel.atributos.map((a) => {
                  const Icon = ICON_MAP[a.icon];
                  return (
                    <div
                      key={a.label}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[var(--color-text-muted)]"
                      style={{
                        border: "1px solid var(--color-border)",
                        fontSize: "var(--text-xs)",
                        background: "var(--color-surface-2)",
                      }}
                    >
                      {Icon && <Icon size={13} aria-hidden="true" />}
                      {a.label}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── CTA WhatsApp ── */}
          <a
            href={buildWhatsAppUrl(imovel)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-3 w-full py-4 px-6 text-white font-bold uppercase tracking-widest transition-colors"
            style={{
              background: "#25D366",
              fontSize: "var(--text-sm)",
              letterSpacing: "0.1em",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#1dba58")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#25D366")}
          >
            <WhatsAppIcon />
            Fale com o Corretor via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
