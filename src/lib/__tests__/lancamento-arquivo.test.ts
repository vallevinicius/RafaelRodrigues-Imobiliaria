import { describe, expect, it } from "vitest";
import { detectarVideo, isArquivoLancamento, nomeArquivoLancamento } from "@/lib/lancamento-arquivo";

const mp4 = Uint8Array.from([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
const webm = Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]);

describe("detectarVideo (confere o conteúdo, não o nome)", () => {
  it("reconhece MP4 (ftyp) e WebM (EBML)", () => {
    expect(detectarVideo(mp4)).toBe("mp4");
    expect(detectarVideo(webm)).toBe("webm");
  });
  it("rejeita executável, HTML, imagem e arquivo vazio/curto", () => {
    expect(detectarVideo(new TextEncoder().encode("MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00"))).toBeNull();
    expect(detectarVideo(new TextEncoder().encode("<html><script>alert(1)"))).toBeNull();
    expect(detectarVideo(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBeNull();
    expect(detectarVideo(new Uint8Array(0))).toBeNull();
    expect(detectarVideo(mp4.slice(0, 8))).toBeNull(); // curto demais para decidir
  });
});

describe("isArquivoLancamento / nomeArquivoLancamento", () => {
  it("aceita só o padrão gerado pelo upload", () => {
    expect(isArquivoLancamento("/api/imagens/lancamentos/1700-abc123.mp4")).toBe(true);
    expect(nomeArquivoLancamento("/api/imagens/lancamentos/1700-abc123.webm")).toBe("1700-abc123.webm");
  });
  it("bloqueia path traversal, outras pastas, extensões e URLs externas", () => {
    for (const u of [
      "/api/imagens/lancamentos/../../../etc/passwd.mp4",
      "/api/imagens/lancamentos/..%2f..%2fx.mp4",
      "/api/imagens/lancamentos/a/b.mp4",
      "/api/imagens/imovel-1/a.mp4",
      "/api/imagens/lancamentos/a.exe",
      "/api/imagens/lancamentos/.mp4",
      "https://x.com/api/imagens/lancamentos/a.mp4",
      "",
    ]) {
      expect(isArquivoLancamento(u), u).toBe(false);
      expect(nomeArquivoLancamento(u), u).toBeNull();
    }
  });
});
