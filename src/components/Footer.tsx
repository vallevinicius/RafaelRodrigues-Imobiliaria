import { Instagram, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer
      id="footer"
      className="section-sm border-t border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <div className="container-wide">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1.5fr_1fr] gap-8 mb-12">
          <div>
            <h3
              className="mb-3"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-lg)",
                fontWeight: 600,
              }}
            >
              Rafael Rodrigues Imóveis
            </h3>
            <p
              className="text-[var(--color-text-muted)] flex items-start gap-1.5"
              style={{ fontSize: "var(--text-sm)" }}
            >
              <MapPin size={14} className="mt-0.5 shrink-0" />
              Av. Oceânica, 1662 - Itaúna — Saquarema, Rio de Janeiro/RJ.
            </p>
          </div>

          <div>
            <h4
              className="mb-3"
              style={{ fontSize: "var(--text-sm)", fontWeight: 700 }}
            >
              Links úteis
            </h4>
            <ul
              className="space-y-2 text-[var(--color-text-muted)]"
              style={{ fontSize: "var(--text-sm)" }}
            >
              <li>
                <a href="#hero" className="hover:text-[var(--color-text)]">
                  Início
                </a>
              </li>
              <li>
                <a href="#imoveis" className="hover:text-[var(--color-text)]">
                  Imóveis
                </a>
              </li>
              <li>
                <a href="#servicos" className="hover:text-[var(--color-text)]">
                  Serviços
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4
              className="mb-3"
              style={{ fontSize: "var(--text-sm)", fontWeight: 700 }}
            >
              Contato
            </h4>
            <ul
              className="space-y-2 text-[var(--color-text-muted)]"
              style={{ fontSize: "var(--text-sm)" }}
            >
              <li className="flex items-center gap-2">
                <Phone size={14} />
                <a
                  href="https://wa.me/5522988253718"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--color-text)]"
                >
                  +55 22 98825-3718
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} /> contato@rafaelrodriguesimoveis.com.br
              </li>
            </ul>
          </div>

          <div>
            <h4
              className="mb-3"
              style={{ fontSize: "var(--text-sm)", fontWeight: 700 }}
            >
              Redes sociais
            </h4>
            <div className="flex gap-3 text-[var(--color-text-muted)]">
              <a
                href="https://www.instagram.com/rafarodriguesimoveis/"
                aria-label="Instagram"
                className="p-2 -ml-2 rounded-md hover:bg-[var(--color-surface-offset)] hover:text-[var(--color-text)] transition-colors"
              >
                <Instagram size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* PARTE INFERIOR: Copyright e Logo */}
        <section className="flex flex-col items-center justify-between gap-4 md:flex-row md:gap-0 pt-6 border-t border-[var(--color-border)]">
          <div
            className="text-[var(--color-text-faint)] text-center md:text-left"
            style={{ fontSize: "var(--text-xs)" }}
          >
            © {new Date().getFullYear()} Rafael Rodrigues Imóveis. Todos os
            direitos reservados.
          </div>
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="opacity-70 hover:opacity-100 transition-opacity"
          >
            <a
              href="https://totalsoftware.com.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity"
            >
              <span
                style={{ fontSize: "var(--text-xs)" }}
                className="text-[var(--color-text-gray)]"
              >
                Desenvolvido por
              </span>
              <img
                src="/total-software.png"
                alt="Total Software"
                className="h-5 w-auto"
              />
            </a>
          </a>
        </section>
      </div>
    </footer>
  );
}
