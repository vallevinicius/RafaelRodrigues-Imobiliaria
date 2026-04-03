"use client";

import { useMemo, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ImoveisSection from "@/components/ImoveisSection";
import ServicosSection from "@/components/ServicosSection";
import OndeEstamos from "@/components/OndeEstamos";
import Footer from "@/components/Footer";
import CheckoutModal from "@/components/ImovelModal";
import type { ImovelSearchParams, Imovel } from "@/types";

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
      <ImoveisSection searchParams={searchParams} onContato={handleOpenContato} />
      <ServicosSection />
      <OndeEstamos />
      <Footer />

      <CheckoutModal
        open={isContatoOpen}
        imovel={selectedImovel}
        onClose={handleCloseContato}
      />
    </main>
  );
}

