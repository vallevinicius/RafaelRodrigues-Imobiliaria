"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Video } from "lucide-react";
import { toVideoMedia } from "@/lib/media";
import type { Lancamento } from "@/lib/lancamentos";

// O embed do Instagram traz uma faixa de perfil no topo e, embaixo, "Ver mais"/curtidas/legenda (altura variável).
// A moldura tem proporção fixa (vídeo em 4:5) e corta tudo isso; o link para o Instagram é nosso, abaixo.
const IG_TOPO = 54;
const IG_EXTRA = 600;

/** Reel do Instagram em moldura de celular: cantos arredondados, sombra, só o vídeo aparece. */
function InstagramPlayer({ embedSrc, titulo }: { embedSrc: string; titulo: string }) {
  return (
    <div
      data-testid="moldura-instagram"
      className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl bg-black shadow-[0_18px_50px_rgba(0,0,0,0.45)] ring-1 ring-white/10"
      style={{ aspectRatio: "4 / 5" }}
    >
      <iframe
        src={embedSrc}
        title={titulo}
        loading="lazy"
        scrolling="no"
        className="absolute left-0 w-full border-0"
        style={{ top: -IG_TOPO, height: `calc(100% + ${IG_TOPO + IG_EXTRA}px)` }}
        allow="encrypted-media; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

/** Player de um lançamento: embed (YouTube/Vimeo/Instagram) ou arquivo de vídeo. */
function Player({ item }: { item: Lancamento }) {
  const media = toVideoMedia(item.videoUrl);
  if (media.kind !== "video") return null;
  if (media.platform === "instagram" && media.embedSrc) {
    return <InstagramPlayer embedSrc={media.embedSrc} titulo={item.titulo} />;
  }

  return (
    <div
      className="aspect-video overflow-hidden bg-black"
      style={{ border: "1px solid var(--color-border)" }}
    >
      {media.platform === "file" ? (
        <video src={media.src} controls playsInline preload="metadata" className="h-full w-full" title={item.titulo} />
      ) : media.embedSrc ? (
        <iframe
          src={media.embedSrc}
          title={item.titulo}
          loading="lazy"
          className="h-full w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-6 text-center">
          <a
            href={media.src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-white underline"
          >
            <Video size={16} aria-hidden="true" /> Assistir ao vídeo
          </a>
        </div>
      )}
    </div>
  );
}

const ehInstagram = (item: Lancamento) => {
  const m = toVideoMedia(item.videoUrl);
  return m.kind === "video" && m.platform === "instagram";
};

export default function LancamentosSection() {
  const [itens, setItens] = useState<Lancamento[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    fetch("/api/lancamentos")
      .then((r) => r.json())
      .then((data: Lancamento[]) => setItens(Array.isArray(data) ? data.slice(0, 4) : []))
      .catch(() => setItens([]))
      .finally(() => setCarregado(true));
  }, []);

  if (carregado && itens.length === 0) return null;
  if (!carregado) return <section id="lancamentos" aria-hidden="true" />;

  return (
    <section
      id="lancamentos"
      aria-labelledby="lancamentos-heading"
      className="py-16 md:py-24"
      style={{ background: "var(--color-surface-2)" }}
    >
      <div className="container-wide">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-3 flex items-center justify-center gap-3">
            <span className="block h-px w-8 bg-[var(--color-primary)]" />
            <p className="font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]" style={{ fontSize: "var(--text-xs)" }}>
              Novidades
            </p>
            <span className="block h-px w-8 bg-[var(--color-primary)]" />
          </div>
          <h2
            id="lancamentos-heading"
            className="uppercase text-[var(--color-text)]"
            style={{
              fontSize: "clamp(1.25rem, 2vw, 2.1rem)",
              letterSpacing: "0.36em",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
            }}
          >
            Lançamentos
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {itens.map((item) => (
            <article key={item.id} className={ehInstagram(item) ? "flex h-full flex-col text-center" : undefined}>
              <Player item={item} />
              <h3
                className="mt-4 text-[var(--color-text)]"
                style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontWeight: 700, lineHeight: 1.3 }}
              >
                {item.titulo}
              </h3>
              {item.descricao && (
                <p className="mt-1 text-[var(--color-text-muted)]" style={{ fontSize: "var(--text-sm)", lineHeight: 1.6 }}>
                  {item.descricao}
                </p>
              )}
              {ehInstagram(item) && <div className="h-4" aria-hidden="true" />}
              {ehInstagram(item) && (
                <a
                  href={item.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-auto mt-auto inline-flex items-center gap-2 border border-[var(--color-primary)] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white"
                >
                  Ver no Instagram <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
