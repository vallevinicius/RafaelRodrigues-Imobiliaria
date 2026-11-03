import { describe, expect, it } from "vitest";
import { rowToImovel, safeParseAtributos, safeParseStringArray, type ImovelRow } from "@/lib/imovel-mapper";

function row(overrides: Record<string, unknown> = {}): ImovelRow {
  return {
    id: 7,
    codigo: "CS-01",
    titulo: "Casa",
    descricao: "Desc",
    tipo: "casa",
    transacao: "venda",
    preco: "1890000.00",
    preco_locacao: null,
    preco_negociavel: 1,
    condominio: null,
    iptu: "4200.00",
    dormitorios: 4,
    suites: 3,
    banheiros: 5,
    vagas: 3,
    area_total: "420.00",
    area_construida: null,
    bairro: "Itaúna",
    cidade: "Saquarema",
    estado: "RJ",
    images: '["a.jpg","b.jpg"]',
    videos: null,
    atributos: '[{"icon":"waves","label":"Piscina"}]',
    destaque: 1,
    disponivel: 1,
    vendido: 0,
    ...overrides,
  } as ImovelRow;
}

describe("rowToImovel", () => {
  it("converte DECIMAL (string) em number e flags em boolean", () => {
    const i = rowToImovel(row());
    expect(i.preco).toBe(1890000);
    expect(i.areaTotal).toBe(420);
    expect(i.iptu).toBe(4200);
    expect(i.destaque).toBe(true);
    expect(i.vendido).toBe(false);
    expect(i.precoNegociavel).toBe(true);
  });
  it("campos opcionais nulos viram undefined", () => {
    const i = rowToImovel(row());
    expect(i.precoLocacao).toBeUndefined();
    expect(i.condominio).toBeUndefined();
    expect(i.areaConstruida).toBeUndefined();
  });
  it("parseia JSON de imagens e atributos", () => {
    const i = rowToImovel(row());
    expect(i.images).toEqual(["a.jpg", "b.jpg"]);
    expect(i.atributos).toEqual([{ icon: "waves", label: "Piscina" }]);
    expect(i.videos).toEqual([]);
  });
  it("aceita JSON já parseado pelo driver", () => {
    const i = rowToImovel(row({ images: ["x.jpg"] }));
    expect(i.images).toEqual(["x.jpg"]);
  });
  it("JSON corrompido vira lista vazia (não derruba a página)", () => {
    const i = rowToImovel(row({ images: "{quebrado", atributos: "nao-json" }));
    expect(i.images).toEqual([]);
    expect(i.atributos).toEqual([]);
  });
});

describe("safeParse*", () => {
  it("filtra itens não-string", () => {
    expect(safeParseStringArray('["a", 1, null, "b"]')).toEqual(["a", "b"]);
  });
  it("valores inesperados viram []", () => {
    expect(safeParseStringArray(42)).toEqual([]);
    expect(safeParseStringArray('{"a":1}')).toEqual([]);
    expect(safeParseAtributos(undefined)).toEqual([]);
    expect(safeParseAtributos('{"a":1}')).toEqual([]);
  });
});
