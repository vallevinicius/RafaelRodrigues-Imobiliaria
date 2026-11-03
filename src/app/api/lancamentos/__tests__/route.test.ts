import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/db", () => ({ query: vi.fn(), initDb: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/api-store", () => ({
  checkAuth: (h: string | null) => h === "Bearer segredo-de-teste",
}));

vi.mock("@/lib/lancamento-disco", () => ({ removerArquivoLancamento: vi.fn().mockResolvedValue(undefined) }));

import { query } from "@/lib/db";
import { removerArquivoLancamento } from "@/lib/lancamento-disco";
import { GET, POST } from "@/app/api/lancamentos/route";
import { DELETE } from "@/app/api/lancamentos/[id]/route";

const q = vi.mocked(query);
const ADMIN = { authorization: "Bearer segredo-de-teste" };
const corpo = { titulo: "Residencial Mar", videoUrl: "https://youtu.be/abc123", ordem: 1 };

const req = (method: string, body?: unknown, headers: Record<string, string> = {}) =>
  new NextRequest("http://localhost/api/lancamentos", {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

const linha = { id: 1, titulo: "T", descricao: null, video_url: "https://youtu.be/a", ordem: 1, ativo: 1 };

beforeEach(() => {
  q.mockReset();
  vi.mocked(removerArquivoLancamento).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/lancamentos", () => {
  it("público: só ativos, limitado, sem campo ativo", async () => {
    q.mockResolvedValueOnce([linha] as never);
    const res = await GET(req("GET"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ id: 1, titulo: "T", videoUrl: "https://youtu.be/a", ordem: 1 }]);
    const sql = String(q.mock.calls[0][0]);
    expect(sql).toContain("ativo = 1");
    expect(sql).toMatch(/LIMIT 4/);
  });

  it("admin: vê todos, inclusive ocultos, com ativo", async () => {
    q.mockResolvedValueOnce([{ ...linha, ativo: 0 }] as never);
    const body = await (await GET(req("GET", undefined, ADMIN))).json();
    expect(body[0].ativo).toBe(false);
    expect(String(q.mock.calls[0][0])).not.toContain("ativo = 1");
  });

  it("erro do banco vira 500 sem vazar a mensagem", async () => {
    q.mockRejectedValueOnce(new Error("senha do banco: abc"));
    const res = await GET(req("GET"));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("senha");
  });
});

describe("POST /api/lancamentos", () => {
  it("401 sem token ou com token errado, e nada é gravado", async () => {
    expect((await POST(req("POST", corpo))).status).toBe(401);
    expect((await POST(req("POST", corpo, { authorization: "Bearer errado" }))).status).toBe(401);
    expect(q).not.toHaveBeenCalled();
  });

  it("400 para JSON quebrado e para dados inválidos (javascript:)", async () => {
    expect((await POST(req("POST", "{quebrado", ADMIN))).status).toBe(400);
    const r = await POST(req("POST", { ...corpo, videoUrl: "javascript:alert(1)" }, ADMIN));
    expect(r.status).toBe(400);
    expect(q).not.toHaveBeenCalled();
  });

  it("cria com INSERT parametrizado", async () => {
    q.mockResolvedValueOnce({ insertId: 9, affectedRows: 1 } as never);
    const res = await POST(req("POST", corpo, ADMIN));
    expect(await res.json()).toEqual({ ok: true, id: 9 });
    const [sql, params] = q.mock.calls[0];
    expect(String(sql)).toContain("INSERT INTO lancamentos");
    expect(params).toEqual(["Residencial Mar", null, "https://youtu.be/abc123", 1, 1]);
  });

  it("atualiza quando vem id; 404 se não existir", async () => {
    q.mockResolvedValueOnce([{ video_url: "https://youtu.be/abc123" }] as never); // SELECT do vídeo antigo
    q.mockResolvedValueOnce({ affectedRows: 1 } as never);
    expect((await POST(req("POST", { ...corpo, id: 3 }, ADMIN))).status).toBe(200);
    expect(String(q.mock.calls[1][0])).toContain("UPDATE lancamentos");
    expect(removerArquivoLancamento).not.toHaveBeenCalled(); // mesmo vídeo: nada a apagar

    q.mockReset();
    q.mockResolvedValueOnce([] as never);
    q.mockResolvedValueOnce({ affectedRows: 0 } as never);
    expect((await POST(req("POST", { ...corpo, id: 99 }, ADMIN))).status).toBe(404);
  });

  it("ao trocar o vídeo, apaga o arquivo antigo do disco", async () => {
    const antigo = "/api/imagens/lancamentos/1700-abc123.mp4";
    q.mockResolvedValueOnce([{ video_url: antigo }] as never);
    q.mockResolvedValueOnce({ affectedRows: 1 } as never);
    await POST(req("POST", { ...corpo, id: 3 }, ADMIN));
    expect(removerArquivoLancamento).toHaveBeenCalledWith(antigo);
  });

  it("409 quando a posição já está ocupada (ER_DUP_ENTRY)", async () => {
    q.mockRejectedValueOnce(Object.assign(new Error("Duplicate entry '1' for key 'uq'"), { code: "ER_DUP_ENTRY" }));
    const res = await POST(req("POST", corpo, ADMIN));
    expect(res.status).toBe(409);
    expect(JSON.stringify(await res.json())).not.toContain("Duplicate entry");
  });

  it("outro erro do banco vira 500 genérico", async () => {
    q.mockRejectedValueOnce(new Error("boom"));
    expect((await POST(req("POST", corpo, ADMIN))).status).toBe(500);
  });
});

describe("DELETE /api/lancamentos/:id", () => {
  const del = (id: string, headers: Record<string, string> = {}) =>
    DELETE(req("DELETE", undefined, headers), { params: { id } });

  it("401 sem token", async () => {
    expect((await del("1")).status).toBe(401);
    expect(q).not.toHaveBeenCalled();
  });

  it("400 para id inválido (texto, zero, decimal, injeção)", async () => {
    for (const id of ["abc", "0", "1.5", "1; DROP TABLE lancamentos"]) {
      expect((await del(id, ADMIN)).status, id).toBe(400);
    }
    expect(q).not.toHaveBeenCalled();
  });

  it("exclui com id parametrizado e apaga o arquivo do vídeo", async () => {
    const arquivo = "/api/imagens/lancamentos/1700-abc123.webm";
    q.mockResolvedValueOnce([{ video_url: arquivo }] as never);
    q.mockResolvedValueOnce({} as never);
    expect((await del("5", ADMIN)).status).toBe(200);
    expect(q).toHaveBeenCalledWith("DELETE FROM lancamentos WHERE id = ?", [5]);
    expect(removerArquivoLancamento).toHaveBeenCalledWith(arquivo);
  });
});
