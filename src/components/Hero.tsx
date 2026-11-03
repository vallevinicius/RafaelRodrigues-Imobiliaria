"use client";

import { useState, useEffect } from "react";
import SearchWidget from "./SearchWidget";
import type { ImovelSearchParams, Imovel } from "@/types";
import SecaoLink from "./SecaoLink";

const FALLBACK = "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2100&q=80";

interface HeroProps {
  onSearch: (params: ImovelSearchParams) => void;
}

export default function Hero({ onSearch }: HeroProps) {
  const [slides, setSlides] = useState<{ src: string; titulo: string }[]>([{ src: FALLBACK, titulo: '' }]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetch('/api/imoveis', { cache: 'no-store' })
      .then(r => r.json())
      .then((data: Imovel[]) => {
        const dest = data
          .filter(im => im.destaque && im.disponivel && im.images.length > 0)
          .map(im => ({ src: im.images[0], titulo: im.titulo }));
        if (dest.length > 0) setSlides(dest);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setCurrent(c => (c + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section
      id="hero"
      className="relative min-h-screen min-h-[100svh] flex items-center overflow-hidden"
      aria-label="Encontre seu próximo imóvel"
    >
      {/* Background slideshow */}
      <div className="absolute inset-0">
        {slides.map((slide, i) => (
          <img
            key={i}
            src={slide.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000"
            style={{ opacity: i === current ? 1 : 0 }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_80%,rgba(242,98,10,0.18),transparent_55%)]" />
      </div>

      <div className="container-wide relative z-10 pt-28 md:pt-40 pb-24 md:pb-16 w-full">
        <div className="max-w-3xl text-white mb-14">
          <div className="flex items-center gap-3 mb-6">
            <span className="block h-px w-10 bg-[var(--color-primary)]" />
            <p
              className="text-[var(--color-primary)] uppercase tracking-[0.18em] font-bold"
              style={{ fontSize: "var(--text-xs)" }}
            >
              Rafael Rodrigues • Saquarema
            </p>
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(3rem,7.5vw,6.5rem)",
              lineHeight: 0.95,
              fontWeight: 800,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
            }}
          >
            Encontre o Imóvel<br />
            <span style={{ color: "var(--color-primary)" }}>dos Seus Sonhos</span>
          </h1>
          <p
            className="mt-6 text-white/80 max-w-xl"
            style={{ fontSize: "var(--text-base)", lineHeight: 1.7 }}
          >
            Apartamentos, casas, coberturas e terrenos para venda e locação em
            Saquarema e região dos lagos. Atendimento personalizado.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <SecaoLink
              secao="imoveis"
              className="inline-flex h-13 px-8 items-center justify-center text-white font-bold tracking-widest uppercase bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] transition-colors"
              style={{ fontSize: "var(--text-sm)" }}
            >
              Ver Imóveis
            </SecaoLink>
            <a
              href="https://wa.me/554840028922?text=Ol%C3%A1!%20Gostaria%20de%20falar%20com%20um%20corretor%20sobre%20im%C3%B3veis%20dispon%C3%ADveis."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-13 px-8 items-center justify-center text-white font-bold tracking-widest uppercase border border-white/40 hover:border-white hover:bg-white/10 transition-colors"
              style={{ fontSize: "var(--text-sm)" }}
            >
              Falar com Corretor
            </a>
          </div>

          {/* Dots + título do slide atual */}
          {slides.length > 1 && (
            <div className="mt-8 flex items-center gap-3">
              {slides.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Ver imóvel ${i + 1}`}
                  className="w-2 h-2 rounded-full transition-all"
                  style={{
                    background: i === current ? 'var(--color-primary)' : 'rgba(255,255,255,0.35)',
                    transform: i === current ? 'scale(1.4)' : 'scale(1)',
                  }}
                />
              ))}
              <span className="text-white/50 ml-1" style={{ fontSize: '0.7rem', fontStyle: 'italic' }}>
                {slides[current].titulo}
              </span>
            </div>
          )}
        </div>

        <div className="max-w-[1440px] w-full mx-auto md:translate-y-14">
          <SearchWidget onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
