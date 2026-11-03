import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImovelDetalhe from "@/components/ImovelDetalhe";
import ImoveisSimilares from "@/components/ImoveisSimilares";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { getImovelByCodigo, getImoveisSimilares } from "@/lib/imoveis-db";
import { SITE_URL, imovelHref, resumo, safeDecodeParam } from "@/lib/imovel";
import type { Imovel } from "@/types";

// Os dados vêm do banco e mudam pelo painel admin: sempre renderiza no servidor.
export const dynamic = "force-dynamic";

interface PageProps {
  params: { codigo: string };
}

async function carregar(params: PageProps["params"]): Promise<Imovel | null> {
  try {
    return await getImovelByCodigo(safeDecodeParam(params.codigo));
  } catch (err) {
    console.error("[GET /imovel/:codigo]", err);
    return null;
  }
}

// Os parecidos são um extra: se a consulta falhar, a página do imóvel continua funcionando.
async function carregarSimilares(imovel: Imovel): Promise<Imovel[]> {
  try {
    return await getImoveisSimilares(imovel, 3);
  } catch (err) {
    console.error("[GET /imovel/:codigo similares]", err);
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const imovel = await carregar(params);
  if (!imovel) {
    return { title: "Imóvel não encontrado | Rafael Rodrigues Imóveis", robots: { index: false } };
  }

  const titulo = `${imovel.titulo} | ${imovel.bairro}, ${imovel.cidade}/${imovel.estado}`;
  const descricao = resumo(imovel.descricao);
  const foto = imovel.images.find((u) => u.trim() !== "");
  const url = imovelHref(imovel.codigo);

  return {
    title: `${titulo} | Rafael Rodrigues Imóveis`,
    description: descricao,
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      description: descricao,
      type: "website",
      url,
      locale: "pt_BR",
      ...(foto ? { images: [{ url: foto, alt: imovel.titulo }] } : {}),
    },
    twitter: { card: "summary_large_image", ...(foto ? { images: [foto] } : {}) },
  };
}

export default async function ImovelPage({ params }: PageProps) {
  const imovel = await carregar(params);
  if (!imovel) notFound();

  const foto = imovel.images.find((u) => u.trim() !== "");
  const similares = await carregarSimilares(imovel);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: imovel.titulo,
    description: resumo(imovel.descricao, 300),
    url: `${SITE_URL}${imovelHref(imovel.codigo)}`,
    ...(foto ? { image: foto } : {}),
    offers: {
      "@type": "Offer",
      price: imovel.preco,
      priceCurrency: "BRL",
    },
    contentLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: imovel.cidade,
        addressRegion: imovel.estado,
        addressCountry: "BR",
        streetAddress: imovel.bairro,
      },
    },
  };

  return (
    <>
      <Header />
      <main className="bg-[var(--color-bg)] text-[var(--color-text)]">
        <ImovelDetalhe imovel={imovel} />
        <ImoveisSimilares imoveis={similares} />
      </main>
      <Footer />
      <WhatsAppFloat
        message={`Olá! Tenho interesse no imóvel ${imovel.titulo} (Cód. ${imovel.codigo}).`}
      />
      {/* "<" escapado para o texto vindo do banco não conseguir fechar a tag <script> */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
