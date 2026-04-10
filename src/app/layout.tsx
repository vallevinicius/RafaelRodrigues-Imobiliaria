import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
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
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Rafael Rodrigues Imóveis — Venda e Locação em Saquarema",
    description: "Seu próximo imóvel está aqui. Fale com um corretor agora.",
    type: "website",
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
