"use client";

import { useEffect, useState } from "react";
import ImovelCard from "./ImovelCard";
import { fetchImoveis } from "@/lib/imoveis-client";
import type { ImovelSearchParams, Imovel } from "@/types";

interface ImoveisSectionProps {
  searchParams?: ImovelSearchParams;
  onContato: (imovel: Imovel) => void;
}

export default function ImoveisSection({
  searchParams,
  onContato,
}: ImoveisSectionProps) {
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchImoveis(searchParams)
      .then(setImoveis)
      .finally(() => setLoading(false));
  }, [
    searchParams?.transacao,
    searchParams?.tipo,
    searchParams?.localizacao,
    searchParams?.dormitoriosMin,
    searchParams?.precoMax,
    searchParams?.destaque,
  ]);

  const filtroAtivo =
    searchParams &&
    (searchParams.transacao ||
      searchParams.tipo ||
      searchParams.localizacao ||
      searchParams.dormitoriosMin ||
      searchParams.precoMax);

  if (!loading && !filtroAtivo && imoveis.length === 0) {
    return null;
  }

  return (
    <section
      id="imoveis"
      className="py-16 md:py-24 bg-[var(--color-bg)]"
      aria-labelledby="imoveis-heading"
    >
      <div className="container-wide">
        <div className="max-w-5xl mx-auto mb-10 text-center">
          <h2
            id="imoveis-heading"
            className="text-[var(--color-text)] uppercase"
            style={{
              fontSize: "clamp(1.25rem, 2vw, 2.1rem)",
              letterSpacing: "0.36em",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
            }}
          >
            IMÓVEIS DISPONÍVEIS
          </h2>
          {filtroAtivo && (
            <p
              className="mt-4 text-[var(--color-text-muted)]"
              style={{ fontSize: "var(--text-sm)" }}
            >
              {imoveis.length === 0
                ? "Nenhum imóvel encontrado"
                : "Imóveis encontrados"}
              {searchParams?.transacao &&
                (searchParams.transacao === "venda"
                  ? " à venda"
                  : searchParams.transacao === "locacao"
                    ? " para alugar"
                    : searchParams.transacao === "temporada"
                      ? " por Temporada"
                      : "")}
              {searchParams?.tipo &&
                ` · ${
                  searchParams.tipo === "apartamento"
                    ? "Apartamentos"
                    : searchParams.tipo === "casa"
                      ? "Casas"
                      : searchParams.tipo === "cobertura"
                        ? "Coberturas"
                        : searchParams.tipo === "terreno"
                          ? "Terrenos"
                          : searchParams.tipo === "comercial"
                            ? "Comerciais"
                            : searchParams.tipo === "temporada"
                              ? "Temporada"
                              : searchParams.tipo
                }`}
              {searchParams?.localizacao
                ? ` em "${searchParams.localizacao}"`
                : ""}
              {searchParams?.dormitoriosMin
                ? ` · ${searchParams.dormitoriosMin}+ dormitórios`
                : ""}
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={`skeleton-${i}`}
                className="rounded-xl overflow-hidden"
                style={{ background: "var(--color-surface)" }}
              >
                <div
                  className="animate-pulse"
                  style={{
                    aspectRatio: "4/3",
                    background: "var(--color-surface-offset)",
                  }}
                />
                <div className="p-5 space-y-3">
                  <div
                    className="h-5 rounded"
                    style={{
                      background: "var(--color-surface-offset)",
                      width: "70%",
                    }}
                  />
                  <div
                    className="h-4 rounded"
                    style={{
                      background: "var(--color-surface-offset)",
                      width: "100%",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : imoveis.length === 0 ? (
          <div className="text-center py-16">
            <p
              className="text-[var(--color-text-muted)] mb-2"
              style={{ fontSize: "var(--text-base)" }}
            >
              Nenhum imóvel encontrado para os filtros selecionados.
            </p>
            <p
              className="text-[var(--color-text-faint)]"
              style={{ fontSize: "var(--text-sm)" }}
            >
              Tente ajustar os critérios de busca.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {imoveis.map((imovel) => (
              <ImovelCard
                key={imovel.id}
                imovel={imovel}
                onContato={onContato}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
