import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://rafaelrodriguesimoveis.com"),
  title: "Rafael Rodrigues Imóveis — Venda e Locação em Saquarema",
  description:
    "Encontre o imóvel dos seus sonhos em Saquarema e região. Apartamentos, casas, coberturas e terrenos para compra, venda e locação com atendimento personalizado.",
  keywords: [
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
    title: "Rafael Rodrigues Imóveis — Venda e Locação em Saquarema",
    description: "Seu próximo imóvel está aqui. Fale com um corretor agora.",
    type: "website",
    locale: "pt_BR",
    images: [
      {
        url: "/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "Rafael Rodrigues — Corretor de Imóveis",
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
      <body className="antialiased">{children}</body>
    </html>
  );
}
