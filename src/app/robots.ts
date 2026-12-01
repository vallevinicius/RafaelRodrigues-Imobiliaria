import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/imovel";

// /robots.txt: libera o site público e fecha o painel e a API para os buscadores.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
