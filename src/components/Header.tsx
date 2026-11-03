"use client";

import { useState, useEffect } from "react";
import { Menu, X, Home } from "lucide-react";
import SecaoLink from "./SecaoLink";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasData, setHasData] = useState({
    imoveis: true,
    lancamentos: false,
    contratos: false,
    referencias: false,
    servicos: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkData() {
      try {
        const [imoveisRes, contratosRes, referenciasRes, lancamentosRes] = await Promise.all([
          fetch("/api/imoveis"),
          fetch("/api/contratos"),
          fetch("/api/referencias"),
          fetch("/api/lancamentos"),
        ]);

        const imoveis = await imoveisRes.json();
        const contratos = await contratosRes.json();
        const referencias = await referenciasRes.json();
        const lancamentos = await lancamentosRes.json();

        setHasData({
          imoveis: Array.isArray(imoveis) && imoveis.length > 0,
          lancamentos: Array.isArray(lancamentos) && lancamentos.length > 0,
          contratos: Array.isArray(contratos) && contratos.length > 0,
          referencias: Array.isArray(referencias) && referencias.length > 0,
          servicos: true,
        });
      } catch (error) {
        console.error("Erro ao verificar dados:", error);
      } finally {
        setLoading(false);
      }
    }

    checkData();
  }, []);

  const navLinks = [
    { label: "Início", secao: "hero" },
    ...(hasData.lancamentos ? [{ label: "Lançamentos", secao: "lancamentos" }] : []),
    ...(hasData.imoveis ? [{ label: "Imóveis", secao: "imoveis" }] : []),
    ...(hasData.contratos ? [{ label: "Contratos", secao: "contratos" }] : []),
    ...(hasData.referencias ? [{ label: "Referências", secao: "referencias" }] : []),
    { label: "Serviços", secao: "servicos" },
    { label: "Contato", secao: "footer" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/8 bg-[#161616]/90 backdrop-blur-md">
      <div className="container-wide">
        <div className="flex items-center justify-between h-20">
          <SecaoLink
            secao="hero"
            className="flex items-center gap-2 group"
            aria-label="Rafael Rodrigues Imóveis"
          >
            <img 
              src="/brand/simbolo-dark.svg"
              alt="Logo Rafael Rodrigues Imóveis"
              className="h-11 w-auto"
            />
            <div>
              <p className="leading-none font-bold text-white group-hover:text-[var(--color-primary)] transition-colors" style={{ letterSpacing: '0.04em' }}>
                Rafael Rodrigues Imóveis
              </p>
              <p className="leading-none mt-1 text-[10px] tracking-[0.12em] uppercase text-white/65">
                Saquarema • RJ
              </p>
            </div>
          </SecaoLink>

          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Navegação principal"
          >
            {navLinks.map((link) => (
              <SecaoLink
                key={link.secao}
                secao={link.secao}
                className="text-white/80 hover:text-white transition-colors"
                style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}
              >
                {link.label}
              </SecaoLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {hasData.imoveis && (
              <SecaoLink
                secao="imoveis"
                className="hidden md:inline-flex h-10 px-5 items-center justify-center font-bold tracking-widest uppercase text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] transition-colors"
                style={{ fontSize: 'var(--text-xs)' }}
              >
                VER IMÓVEIS
              </SecaoLink>
            )}
            <button
              type="button"
              className="md:hidden p-2 rounded-md text-white/90 hover:text-white hover:bg-white/10"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            className="md:hidden border-t border-white/10 py-4 flex flex-col gap-1"
            aria-label="Menu mobile"
          >
            {navLinks.map((link) => (
              <SecaoLink
                key={link.secao}
                secao={link.secao}
                className="px-2 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-md"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </SecaoLink>
            ))}
            {hasData.imoveis && (
              <SecaoLink
                secao="imoveis"
                className="mt-2 h-11 inline-flex items-center justify-center rounded-md text-white font-semibold bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]"
              >
                VER IMÓVEIS
              </SecaoLink>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
