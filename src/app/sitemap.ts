import type { MetadataRoute } from "next";
import { getImoveisParaSitemap } from "@/lib/imoveis-db";
import { SITE_URL, imovelHref } from "@/lib/imovel";

// Os imóveis mudam pelo painel admin: gera o sitemap a cada requisição.
export const dynamic = "force-dynamic";

// /sitemap.xml: a home lista os imóveis só no navegador, então é por aqui
// que o Google descobre as páginas /imovel/<codigo>.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const home: MetadataRoute.Sitemap[number] = {
    url: SITE_URL,
    changeFrequency: "daily",
    priority: 1,
  };

  try {
    const imoveis = await getImoveisParaSitemap();
    return [
      home,
      ...imoveis.map((i) => ({
        url: `${SITE_URL}${imovelHref(i.codigo)}`,
        lastModified: i.atualizadoEm,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch (err) {
    // Banco fora do ar não pode derrubar o sitemap: entrega ao menos a home.
    console.error("[GET /sitemap.xml]", err);
    return [home];
  }
}
