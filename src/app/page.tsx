"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategoriasSection from "@/components/CategoriasSection";
import LancamentosSection from "@/components/LancamentosSection";
import ImoveisSection from "@/components/ImoveisSection";
import ServicosSection from "@/components/ServicosSection";
import ContratosSection from "@/components/ContratosSection";
import ReferenciasSection from "@/components/ReferenciasSection";
import OndeEstamos from "@/components/OndeEstamos";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { useRolarParaSecaoPendente } from "@/components/SecaoLink";
import type { ImovelSearchParams } from "@/types";

export default function LandingPage() {
  useRolarParaSecaoPendente();
  const [searchParams, setSearchParams] = useState<ImovelSearchParams | undefined>(undefined);

  return (
    <main className="bg-[var(--color-bg)] text-[var(--color-text)]">
      <Header />
      <Hero onSearch={setSearchParams} />
      <LancamentosSection />
      <CategoriasSection onFilter={setSearchParams} />
      <ImoveisSection searchParams={searchParams} />
      <ContratosSection />
      <ReferenciasSection />
      <ServicosSection />
      <OndeEstamos />
      <Footer />
      <WhatsAppFloat />
    </main>
  );
}
