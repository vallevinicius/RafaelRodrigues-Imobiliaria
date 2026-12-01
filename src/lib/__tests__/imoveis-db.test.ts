import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ query: vi.fn() }));

import { query } from "@/lib/db";
import { getImovelByCodigo, getImoveisParaSitemap, getImoveisSimilares } from "@/lib/imoveis-db";

const queryMock = vi.mocked(query);

const linha = {
  id: 1, codigo: "TESTE-01", titulo: "Casa", descricao: "d", tipo: "casa", transacao: "venda",
  preco: "100.00", preco_locacao: null, preco_negociavel: 0, condominio: null, iptu: null,
  dormitorios: 1, suites: 0, banheiros: 1, vagas: 0, area_total: "50.00", area_construida: null,
  bairro: "Centro", cidade: "Saquarema", estado: "RJ", images: "[]", videos: null, atributos: "[]",
  destaque: 0, disponivel: 1, vendido: 0,
};

describe("getImovelByCodigo", () => {
  beforeEach(() => queryMock.mockReset());

  it("retorna o imóvel mapeado quando existe", async () => {
    queryMock.mockResolvedValueOnce([linha] as never);
    const imovel = await getImovelByCodigo("TESTE-01");
    expect(imovel?.codigo).toBe("TESTE-01");
    expect(imovel?.preco).toBe(100);
  });

  it("retorna null quando não existe", async () => {
    queryMock.mockResolvedValueOnce([] as never);
    expect(await getImovelByCodigo("NAO-EXISTE")).toBeNull();
  });

  it("só consulta imóveis disponíveis (indisponível = 404)", async () => {
    queryMock.mockResolvedValueOnce([] as never);
    await getImovelByCodigo("TESTE-11");
    expect(queryMock.mock.calls[0][0]).toMatch(/disponivel\s*=\s*1/);
  });

  it("envia o código como parâmetro, nunca concatenado no SQL (SQL injection)", async () => {
    queryMock.mockResolvedValueOnce([] as never);
    const malicioso = "x' OR '1'='1";
    await getImovelByCodigo(malicioso);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).not.toContain("OR '1'");
    expect(params).toEqual([malicioso]);
  });

  it("rejeita código vazio ou gigante sem consultar o banco", async () => {
    expect(await getImovelByCodigo("   ")).toBeNull();
    expect(await getImovelByCodigo("a".repeat(51))).toBeNull();
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("propaga erro do banco (a página trata e mostra 404)", async () => {
    queryMock.mockRejectedValueOnce(new Error("ECONNREFUSED"));
    await expect(getImovelByCodigo("TESTE-01")).rejects.toThrow("ECONNREFUSED");
  });
});

describe("getImoveisSimilares", () => {
  beforeEach(() => queryMock.mockReset());
  const base = { codigo: "TESTE-01", tipo: "casa", transacao: "venda", cidade: "Saquarema" } as never;

  it("exclui o próprio imóvel e só busca publicados, tudo parametrizado", async () => {
    queryMock.mockResolvedValueOnce([{ ...linha, codigo: "TESTE-02" }] as never);
    const lista = await getImoveisSimilares(base);
    expect(lista.map((i) => i.codigo)).toEqual(["TESTE-02"]);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).toContain("disponivel = 1");
    expect(sql).toContain("codigo <> ?");
    expect(params).toEqual(["TESTE-01", "casa", "venda", "Saquarema"]);
  });

  it("limita o LIMIT a um inteiro entre 1 e 6 (nunca injeta texto)", async () => {
    queryMock.mockResolvedValue([] as never);
    await getImoveisSimilares(base, 999);
    await getImoveisSimilares(base, -5);
    await getImoveisSimilares(base, "1; DROP TABLE imoveis" as never);
    const limites = queryMock.mock.calls.map(([sql]) => /LIMIT (\d+)\s*$/.exec(String(sql))?.[1]);
    expect(limites).toEqual(["6", "1", "3"]);
  });

  it("propaga erro do banco (a página decide ignorar)", async () => {
    queryMock.mockRejectedValueOnce(new Error("db off"));
    await expect(getImoveisSimilares(base)).rejects.toThrow("db off");
  });
});

describe("getImoveisParaSitemap", () => {
  beforeEach(() => queryMock.mockReset());

  it("lista só imóveis disponíveis, com código e data de atualização", async () => {
    const data = new Date("2026-11-20T10:00:00Z");
    queryMock.mockResolvedValueOnce([{ codigo: "TESTE-01", atualizado_em: data }] as never);
    const lista = await getImoveisParaSitemap();
    expect(queryMock.mock.calls[0][0]).toMatch(/disponivel\s*=\s*1/);
    expect(lista).toEqual([{ codigo: "TESTE-01", atualizadoEm: data }]);
  });

  it("usa undefined quando a data de atualização não existe", async () => {
    queryMock.mockResolvedValueOnce([{ codigo: "TESTE-02", atualizado_em: null }] as never);
    expect(await getImoveisParaSitemap()).toEqual([{ codigo: "TESTE-02", atualizadoEm: undefined }]);
  });
});
