import SecaoLink from "@/components/SecaoLink";
import Header from "@/components/Header";

export default function ImovelNaoEncontrado() {
  return (
    <>
      <Header />
      <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4 text-center text-[var(--color-text)]">
        <div>
          <p className="font-bold uppercase tracking-widest text-[var(--color-primary)]" style={{ fontSize: "var(--text-xs)" }}>
            Erro 404
          </p>
          <h1 className="mt-2" style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", fontWeight: 800 }}>
            Imóvel não encontrado
          </h1>
          <p className="mt-3 text-[var(--color-text-muted)]">
            Este imóvel pode ter sido vendido, alugado ou o link está incorreto.
          </p>
          <SecaoLink secao="imoveis" className="btn btn-primary mt-6 inline-flex">
            Ver todos os imóveis
          </SecaoLink>
        </div>
      </main>
    </>
  );
}
