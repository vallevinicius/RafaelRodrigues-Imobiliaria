// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdir, mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

let tmp: string;
let remover: (url: string | null | undefined) => Promise<void>;

beforeAll(async () => {
  tmp = await mkdtemp(path.join(tmpdir(), "disco-"));
  vi.spyOn(process, "cwd").mockReturnValue(tmp);
  vi.resetModules();
  remover = (await import("@/lib/lancamento-disco")).removerArquivoLancamento;
});
afterAll(async () => {
  vi.restoreAllMocks();
  await rm(tmp, { recursive: true, force: true });
});

const existe = (p: string) => stat(p).then(() => true, () => false);

describe("removerArquivoLancamento", () => {
  it("apaga só o arquivo do lançamento", async () => {
    const dir = path.join(tmp, "uploads", "lancamentos");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "1-aa.mp4"), "x");
    await writeFile(path.join(dir, "2-bb.mp4"), "y");
    await remover("/api/imagens/lancamentos/1-aa.mp4");
    expect(await existe(path.join(dir, "1-aa.mp4"))).toBe(false);
    expect(await existe(path.join(dir, "2-bb.mp4"))).toBe(true);
  });

  it("ignora links externos (YouTube), null e URLs fora do padrão — nunca toca em outros arquivos", async () => {
    const fora = path.join(tmp, "fora.mp4");
    await writeFile(fora, "z");
    for (const u of ["https://youtu.be/abc", null, undefined, "", "/api/imagens/lancamentos/../../fora.mp4", "../fora.mp4"]) {
      await remover(u as never);
    }
    expect(await existe(fora)).toBe(true);
  });

  it("arquivo que já não existe não dá erro", async () => {
    await expect(remover("/api/imagens/lancamentos/9-zz.mp4")).resolves.toBeUndefined();
  });
});
