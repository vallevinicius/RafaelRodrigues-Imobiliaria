// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
vi.mock("next/navigation", () => ({
  usePathname: () => "/imovel/TESTE-01",
  useRouter: () => ({ push: vi.fn() }),
}));

import ImovelDetalhe from "@/components/ImovelDetalhe";
import type { Imovel } from "@/types";

afterEach(cleanup);

const base: Imovel = {
  id: 1, codigo: "TESTE-01", titulo: "Casa de Teste", descricao: "Descrição da casa",
  tipo: "casa", transacao: "venda", preco: 1000000, dormitorios: 3, suites: 1, banheiros: 2, vagas: 2,
  areaTotal: 200, bairro: "Itaúna", cidade: "Saquarema", estado: "RJ",
  images: ["/a.jpg", "/b.jpg", "/c.jpg"], videos: [], atributos: [{ icon: "waves", label: "Piscina" }],
  disponivel: true,
};

describe("ImovelDetalhe", () => {
  it("mostra título, local, descrição e comodidades", () => {
    render(<ImovelDetalhe imovel={base} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Casa de Teste");
    expect(screen.getByText(/Itaúna, Saquarema/)).toBeTruthy();
    expect(screen.getByText("Descrição da casa")).toBeTruthy();
    expect(screen.getByText("Piscina")).toBeTruthy();
  });

  it("tem link de volta para a lista de imóveis", () => {
    render(<ImovelDetalhe imovel={base} />);
    const voltar = screen.getByRole("link", { name: /voltar para os imóveis/i });
    expect(voltar.getAttribute("href")).toBe("/#imoveis");
  });

  it("o botão de WhatsApp leva o código do imóvel", () => {
    render(<ImovelDetalhe imovel={base} />);
    const links = screen.getAllByRole("link", { name: /falar com o corretor/i });
    const href = links[0].getAttribute("href") ?? "";
    expect(href).toContain("https://wa.me/");
    expect(decodeURIComponent(href)).toContain("TESTE-01");
    expect(links[0].getAttribute("rel")).toContain("noopener");
  });

  it("mosaico mostra a foto principal e as laterais, sem lightbox aberto", () => {
    render(<ImovelDetalhe imovel={base} />);
    expect(screen.getByLabelText("Ampliar foto")).toBeTruthy();
    expect(screen.getByLabelText("Abrir foto 2")).toBeTruthy();
    expect(screen.getByLabelText("Abrir foto 3")).toBeTruthy();
    expect(screen.getByText("Ver todas as fotos (3)")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("mais de 5 mídias mostra +N na última foto lateral", () => {
    const images = Array.from({ length: 8 }, (_, i) => `/f${i}.jpg`);
    render(<ImovelDetalhe imovel={{ ...base, images }} />);
    expect(screen.getByText("+3")).toBeTruthy();
  });

  it("clicar na foto abre a foto ampliada e Esc fecha", () => {
    render(<ImovelDetalhe imovel={base} />);
    fireEvent.click(screen.getByLabelText("Ampliar foto"));
    expect(screen.getByRole("dialog", { name: "Mídia ampliada" }).textContent).toContain("1 / 3");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("clicar numa foto lateral abre exatamente aquela foto", () => {
    render(<ImovelDetalhe imovel={base} />);
    fireEvent.click(screen.getByLabelText("Abrir foto 3"));
    expect(screen.getByRole("dialog").textContent).toContain("3 / 3");
  });

  it("ampliada: setas da tela e do teclado navegam e voltam ao início", () => {
    render(<ImovelDetalhe imovel={base} />);
    fireEvent.click(screen.getByLabelText("Ampliar foto"));
    fireEvent.click(screen.getByLabelText("Próxima mídia"));
    expect(screen.getByRole("dialog").textContent).toContain("2 / 3");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByRole("dialog").textContent).toContain("1 / 3");
    fireEvent.click(screen.getByLabelText("Mídia anterior"));
    expect(screen.getByRole("dialog").textContent).toContain("3 / 3");
  });

  it("setas do teclado não fazem nada com a foto fechada", () => {
    render(<ImovelDetalhe imovel={base} />);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("ampliada: botão fechar e clique no fundo fecham; clique na foto não", () => {
    render(<ImovelDetalhe imovel={base} />);
    fireEvent.click(screen.getByLabelText("Ampliar foto"));
    fireEvent.click(screen.getByRole("dialog").querySelector("img")!);
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Fechar"));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByLabelText("Ampliar foto"));
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("trava a rolagem da página enquanto ampliada e libera ao fechar", () => {
    render(<ImovelDetalhe imovel={base} />);
    fireEvent.click(screen.getByLabelText("Ampliar foto"));
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("com uma só foto não há setas nem laterais", () => {
    render(<ImovelDetalhe imovel={{ ...base, images: ["/a.jpg"] }} />);
    expect(screen.queryByLabelText("Abrir foto 2")).toBeNull();
    fireEvent.click(screen.getByLabelText("Ampliar foto"));
    expect(screen.queryByLabelText("Próxima mídia")).toBeNull();
  });

  it("sem fotos nem vídeos não renderiza galeria", () => {
    render(<ImovelDetalhe imovel={{ ...base, images: [], videos: [] }} />);
    expect(screen.queryByLabelText("Galeria de fotos e vídeos")).toBeNull();
  });

  it("venda_locacao mostra os dois valores e preço negociável", () => {
    render(
      <ImovelDetalhe imovel={{ ...base, transacao: "venda_locacao", precoLocacao: 2400, precoNegociavel: true }} />,
    );
    expect(screen.getAllByText("Valor de locação").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Preço negociável").length).toBeGreaterThan(0);
  });

  it("vídeo do YouTube só aparece (como iframe de embed) ao abrir o botão de vídeo", () => {
    const { container } = render(
      <ImovelDetalhe imovel={{ ...base, images: ["/a.jpg"], videos: ["https://youtu.be/abc123"] }} />,
    );
    expect(container.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /vídeo/i }));
    expect(container.querySelector("iframe")?.getAttribute("src")).toContain("youtube.com/embed/abc123");
  });

  it("imóvel só com vídeo abre o vídeo pela foto principal", () => {
    const { container } = render(
      <ImovelDetalhe imovel={{ ...base, images: [], videos: ["https://youtu.be/abc123"] }} />,
    );
    fireEvent.click(screen.getByLabelText("Abrir vídeo"));
    expect(container.querySelector("iframe")).toBeTruthy();
  });
});
