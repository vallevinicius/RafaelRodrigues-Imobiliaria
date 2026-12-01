import type { Metadata } from "next";

// O painel não deve aparecer no Google.
export const metadata: Metadata = {
  title: "Painel | Rafael Rodrigues Imóveis",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
