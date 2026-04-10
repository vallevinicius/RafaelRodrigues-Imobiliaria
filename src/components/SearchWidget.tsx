"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { ImovelSearchParams, ImovelTipo, TransacaoTipo } from "@/types";

interface SearchWidgetProps {
  onSearch: (params: ImovelSearchParams) => void;
}

const TIPOS_IMOVEL: { value: ImovelTipo | ""; label: string }[] = [
  { value: "", label: "Todos os tipos" },
  { value: "apartamento", label: "Apartamento" },
  { value: "casa", label: "Casa" },
  { value: "cobertura", label: "Cobertura" },
  { value: "terreno", label: "Terreno" },
  { value: "comercial", label: "Comercial" },
];

const BAIRROS_SAQUAREMA = [
  "Todos os bairros",
  "Água Branca",
  "Alvorada",
  "Areal",
  "Asfalto Velho",
  "Aterrado",
  "Bacaxá",
  "Barra Nova",
  "Barreira",
  "Basiléa",
  "Bicuíba",
  "Bonsucesso",
  "Boqueirão",
  "Caixa d' Água",
  "Centro",
  "Comum",
  "Condado de Bacaxá",
  "Coqueiral",
  "De Fátima",
  "Engenho Grande",
  "Gravatá",
  "Guarani",
  "Ipitangas",
  "Itaúna",
  "Jaconé",
  "Jardim",
  "Jardim Ipitangas",
  "Leigos",
  "Madressilva",
  "Mombaça",
  "Morro dos Pregos",
  "Palmital",
  "Parque Marina",
  "Porto da Roça I",
  "Porto da Roça II",
  "Porto Novo",
  "Raia",
  "Retiro",
  "Rio d' Areia",
  "Rio Mole",
  "Rio Seco",
  "Sampaio Correia",
  "São Geraldo",
  "Serra de Mato Grosso",
  "Tinguí",
  "Verde Vale",
  "Vilatur",
];

export default function SearchWidget({ onSearch }: SearchWidgetProps) {
  const [transacao, setTransacao] = useState<TransacaoTipo | "">("");
  const [tipo, setTipo] = useState<ImovelTipo | "">("");
  const [localizacao, setLocalizacao] = useState("");
  const [dormitoriosMin, setDormitoriosMin] = useState<number>(0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch({
      transacao: transacao || undefined,
      tipo: tipo || undefined,
      localizacao: localizacao.trim() || undefined,
      dormitoriosMin: dormitoriosMin || undefined,
    });
    document.getElementById("imoveis")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-none md:rounded-sm border border-white/10 bg-[var(--color-surface)] shadow-[0_10px_40px_rgba(0,0,0,0.55)] overflow-hidden"
      aria-label="Buscar imóveis"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-px bg-[var(--color-surface-offset)]">

        {/* Tipo de negócio */}
        <div className="min-w-0 bg-[var(--color-surface)] px-4 py-3 md:px-6 md:py-4 min-h-[68px] md:min-h-[90px] xl:col-span-3">
          <label htmlFor="transacao" className="text-[11px] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">
            Negócio
          </label>
          <div className="relative mt-2">
            <select
              id="transacao"
              value={transacao}
              onChange={(e) => setTransacao(e.target.value as TransacaoTipo | "")}
              className="w-full min-w-0 appearance-none pr-8 text-[clamp(0.95rem,1.05vw,1.1rem)] leading-tight font-semibold text-[var(--color-text)] bg-transparent border-0 rounded-none outline-none cursor-pointer"
            >
              <option value="" className="bg-[#1f1f1f]">Compra e Aluguel</option>
              <option value="venda" className="bg-[#1f1f1f]">Comprar</option>
              <option value="locacao" className="bg-[#1f1f1f]">Alugar</option>
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[var(--color-primary)]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Tipo de imóvel */}
        <div className="min-w-0 bg-[var(--color-surface)] px-4 py-3 md:px-6 md:py-4 min-h-[68px] md:min-h-[90px] xl:col-span-3">
          <label htmlFor="tipo" className="text-[11px] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">
            Tipo de Imóvel
          </label>
          <div className="relative mt-2">
            <select
              id="tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as ImovelTipo | "")}
              className="w-full min-w-0 appearance-none pr-8 text-[clamp(0.95rem,1.05vw,1.1rem)] leading-tight font-semibold text-[var(--color-text)] bg-transparent border-0 rounded-none outline-none cursor-pointer"
            >
              {TIPOS_IMOVEL.map((t) => (
                <option key={t.value} value={t.value} className="bg-[#1f1f1f]">
                  {t.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[var(--color-primary)]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Bairro */}
        <div className="min-w-0 bg-[var(--color-surface)] px-4 py-3 md:px-6 md:py-4 min-h-[68px] md:min-h-[90px] md:col-span-2 xl:col-span-3">
          <label htmlFor="localizacao" className="text-[11px] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">
            Bairro
          </label>
          <div className="relative mt-2">
            <select
              id="localizacao"
              value={localizacao}
              onChange={(e) => setLocalizacao(e.target.value === "Todos os bairros" ? "" : e.target.value)}
              className="w-full min-w-0 appearance-none pr-8 text-[clamp(0.95rem,1.05vw,1.1rem)] leading-tight font-semibold text-[var(--color-text)] bg-transparent border-0 rounded-none outline-none cursor-pointer"
            >
              {BAIRROS_SAQUAREMA.map((b) => (
                <option key={b} value={b} className="bg-[#1f1f1f]">
                  {b}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[var(--color-primary)]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Dormitórios */}
        <div className="min-w-0 bg-[var(--color-surface)] px-4 py-3 md:px-6 md:py-4 min-h-[68px] md:min-h-[90px] xl:col-span-2">
          <label htmlFor="dormitorios" className="text-[11px] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">
            Dormitórios
          </label>
          <div className="relative mt-2">
            <select
              id="dormitorios"
              value={dormitoriosMin}
              onChange={(e) => setDormitoriosMin(Number(e.target.value))}
              className="w-full min-w-0 appearance-none pr-8 text-[clamp(0.95rem,1.05vw,1.1rem)] leading-tight font-semibold text-[var(--color-text)] bg-transparent border-0 rounded-none outline-none cursor-pointer"
            >
              <option value={0} className="bg-[#1f1f1f]">Qualquer</option>
              <option value={1} className="bg-[#1f1f1f]">1+</option>
              <option value={2} className="bg-[#1f1f1f]">2+</option>
              <option value={3} className="bg-[#1f1f1f]">3+</option>
              <option value={4} className="bg-[#1f1f1f]">4+</option>
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[var(--color-primary)]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Botão */}
        <button
          type="submit"
          className="min-h-[56px] md:min-h-[90px] px-8 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-base tracking-[0.06em] transition-colors inline-flex items-center justify-center gap-2 xl:col-span-1"
          aria-label="Buscar imóveis"
        >
          <Search size={18} /> BUSCAR
        </button>
      </div>
    </form>
  );
}

