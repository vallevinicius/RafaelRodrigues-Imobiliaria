import { describe, expect, it } from "vitest";
import {
  WHATSAPP_NUMBER,
  buildWhatsAppUrl,
  imovelHref,
  precoLabel,
  resumo,
  safeDecodeParam,
  tipoNegocioLabel,
} from "@/lib/imovel";

describe("imovelHref", () => {
  it("monta o caminho da página do imóvel", () => {
    expect(imovelHref("TESTE-01")).toBe("/imovel/TESTE-01");
  });
  it("codifica caracteres especiais (sem escapar do caminho)", () => {
    expect(imovelHref("AP 01/../x?y#z")).toBe("/imovel/AP%2001%2F..%2Fx%3Fy%23z");
  });
});

describe("safeDecodeParam", () => {
  it("decodifica", () => {
    expect(safeDecodeParam("AP%2001")).toBe("AP 01");
  });
  it("não estoura com sequência inválida", () => {
    expect(safeDecodeParam("%E0%A4%A")).toBe("%E0%A4%A");
  });
});

describe("rótulos", () => {
  it("tipoNegocioLabel", () => {
    expect(tipoNegocioLabel("venda")).toBe("Venda");
    expect(tipoNegocioLabel("locacao")).toBe("Locação");
    expect(tipoNegocioLabel("temporada")).toBe("Temporada");
    expect(tipoNegocioLabel("venda_locacao")).toBe("Venda e Locação");
  });
  it("precoLabel", () => {
    expect(precoLabel("venda")).toBe("Valor de venda");
    expect(precoLabel("venda_locacao")).toBe("Valor de venda");
    expect(precoLabel("locacao")).toBe("Aluguel mensal");
    expect(precoLabel("temporada")).toBe("Diária / Semana");
  });
});

describe("buildWhatsAppUrl", () => {
  it("usa o número do corretor e codifica a mensagem", () => {
    const url = buildWhatsAppUrl({
      titulo: "Casa & Piscina",
      codigo: "CS-01",
      bairro: "Itaúna",
      cidade: "Saquarema",
      estado: "RJ",
    });
    expect(url.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`)).toBe(true);
    const texto = decodeURIComponent(url.split("?text=")[1]);
    expect(texto).toContain("Casa & Piscina");
    expect(texto).toContain("CS-01");
    expect(texto).toContain("Itaúna");
    expect(url).not.toContain(" ");
  });
});

describe("resumo", () => {
  it("mantém textos curtos e normaliza espaços", () => {
    expect(resumo("  olá   mundo \n ")).toBe("olá mundo");
  });
  it("corta textos longos em palavra inteira com reticências", () => {
    const longo = "palavra ".repeat(60);
    const r = resumo(longo, 100);
    expect(r.length).toBeLessThanOrEqual(100);
    expect(r.endsWith("…")).toBe(true);
    expect(r).not.toMatch(/palav…$/);
  });
});
