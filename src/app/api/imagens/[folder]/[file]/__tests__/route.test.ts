import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { NextRequest } from "next/server";

let tmp: string;
const CONTEUDO = Buffer.alloc(300_000, 7);

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "imagens-"));
  fs.mkdirSync(path.join(tmp, "uploads", "lancamentos"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "uploads", "lancamentos", "v.mp4"), CONTEUDO);
  vi.spyOn(process, "cwd").mockReturnValue(tmp);
  vi.resetModules();
});
afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(tmp, { recursive: true, force: true });
});

async function get(folder: string, file: string, range?: string) {
  const { GET } = await import("../route");
  const req = new NextRequest("http://x/api/imagens/" + folder + "/" + file, range ? { headers: { range } } : undefined);
  return GET(req, { params: { folder, file } });
}

describe("GET /api/imagens/[folder]/[file]", () => {
  it("entrega o arquivo inteiro", async () => {
    const res = await get("lancamentos", "v.mp4");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("video/mp4");
    expect(Buffer.from(await res.arrayBuffer()).equals(CONTEUDO)).toBe(true);
  });

  it("Range devolve 206 só com o trecho pedido", async () => {
    const res = await get("lancamentos", "v.mp4", "bytes=10-19");
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 10-19/300000");
    expect((await res.arrayBuffer()).byteLength).toBe(10);
  });

  it("Range fora do arquivo devolve 416", async () => {
    expect((await get("lancamentos", "v.mp4", "bytes=999999-")).status).toBe(416);
  });

  it("cancelar no meio da leitura não gera erro não tratado", async () => {
    const erros: unknown[] = [];
    const onErr = (e: unknown) => erros.push(e);
    process.on("uncaughtException", onErr);
    const res = await get("lancamentos", "v.mp4");
    const reader = res.body!.getReader();
    await reader.read();
    await reader.cancel();
    await new Promise((r) => setTimeout(r, 100));
    process.off("uncaughtException", onErr);
    expect(erros).toEqual([]);
  });

  it("bloqueia path traversal e arquivo inexistente", async () => {
    expect((await get("..", "v.mp4")).status).toBe(404);
    expect((await get("lancamentos", "..%2Fx")).status).toBe(404);
    expect((await get("lancamentos", "nao-existe.mp4")).status).toBe(404);
  });
});
