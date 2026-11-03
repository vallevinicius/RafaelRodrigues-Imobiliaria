import { describe, expect, it } from "vitest";
import { rowToLancamento, validarLancamento, type LancamentoRow } from "@/lib/lancamentos";

const ok = { titulo: "Residencial Mar", descricao: "Em breve", videoUrl: "https://youtu.be/abc123", ordem: 1 };

describe("validarLancamento", () => {
  it("aceita um corpo válido (YouTube) e normaliza", () => {
    const r = validarLancamento({ ...ok, titulo: "  Residencial Mar  " });
    expect(r).toEqual({
      ok: true,
      data: { id: undefined, titulo: "Residencial Mar", descricao: "Em breve", videoUrl: "https://youtu.be/abc123", ordem: 1, ativo: true },
    });
  });

  it("aceita Vimeo, Instagram e arquivo .mp4; link sem protocolo ganha https", () => {
    expect(validarLancamento({ ...ok, videoUrl: "https://vimeo.com/123456" }).ok).toBe(true);
    expect(validarLancamento({ ...ok, videoUrl: "https://www.instagram.com/reel/Cabc123/" }).ok).toBe(true);
    expect(validarLancamento({ ...ok, videoUrl: "/api/imagens/lancamentos/1700-abc123.mp4" }).ok).toBe(true);
    const r = validarLancamento({ ...ok, videoUrl: "youtu.be/abc123" });
    expect(r.ok && r.data.videoUrl).toBe("https://youtu.be/abc123");
  });

  it("descrição vazia vira null e ativo=false é respeitado", () => {
    const r = validarLancamento({ ...ok, descricao: "  ", ativo: false });
    expect(r.ok && r.data.descricao).toBeNull();
    expect(r.ok && r.data.ativo).toBe(false);
  });

  it("rejeita corpo inválido, título vazio ou longo demais", () => {
    expect(validarLancamento(null).ok).toBe(false);
    expect(validarLancamento("x").ok).toBe(false);
    expect(validarLancamento({ ...ok, titulo: "   " }).ok).toBe(false);
    expect(validarLancamento({ ...ok, titulo: "a".repeat(151) }).ok).toBe(false);
    expect(validarLancamento({ ...ok, descricao: "a".repeat(301) }).ok).toBe(false);
  });

  it("posição só de 1 a 4, inteira", () => {
    for (const ordem of [0, 5, -1, 1.5, "abc", undefined, NaN]) {
      expect(validarLancamento({ ...ok, ordem }).ok).toBe(false);
    }
    expect(validarLancamento({ ...ok, ordem: "4" }).ok).toBe(true);
  });

  it("segurança: bloqueia javascript:, data:, file: e links sem vídeo reconhecível", () => {
    for (const videoUrl of [
      "javascript:alert(1)",
      "JaVaScRiPt:alert(1)",
      "data:text/html;base64,PHNjcmlwdD4=",
      "file:///etc/passwd",
      "/etc/passwd.mp4",
      "/videos/qualquer.mp4",
      "/api/imagens/lancamentos/../../x.mp4",
      "/api/imagens/outra-pasta/a.mp4",
      "/api/imagens/lancamentos/a.exe",
      "ftp://x.com/a.mp4",
      "https://site-qualquer.com/pagina",
      "",
      "   ",
    ]) {
      expect(validarLancamento({ ...ok, videoUrl }).ok, videoUrl).toBe(false);
    }
  });

  it("rejeita link com mais de 500 caracteres e id inválido", () => {
    expect(validarLancamento({ ...ok, videoUrl: "https://youtu.be/" + "a".repeat(500) }).ok).toBe(false);
    expect(validarLancamento({ ...ok, id: "abc" }).ok).toBe(false);
    expect(validarLancamento({ ...ok, id: 0 }).ok).toBe(false);
    const r = validarLancamento({ ...ok, id: 7 });
    expect(r.ok && r.data.id).toBe(7);
  });
});

describe("rowToLancamento", () => {
  const row = { id: 1, titulo: "T", descricao: null, video_url: "https://youtu.be/a", ordem: 2, ativo: 1 } as LancamentoRow;

  it("público não expõe o campo ativo; descrição nula vira undefined", () => {
    const l = rowToLancamento(row);
    expect(l).toEqual({ id: 1, titulo: "T", descricao: undefined, videoUrl: "https://youtu.be/a", ordem: 2 });
    expect("ativo" in l).toBe(false);
  });

  it("admin recebe ativo como boolean", () => {
    expect(rowToLancamento({ ...row, ativo: 0 } as LancamentoRow, true).ativo).toBe(false);
  });
});
