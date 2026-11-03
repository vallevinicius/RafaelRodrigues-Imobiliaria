import { describe, expect, it } from "vitest";
import {
  buildMediaItems,
  ensureUrlProtocol,
  getInstagramEmbedUrl,
  getVimeoId,
  getYouTubeId,
  isDirectVideoUrl,
  toVideoMedia,
} from "@/lib/media";

describe("ensureUrlProtocol", () => {
  it("adiciona https quando falta protocolo", () => {
    expect(ensureUrlProtocol("youtu.be/abc")).toBe("https://youtu.be/abc");
  });
  it("mantém http(s) e caminhos locais", () => {
    expect(ensureUrlProtocol("http://x.com")).toBe("http://x.com");
    expect(ensureUrlProtocol("/imoveis/a/b.mp4")).toBe("/imoveis/a/b.mp4");
  });
  it("devolve vazio para entrada vazia", () => {
    expect(ensureUrlProtocol("   ")).toBe("");
  });
});

describe("getYouTubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=abc123", "abc123"],
    ["https://youtu.be/abc123", "abc123"],
    ["https://www.youtube.com/shorts/abc123", "abc123"],
    ["https://www.youtube.com/embed/abc123", "abc123"],
    ["youtube.com/live/abc123", "abc123"],
  ])("extrai o id de %s", (url, id) => {
    expect(getYouTubeId(url)).toBe(id);
  });
  it("retorna null para outros sites e URLs inválidas", () => {
    expect(getYouTubeId("https://exemplo.com/watch?v=abc")).toBeNull();
    expect(getYouTubeId("https://youtube.com.evil.com/watch?v=abc")).toBeNull();
    expect(getYouTubeId("http://")).toBeNull();
  });
});

describe("getVimeoId", () => {
  it("extrai o id numérico", () => {
    expect(getVimeoId("https://vimeo.com/123456")).toBe("123456");
    expect(getVimeoId("https://player.vimeo.com/video/987")).toBe("987");
  });
  it("rejeita id não numérico", () => {
    expect(getVimeoId("https://vimeo.com/canal/abc")).toBeNull();
  });
});

describe("getInstagramEmbedUrl", () => {
  it("monta a URL de embed para reel/p/tv", () => {
    expect(getInstagramEmbedUrl("https://www.instagram.com/reel/XYZ/")).toBe(
      "https://www.instagram.com/reel/XYZ/embed",
    );
  });
  it("rejeita perfis e outros hosts", () => {
    expect(getInstagramEmbedUrl("https://instagram.com/rafael")).toBeNull();
    expect(getInstagramEmbedUrl("https://instagram.com/stories/x/1")).toBeNull();
    expect(getInstagramEmbedUrl("https://evil.com/reel/XYZ")).toBeNull();
  });
});

describe("isDirectVideoUrl", () => {
  it("reconhece extensões de vídeo, inclusive com querystring", () => {
    expect(isDirectVideoUrl("/imoveis/a/v.mp4")).toBe(true);
    expect(isDirectVideoUrl("https://cdn.com/v.WEBM?x=1")).toBe(true);
  });
  it("não confunde com imagem", () => {
    expect(isDirectVideoUrl("https://cdn.com/foto.jpg")).toBe(false);
  });
});

describe("toVideoMedia", () => {
  it("classifica por plataforma", () => {
    expect(toVideoMedia("https://youtu.be/abc")).toMatchObject({
      platform: "youtube",
      embedSrc: "https://www.youtube.com/embed/abc?rel=0&modestbranding=1",
    });
    expect(toVideoMedia("https://vimeo.com/55")).toMatchObject({ platform: "vimeo" });
    expect(toVideoMedia("https://instagram.com/p/AB/")).toMatchObject({ platform: "instagram" });
    expect(toVideoMedia("/imoveis/a/v.mp4")).toMatchObject({ platform: "file" });
    expect(toVideoMedia("https://qualquer.com/pagina")).toMatchObject({ platform: "url" });
  });
  it("nunca gera embed para hosts desconhecidos (evita iframe arbitrário)", () => {
    expect(toVideoMedia("https://evil.com/x").kind === "video" && (toVideoMedia("https://evil.com/x") as { embedSrc?: string }).embedSrc).toBeFalsy();
  });
});

describe("buildMediaItems", () => {
  it("põe fotos antes dos vídeos e ignora vazios", () => {
    const items = buildMediaItems({
      images: ["a.jpg", "  ", "b.jpg"],
      videos: ["", "https://youtu.be/abc"],
    });
    expect(items.map((i) => i.kind)).toEqual(["image", "image", "video"]);
  });
  it("funciona sem vídeos", () => {
    expect(buildMediaItems({ images: ["a.jpg"] })).toHaveLength(1);
  });
  it("retorna lista vazia sem mídia", () => {
    expect(buildMediaItems({ images: [], videos: [] })).toEqual([]);
  });
});
