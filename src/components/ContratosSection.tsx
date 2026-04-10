"use client";

import { useEffect, useState } from "react";
import { Building2, Key, TrendingUp, CalendarDays } from "lucide-react";

interface ContratoPublico {
  id: number;
  imovelTitulo: string;
  clienteNome: string;
  logoUrl?: string;
  tipo: string;
  dataInicio: string;
}

const TIPO_CONFIG: Record<string, { label: string; color: string }> = {
  venda:     { label: "Venda",     color: "#f2620a" },
  locacao:   { label: "Locação",   color: "#22c55e" },
  temporada: { label: "Temporada", color: "#3b82f6" },
};

function fmtDate(d?: string) {
  if (!d) return "";
  const s = typeof d === "string" ? d.split("T")[0] : d;
  const [y, m] = s.split("-");
  return `${m}/${y}`;
}

const ICON_MAP: Record<string, React.ElementType> = {
  venda:     TrendingUp,
  locacao:   Key,
  temporada: CalendarDays,
};

// Fallback removido — seção só exibe dados reais do banco

export default function ContratosSection() {
  const [contratos, setContratos] = useState<ContratoPublico[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/contratos")
      .then(r => r.json())
      .then((data: ContratoPublico[]) => {
        setContratos(Array.isArray(data) ? data : []);
      })
      .catch(() => setContratos([]))
      .finally(() => setLoaded(true));
  }, []);

  const items = contratos;

  if (loaded && items.length === 0) return null;

  return (
    <section
      id="contratos"
      aria-labelledby="contratos-heading"
      style={{ background: "var(--color-surface-2)" }}
      className="section"
    >
      <div className="container-wide">
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="block h-px w-8 bg-[var(--color-primary)]" />
              <p
                className="text-[var(--color-primary)] uppercase tracking-[0.14em] font-bold"
                style={{ fontSize: "var(--text-xs)" }}
              >
                Contratos Ativos
              </p>
            </div>
            <h2
              id="contratos-heading"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-2xl)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Negócios em andamento
            </h2>
            <p
              className="mt-3 max-w-lg"
              style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)", lineHeight: 1.7 }}
            >
              Transparência e confiança em cada transação. Veja alguns dos contratos
              ativos que gerenciamos para nossos clientes e parceiros.
            </p>
          </div>

          {/* Indicadores */}
          <div className="flex gap-6 shrink-0">
            {Object.entries(TIPO_CONFIG).map(([tipo, cfg]) => {
              const count = items.filter(c => c.tipo === tipo).length;
              return (
                <div key={tipo} className="text-center">
                  <span
                    className="block text-3xl font-bold"
                    style={{ fontFamily: "var(--font-display)", color: cfg.color }}
                  >
                    {count}
                  </span>
                  <span style={{ fontSize: "0.65rem", color: "var(--color-text-faint)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((c, i) => {
            const cfg = TIPO_CONFIG[c.tipo] ?? { label: c.tipo, color: "var(--color-primary)" };
            const Icon = ICON_MAP[c.tipo] ?? Building2;
            return (
              <div
                key={c.id ?? i}
                className="group relative overflow-hidden p-6 flex flex-col gap-4 transition-transform hover:-translate-y-1"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                }}
              >
                {/* Borda colorida por tipo */}
                <div
                  className="absolute top-0 left-0 w-full h-0.5"
                  style={{ background: cfg.color }}
                />

                {/* Logo / Ícone + badge tipo */}
                <div className="flex items-center justify-between">
                  {c.logoUrl ? (
                    <div
                      className="w-10 h-10 flex items-center justify-center border rounded overflow-hidden bg-white/5"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <img
                        src={c.logoUrl}
                        alt={c.clienteNome}
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-10 h-10 flex items-center justify-center"
                      style={{ background: `${cfg.color}18` }}
                    >
                      <Icon size={18} style={{ color: cfg.color }} />
                    </div>
                  )}
                  <span
                    className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                    style={{ color: cfg.color, border: `1px solid ${cfg.color}40`, background: `${cfg.color}10` }}
                  >
                    {cfg.label}
                  </span>
                </div>

                {/* Nome do cliente */}
                <div>
                  <p
                    className="font-bold text-white leading-snug"
                    style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-base)", textTransform: "uppercase", letterSpacing: "0.03em" }}
                  >
                    {c.clienteNome}
                  </p>
                  <p
                    className="mt-1"
                    style={{ color: "var(--color-text-muted)", fontSize: "var(--text-xs)" }}
                  >
                    {c.imovelTitulo}
                  </p>
                </div>

                {/* Data */}
                {c.dataInicio && (
                  <div className="mt-auto pt-4" style={{ borderTop: "1px solid var(--color-divider)" }}>
                    <p style={{ fontSize: "0.6rem", color: "var(--color-text-faint)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "2px" }}>
                      Parceiro desde
                    </p>
                    <p className="font-bold text-white" style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-sm)" }}>
                      {fmtDate(c.dataInicio)}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
