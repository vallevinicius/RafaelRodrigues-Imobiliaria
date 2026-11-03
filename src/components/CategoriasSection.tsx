"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ImovelSearchParams } from "@/types";
import SecaoLink from "./SecaoLink";

const CATEGORIAS = [
  {
    label: "Todos",
    sublabel: "Ver todos os imóveis",
    img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80",
    filter: {} as ImovelSearchParams,
  },
  {
    label: "Casas",
    sublabel: "Residências & Condomínios",
    img: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
    filter: { tipo: "casa" } as ImovelSearchParams,
  },
  {
    label: "Apartamentos",
    sublabel: "Flats & Coberturas",
    img: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    filter: { tipo: "apartamento" } as ImovelSearchParams,
  },
  {
    label: "Temporada",
    sublabel: "Aluguel por temporada",
    img: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80",
    filter: {} as ImovelSearchParams,
  },
  {
    label: "Terrenos",
    sublabel: "Lotes & Áreas",
    img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    filter: { tipo: "terreno" } as ImovelSearchParams,
  },
  {
    label: "Comercial",
    sublabel: "Salas & Lojas",
    img: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    filter: { tipo: "comercial" } as ImovelSearchParams,
  },
];

interface CategoriasSectionProps {
  onFilter?: (params: ImovelSearchParams) => void;
}

export default function CategoriasSection({
  onFilter,
}: CategoriasSectionProps) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section
      aria-label="Categorias de imóveis"
      style={{ background: "var(--color-bg)" }}
      className="w-full overflow-hidden"
    >
      {/* Cabeçalho */}
      <div className="container-wide py-16">
        <div className="flex items-center gap-3 mb-3">
          <span className="block h-px w-8 bg-[var(--color-primary)]" />
          <p
            className="text-[var(--color-primary)] uppercase tracking-[0.14em] font-bold"
            style={{ fontSize: "var(--text-xs)" }}
          >
            Encontre pelo tipo
          </p>
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--text-2xl)",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          O imóvel certo para cada momento
        </h2>
      </div>

      {/* Accordion horizontal */}
      <div
        className="flex w-full"
        style={{ height: "clamp(320px, 50vw, 560px)" }}
        onMouseLeave={() => setActive(null)}
      >
        {CATEGORIAS.map((cat, i) => {
          const isActive = active === i;
          const isInactive = active !== null && !isActive;

          return (
            <SecaoLink
              key={cat.label}
              secao="imoveis"
              aria-label={cat.label}
              className="relative overflow-hidden cursor-pointer flex items-end"
              style={{
                flex: isActive ? 3.5 : isInactive ? 0.5 : 1,
                transition: "flex 0.5s cubic-bezier(0.4,0,0.2,1)",
                minWidth: 0,
              }}
              onMouseEnter={() => setActive(i)}
              onClick={() => onFilter?.(cat.filter)}
            >
              {/* Imagem de fundo */}
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: `url(${cat.img})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  transform: isActive ? "scale(1.04)" : "scale(1)",
                  transition: "transform 0.6s cubic-bezier(0.4,0,0.2,1)",
                }}
              />

              {/* Gradiente */}
              <div
                className="absolute inset-0"
                style={{
                  background: isActive
                    ? "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)"
                    : "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 100%)",
                  transition: "background 0.4s ease",
                }}
              />

              {/* Conteúdo */}
              <div
                className="relative z-10 p-6 w-full"
                style={{
                  opacity: isInactive ? 0.5 : 1,
                  transition: "opacity 0.3s ease",
                }}
              >
                {/* Label lateral (quando fechado) */}
                {!isActive && (
                  <div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                      writingMode: "vertical-rl",
                      transform: "rotate(180deg)",
                    }}
                  >
                    <span
                      className="text-white font-bold uppercase tracking-widest select-none"
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "clamp(0.75rem, 1.2vw, 1rem)",
                        textShadow: "0 1px 6px rgba(0,0,0,0.6)",
                      }}
                    >
                      {cat.label}
                    </span>
                  </div>
                )}

                {/* Conteúdo expandido */}
                <div
                  style={{
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? "translateY(0)" : "translateY(12px)",
                    transition:
                      "opacity 0.35s ease 0.1s, transform 0.35s ease 0.1s",
                    pointerEvents: isActive ? "auto" : "none",
                  }}
                >
                  <p
                    className="text-white/70 mb-1"
                    style={{
                      fontSize: "var(--text-xs)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                    }}
                  >
                    {cat.sublabel}
                  </p>
                  <h3
                    className="text-white mb-4"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "clamp(1.5rem, 3vw, 2.5rem)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      lineHeight: 1,
                    }}
                  >
                    {cat.label}
                  </h3>
                  <span
                    className="inline-flex items-center gap-2 text-white font-bold uppercase tracking-widest px-4 py-2.5 border border-white/60 hover:bg-white hover:text-black transition-all"
                    style={{ fontSize: "var(--text-xs)" }}
                  >
                    Saiba mais <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </SecaoLink>
          );
        })}
      </div>
    </section>
  );
}
