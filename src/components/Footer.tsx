import { Instagram, Facebook, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer
      id="footer"
      className="section-sm border-t border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <div className="container-wide">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1.5fr_1fr] gap-8 mb-8">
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
              Av. Oceânica, 1662 - Itaúna — Saquarema,
              Rio de Janeiro/RJ.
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
                <Phone size={14} /> +55 48 4002-8922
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
                href="#"
                aria-label="Instagram"
                className="p-2 rounded-md hover:bg-[var(--color-surface-offset)] hover:text-[var(--color-text)]"
              >
                <Instagram size={16} />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="p-2 rounded-md hover:bg-[var(--color-surface-offset)] hover:text-[var(--color-text)]"
              >
                <Facebook size={16} />
              </a>
              <a
                href="#"
                aria-label="LinkedIn"
                className="p-2 rounded-md hover:bg-[var(--color-surface-offset)] hover:text-[var(--color-text)]"
              >
                <Linkedin size={16} />
              </a>
            </div>
          </div>
        </div>

        <div
          className="pt-5 border-t border-[var(--color-border)] text-[var(--color-text-faint)]"
          style={{ fontSize: "var(--text-xs)" }}
        >
          © {new Date().getFullYear()} Rafael Rodrigues Imóveis. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}

