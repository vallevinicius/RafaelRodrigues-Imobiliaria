// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

vi.mock("@/lib/api-store", () => ({ checkAuth: (h: string | null) => h === "Bearer segredo-de-teste" }));

const ADMIN = { authorization: "Bearer segredo-de-teste" };
const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]), Buffer.alloc(5000, 7)]);

let tmp: string;
let POST: (req: NextRequest) => Promise<Response>;
let GETimg: (req: NextRequest, ctx: { params: { folder: string; file: string } }) => Promise<Response>;

beforeAll(async () => {
  tmp = await mkdtemp(path.join(tmpdir(), "lanc-"));
  vi.spyOn(process, "cwd").mockReturnValue(tmp); // uploads/ vai para a pasta temporária
  vi.resetModules();
  POST = (await import("@/app/api/lancamentos/upload/route")).POST;
  GETimg = (await import("@/app/api/imagens/[folder]/[file]/route")).GET;
});
afterAll(async () => {
  vi.restoreAllMocks();
  await rm(tmp, { recursive: true, force: true });
});
beforeEach(async () => {
  await rm(path.join(tmp, "uploads"), { recursive: true, force: true });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const enviar = (body: BodyInit | null, headers: Record<string, string> = {}) =>
  POST(new NextRequest("http://localhost/api/lancamentos/upload", { method: "POST", headers, body, duplex: "half" } as never));

const arquivosGravados = async () => readdir(path.join(tmp, "uploads", "lancamentos")).catch(() => [] as string[]);

describe("POST /api/lancamentos/upload", () => {
  it("401 sem token, e nada é gravado", async () => {
    const r = await enviar(MP4, { "content-type": "video/mp4" });
    expect(r.status).toBe(401);
    expect(await arquivosGravados()).toEqual([]);
  });

  it("grava um MP4 válido com nome aleatório e devolve a URL", async () => {
    const r = await enviar(MP4, { ...ADMIN, "content-type": "video/mp4" });
    expect(r.status).toBe(200);
    const { url } = await r.json();
    expect(url).toMatch(/^\/api\/imagens\/lancamentos\/\d+-[0-9a-f]{12}\.mp4$/);
    const nome = url.split("/").pop();
    expect((await readFile(path.join(tmp, "uploads", "lancamentos", nome))).equals(MP4)).toBe(true);
  });

  it("não depende do nome que o cliente manda: a extensão vem do conteúdo", async () => {
    const webm = Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(100)]);
    const r = await enviar(webm, { ...ADMIN, "content-type": "video/mp4", "x-filename": "../../evil.php" });
    expect((await r.json()).url).toMatch(/\.webm$/);
  });

  it("400 se não for vídeo pelo Content-Type", async () => {
    const r = await enviar(MP4, { ...ADMIN, "content-type": "image/png" });
    expect(r.status).toBe(400);
    expect(await arquivosGravados()).toEqual([]);
  });

  it("400 se o conteúdo não for vídeo (ex.: HTML/script com Content-Type de vídeo)", async () => {
    const r = await enviar("<html><script>alert(1)</script>".padEnd(2000, " "), { ...ADMIN, "content-type": "video/mp4" });
    expect(r.status).toBe(400);
    expect(await arquivosGravados()).toEqual([]);
  });

  it("400 para corpo vazio ou curto demais", async () => {
    expect((await enviar(Buffer.alloc(4), { ...ADMIN, "content-type": "video/mp4" })).status).toBe(400);
    expect(await arquivosGravados()).toEqual([]);
  });

  it("413 quando o Content-Length já excede o limite (nem lê o corpo)", async () => {
    const r = await enviar(MP4, { ...ADMIN, "content-type": "video/mp4", "content-length": String(600 * 1024 * 1024) });
    expect(r.status).toBe(413);
    expect(await arquivosGravados()).toEqual([]);
  });
});

describe("GET /api/imagens/lancamentos/:file (stream + Range)", () => {
  async function subir() {
    const { url } = await (await enviar(MP4, { ...ADMIN, "content-type": "video/mp4" })).json();
    return url.split("/").pop() as string;
  }
  const get = (file: string, range?: string, folder = "lancamentos") =>
    GETimg(new NextRequest(`http://localhost/api/imagens/${folder}/${file}`, { headers: range ? { range } : {} }), {
      params: { folder, file },
    });

  it("200 completo, com Accept-Ranges e tipo de vídeo", async () => {
    const f = await subir();
    const r = await get(f);
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("video/mp4");
    expect(r.headers.get("accept-ranges")).toBe("bytes");
    expect(Buffer.from(await r.arrayBuffer()).equals(MP4)).toBe(true);
  });

  it("206 para Range (permite avançar/voltar o vídeo)", async () => {
    const f = await subir();
    const r = await get(f, "bytes=100-199");
    expect(r.status).toBe(206);
    expect(r.headers.get("content-range")).toBe(`bytes 100-199/${MP4.length}`);
    expect(Buffer.from(await r.arrayBuffer()).equals(MP4.subarray(100, 200))).toBe(true);
  });

  it("Range aberto (bytes=N-) e sufixo (bytes=-N)", async () => {
    const f = await subir();
    const aberto = await get(f, `bytes=${MP4.length - 10}-`);
    expect(aberto.status).toBe(206);
    expect(Buffer.from(await aberto.arrayBuffer()).equals(MP4.subarray(MP4.length - 10))).toBe(true);
    const sufixo = await get(f, "bytes=-10");
    expect(Buffer.from(await sufixo.arrayBuffer()).equals(MP4.subarray(MP4.length - 10))).toBe(true);
  });

  it("416 quando o Range está fora do arquivo", async () => {
    const f = await subir();
    const r = await get(f, `bytes=${MP4.length + 10}-`);
    expect(r.status).toBe(416);
  });

  it("404 para arquivo inexistente e para path traversal", async () => {
    expect((await get("nao-existe.mp4")).status).toBe(404);
    expect((await get("..%2f..%2fetc%2fpasswd")).status).toBe(404);
    expect((await get("a.mp4", undefined, "..")).status).toBe(404);
  });
});
