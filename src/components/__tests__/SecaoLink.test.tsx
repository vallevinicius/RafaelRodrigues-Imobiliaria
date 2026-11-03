// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const nav = vi.hoisted(() => ({ pathname: "/", push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push }),
}));

import SecaoLink, { useRolarParaSecaoPendente } from "@/components/SecaoLink";

function Home() {
  useRolarParaSecaoPendente();
  return <section id="imoveis">x</section>;
}

beforeEach(() => {
  nav.pathname = "/";
  nav.push.mockReset();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("SecaoLink", () => {
  it("mantém href /#secao (funciona sem JS e em nova aba)", () => {
    render(<SecaoLink secao="imoveis">Imóveis</SecaoLink>);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/#imoveis");
  });

  it("na home: rola até a seção e NÃO coloca # na URL", () => {
    render(
      <>
        <SecaoLink secao="imoveis">Imóveis</SecaoLink>
        <section id="imoveis" />
      </>,
    );
    fireEvent.click(screen.getByRole("link"));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    expect(window.location.hash).toBe("");
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("fora da home: vai para / e guarda a seção para rolar depois", () => {
    nav.pathname = "/imovel/TESTE-01";
    render(<SecaoLink secao="servicos">Serviços</SecaoLink>);
    fireEvent.click(screen.getByRole("link"));
    expect(nav.push).toHaveBeenCalledWith("/");
    expect(sessionStorage.getItem("rolar-para-secao")).toBe("servicos");
    expect(window.location.hash).toBe("");
  });

  it("ctrl/cmd+clique e clique do meio deixam o navegador abrir em nova aba", () => {
    render(<SecaoLink secao="imoveis">Imóveis</SecaoLink>);
    const link = screen.getByRole("link");
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(link, { metaKey: true })).toBe(true);
    expect(fireEvent.click(link, { button: 1 })).toBe(true);
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("chama o onClick do chamador (ex.: fechar menu mobile)", () => {
    const onClick = vi.fn();
    render(<SecaoLink secao="imoveis" onClick={onClick}>Imóveis</SecaoLink>);
    fireEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("useRolarParaSecaoPendente", () => {
  it("na home, rola até a seção guardada e limpa o registro", () => {
    vi.useFakeTimers();
    sessionStorage.setItem("rolar-para-secao", "imoveis");
    // no jsdom tudo está em top=0; simula a seção longe do topo da tela
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 800 } as DOMRect);
    render(<Home />);
    vi.advanceTimersByTime(1500);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    expect(sessionStorage.getItem("rolar-para-secao")).toBeNull();
  });

  it("sem registro pendente não rola", () => {
    vi.useFakeTimers();
    render(<Home />);
    vi.advanceTimersByTime(300);
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
  });
});
