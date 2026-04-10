"use client";

import { useMemo, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategoriasSection from "@/components/CategoriasSection";
import ImoveisSection from "@/components/ImoveisSection";
import ServicosSection from "@/components/ServicosSection";
import ContratosSection from "@/components/ContratosSection";
import ReferenciasSection from "@/components/ReferenciasSection";
import OndeEstamos from "@/components/OndeEstamos";
import Footer from "@/components/Footer";
import CheckoutModal from "@/components/ImovelModal";
import type { ImovelSearchParams, Imovel } from "@/types";

const WHATSAPP_NUMBER = "5521999999999"; // ← troque pelo número do Rafael (com DDI+DDD)
const WHATSAPP_MSG    = encodeURIComponent("Olá! Vim pelo site e gostaria de saber mais sobre os imóveis.");

export default function LandingPage() {
  const [searchParams, setSearchParams] = useState<ImovelSearchParams | undefined>(undefined);
  const [selectedImovel, setSelectedImovel] = useState<Imovel | null>(null);

  const isContatoOpen = useMemo(() => Boolean(selectedImovel), [selectedImovel]);

  function handleSearch(params: ImovelSearchParams) {
    setSearchParams(params);
  }

  function handleOpenContato(imovel: Imovel) {
    setSelectedImovel(imovel);
  }

  function handleCloseContato() {
    setSelectedImovel(null);
  }

  return (
    <main className="bg-[var(--color-bg)] text-[var(--color-text)]">
      <Header />
      <Hero onSearch={handleSearch} />
      <CategoriasSection onFilter={handleSearch} />
      <ImoveisSection searchParams={searchParams} onContato={handleOpenContato} />
      <ContratosSection />
      <ReferenciasSection />
      <ServicosSection />
      <OndeEstamos />
      <Footer />

      <CheckoutModal
        open={isContatoOpen}
        imovel={selectedImovel}
        onClose={handleCloseContato}
      />

      {/* Botão flutuante WhatsApp */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        style={{
          position: "fixed",
          bottom: "1.75rem",
          right: "1.75rem",
          zIndex: 9999,
          width: "3.25rem",
          height: "3.25rem",
          borderRadius: "9999px",
          background: "#25d366",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.35)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1.1)";
          (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 28px rgba(0,0,0,0.45)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.35)";
        }}
      >
        {/* Ícone SVG do WhatsApp */}
        <svg viewBox="0 0 24 24" fill="white" width="28" height="28" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
      </a>
    </main>
  );
}

