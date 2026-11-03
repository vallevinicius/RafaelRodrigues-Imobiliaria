import ImovelCard from "./ImovelCard";
import type { Imovel } from "@/types";

/** "Você também pode gostar": some se não houver outros imóveis publicados. */
export default function ImoveisSimilares({ imoveis }: { imoveis: Imovel[] }) {
  if (imoveis.length === 0) return null;

  return (
    <section aria-labelledby="similares-titulo" className="container-wide pb-20">
      <h2
        id="similares-titulo"
        className="mb-6 flex items-center gap-3 font-bold uppercase text-[var(--color-text)]"
        style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-xl)", letterSpacing: "0.06em" }}
      >
        <span className="h-6 w-1 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
        Você também pode gostar
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {imoveis.map((i) => (
          <ImovelCard key={i.id} imovel={i} />
        ))}
      </div>
    </section>
  );
}
