"use client";

import { useEffect, useState } from "react";
import { Video } from "lucide-react";
import { toVideoMedia } from "@/lib/media";
import type { Lancamento } from "@/lib/lancamentos";

/** Player de um lançamento: embed (YouTube/Vimeo/Instagram) ou arquivo de vídeo. */
function Player({ item }: { item: Lancamento }) {
  const media = toVideoMedia(item.videoUrl);
  if (media.kind !== "video") return null;
  const retrato = media.platform === "instagram";

  return (
    <div
      className={`overflow-hidden bg-black ${retrato ? "mx-auto aspect-[4/5] max-w-sm" : "aspect-video"}`}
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
            <article key={item.id}>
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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
