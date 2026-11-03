// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ImoveisSimilares from "@/components/ImoveisSimilares";
import type { Imovel } from "@/types";

afterEach(cleanup);

const mk = (id: number, codigo: string): Imovel => ({
  id, codigo, titulo: `Imóvel ${codigo}`, descricao: "d", tipo: "casa", transacao: "venda", preco: 1,
  dormitorios: 1, suites: 0, banheiros: 1, vagas: 0, areaTotal: 10, bairro: "B", cidade: "C", estado: "RJ",
  images: ["/a.jpg"], videos: [], atributos: [], disponivel: true,
});

describe("ImoveisSimilares", () => {
  it("lista os imóveis com link para a página de cada um", () => {
    render(<ImoveisSimilares imoveis={[mk(1, "A-1"), mk(2, "B 2")]} />);
    expect(screen.getByRole("heading", { name: "Você também pode gostar" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Imóvel A-1" }).getAttribute("href")).toBe("/imovel/A-1");
    expect(screen.getByRole("link", { name: "Imóvel B 2" }).getAttribute("href")).toBe("/imovel/B%202");
  });

  it("não renderiza nada quando não há parecidos", () => {
    const { container } = render(<ImoveisSimilares imoveis={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
