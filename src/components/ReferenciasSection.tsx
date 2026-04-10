"use client";

import { useEffect, useState } from "react";

interface ReferenciaPub {
  id: number;
  clienteNome: string;
  texto: string;
  imovelTitulo?: string;
  fotoUrl?: string;
  nota: number;
}

function Stars({ value }: { value: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <span
          key={s}
          className="text-base"
          style={{ color: s <= value ? "#f59e0b" : "var(--color-border)" }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

function Initials({ name }: { name: string }) {
  const parts = name.trim().split(" ");
  const ini = parts.length >= 2
    ? parts[0][0] + parts[parts.length - 1][0]
    : parts[0].slice(0, 2);
  return (
    <div
      className="w-11 h-11 flex items-center justify-center shrink-0 font-bold text-white uppercase"
      style={{
        background: "var(--color-primary)",
        fontFamily: "var(--font-display)",
        fontSize: "0.8rem",
        letterSpacing: "0.05em",
      }}
    >
      {ini.toUpperCase()}
    </div>
  );
}

// Fallback removido — seção só exibe dados reais do banco

export default function ReferenciasSection() {
  const [refs, setRefs] = useState<ReferenciaPub[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/referencias")
      .then(r => r.json())
      .then((data: ReferenciaPub[]) => {
        setRefs(Array.isArray(data) ? data : []);
      })
      .catch(() => setRefs([]))
      .finally(() => setLoaded(true));
  }, []);

  const items = refs;

  if (loaded && items.length === 0) return null;

  return (
    <section
      id="referencias"
      aria-labelledby="referencias-heading"
      style={{ background: "var(--color-bg)" }}
      className="section"
    >
      <div className="container-wide">
        {/* Cabeçalho */}
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="block h-px w-8 bg-[var(--color-primary)]" />
            <p
              className="text-[var(--color-primary)] uppercase tracking-[0.14em] font-bold"
              style={{ fontSize: "var(--text-xs)" }}
            >
              O que dizem nossos clientes
            </p>
            <span className="block h-px w-8 bg-[var(--color-primary)]" />
          </div>
          <h2
            id="referencias-heading"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--text-2xl)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            Referências de Clientes
          </h2>
          <p
            className="mt-3"
            style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)", lineHeight: 1.7 }}
          >
            A confiança dos nossos clientes é o nosso maior ativo. Veja o que dizem
            quem já realizou negócios conosco.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((r, i) => (
            <div
              key={r.id ?? i}
              className="flex flex-col gap-5 p-7 relative"
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
              }}
            >
              {/* Aspas decorativas */}
              <span
                aria-hidden="true"
                className="absolute top-5 right-6 select-none"
                style={{
                  fontSize: "5rem",
                  lineHeight: 1,
                  color: "var(--color-primary)",
                  opacity: 0.08,
                  fontFamily: "Georgia, serif",
                }}
              >
                &ldquo;
              </span>

              {/* Estrelas */}
              <Stars value={r.nota} />

              {/* Texto do depoimento */}
              <blockquote
                className="flex-1"
                style={{
                  color: "var(--color-text-muted)",
                  fontSize: "var(--text-sm)",
                  lineHeight: 1.75,
                  fontStyle: "italic",
                }}
              >
                &ldquo;{r.texto}&rdquo;
              </blockquote>

              {/* Assinatura */}
              <div
                className="flex items-center gap-3 pt-4"
                style={{ borderTop: "1px solid var(--color-divider)" }}
              >
                {r.fotoUrl ? (
                  <div className="w-11 h-11 shrink-0 rounded border border-[var(--color-border)] bg-white/5 overflow-hidden">
                    <img
                      src={r.fotoUrl}
                      alt={r.clienteNome}
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                ) : (
                  <Initials name={r.clienteNome} />
                )}
                <div>
                  <p className="font-bold text-white" style={{ fontSize: "var(--text-sm)" }}>
                    {r.clienteNome}
                  </p>
                  {r.imovelTitulo && (
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-faint)" }}>
                      {r.imovelTitulo}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
