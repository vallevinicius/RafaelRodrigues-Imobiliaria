import type { Metadata } from "next";
import "./globals.css";
import { SITE_URL, WHATSAPP_NUMBER } from "@/lib/imovel";

const TITULO = "Imobiliária em Saquarema | Rafael Rodrigues Imóveis";
const DESCRICAO =
  "Imobiliária em Saquarema/RJ: casas, apartamentos, coberturas e terrenos à venda e para alugar em Itaúna e região. Atendimento personalizado com corretor.";

// Dados da imobiliária para o Google (busca local: "imobiliária em Saquarema").
const imobiliariaJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Rafael Rodrigues Imóveis",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/icone-512.png`,
  image: `${SITE_URL}/brand/og-image.png`,
  description: DESCRICAO,
  telephone: `+${WHATSAPP_NUMBER}`,
  email: "contato@rafaelrodriguesimoveis.com.br",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Av. Oceânica, 1662 - Itaúna",
    addressLocality: "Saquarema",
    addressRegion: "RJ",
    postalCode: "28990-000",
    addressCountry: "BR",
  },
  geo: { "@type": "GeoCoordinates", latitude: -22.936022, longitude: -42.478502 },
  areaServed: [
    { "@type": "City", name: "Saquarema" },
    { "@type": "City", name: "Araruama" },
    { "@type": "AdministrativeArea", name: "Região dos Lagos" },
  ],
  sameAs: ["https://www.instagram.com/rafarodriguesimoveis/"],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: "/" },
  keywords: [
    "imobiliária em Saquarema",
    "imobiliária Saquarema",
    "corretor de imóveis Saquarema",
    "imóveis Saquarema",
    "apartamentos à venda Saquarema",
    "casas para alugar Saquarema",
    "imobiliária RJ",
    "comprar imóvel Saquarema",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/brand/icone-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
  openGraph: {
    title: TITULO,
    description: "Seu próximo imóvel em Saquarema está aqui. Fale com um corretor agora.",
    type: "website",
    url: "/",
    siteName: "Rafael Rodrigues Imóveis",
    locale: "pt_BR",
    images: [
      {
        url: "/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "Rafael Rodrigues | Corretor de Imóveis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(imobiliariaJsonLd) }}
        />
      </body>
    </html>
  );
}
