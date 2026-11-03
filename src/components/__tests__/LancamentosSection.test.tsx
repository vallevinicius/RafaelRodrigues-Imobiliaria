// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import LancamentosSection from "@/components/LancamentosSection";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const stubFetch = (data: unknown, ok = true) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, json: async () => data }));

const item = (id: number, videoUrl: string, extra = {}) => ({ id, titulo: `Lançamento ${id}`, videoUrl, ordem: id, ...extra });

describe("LancamentosSection", () => {
  it("mostra título da seção e um player por vídeo (embed do YouTube)", async () => {
    stubFetch([item(1, "https://youtu.be/abc123", { descricao: "Em breve" }), item(2, "https://vimeo.com/123456")]);
    const { container } = render(<LancamentosSection />);
    await waitFor(() => expect(screen.getByRole("heading", { name: "Lançamentos" })).toBeTruthy());
    const iframes = container.querySelectorAll("iframe");
    expect(iframes).toHaveLength(2);
    expect(iframes[0].getAttribute("src")).toContain("youtube.com/embed/abc123");
    expect(iframes[1].getAttribute("src")).toContain("player.vimeo.com/video/123456");
    expect(iframes[0].getAttribute("loading")).toBe("lazy");
    expect(screen.getByText("Em breve")).toBeTruthy();
    expect(container.querySelector("section")?.id).toBe("lancamentos");
  });

  it("arquivo de vídeo usa player nativo com controles", async () => {
    stubFetch([item(1, "/videos/a.mp4")]);
    const { container } = render(<LancamentosSection />);
    await waitFor(() => expect(container.querySelector("video")).toBeTruthy());
    expect(container.querySelector("video")?.hasAttribute("controls")).toBe(true);
  });

  it("nunca mostra mais de 4 vídeos", async () => {
    stubFetch(Array.from({ length: 6 }, (_, i) => item(i + 1, `https://youtu.be/v${i}`)));
    const { container } = render(<LancamentosSection />);
    await waitFor(() => expect(container.querySelectorAll("iframe")).toHaveLength(4));
  });

  it("sem lançamentos a seção some (nada de título vazio)", async () => {
    stubFetch([]);
    render(<LancamentosSection />);
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Lançamentos" })).toBeNull());
    expect(document.getElementById("lancamentos")).toBeNull();
  });

  it("erro na API ou resposta inesperada também esconde a seção", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("rede")));
    render(<LancamentosSection />);
    await waitFor(() => expect(document.getElementById("lancamentos")).toBeNull());
    cleanup();
    stubFetch({ error: "x" });
    render(<LancamentosSection />);
    await waitFor(() => expect(document.getElementById("lancamentos")).toBeNull());
  });
});
