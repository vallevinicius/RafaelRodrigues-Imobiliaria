import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/api-store";
import { writeFile, mkdir, rm, readdir } from "fs/promises";
import { randomBytes } from "crypto";
import path from "path";

const UPLOADS_ROOT = path.join(process.cwd(), "uploads");
const PUBLIC_IMOVEIS_ROOT = path.join(process.cwd(), "public", "imoveis");

const IMAGE_MAX_SIZE = 10 * 1024 * 1024;
const VIDEO_MAX_SIZE = 100 * 1024 * 1024;

function sanitizeCodigo(codigo: string): string {
  return codigo
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveLocalUploadPath(url: string): string | null {
  const publicMatch = url.match(
    /^\/imoveis\/([a-z0-9_-]+)\/([a-zA-Z0-9._-]+)$/,
  );
  if (publicMatch) {
    return path.join(PUBLIC_IMOVEIS_ROOT, publicMatch[1], publicMatch[2]);
  }

  const apiMatch = url.match(
    /^\/api\/imagens\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9._-]+)$/,
  );
  if (apiMatch) {
    return path.join(UPLOADS_ROOT, apiMatch[1], apiMatch[2]);
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    if (!checkAuth(req.headers.get("authorization"))) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const codigoRaw = formData.get("codigo");
    const codigo = typeof codigoRaw === "string" ? sanitizeCodigo(codigoRaw) : "";

    if (!file) {
      return NextResponse.json(
        { error: "Nenhum arquivo enviado" },
        { status: 400 },
      );
    }

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Somente imagens e vídeos são permitidos" },
        { status: 400 },
      );
    }

    if (isImage && file.size > IMAGE_MAX_SIZE) {
      return NextResponse.json(
        { error: "Imagem deve ter no máximo 10MB" },
        { status: 400 },
      );
    }

    if (isVideo && file.size > VIDEO_MAX_SIZE) {
      return NextResponse.json(
        { error: "Vídeo deve ter no máximo 100MB" },
        { status: 400 },
      );
    }

    // Sanitiza extensão
    let rawExt = (file.name.split(".").pop() ?? (isVideo ? "mp4" : "jpg"))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    if (rawExt === "jfif") rawExt = "jpg";

    const ext = rawExt || (isVideo ? "mp4" : "jpg");
    const safeName = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    // Para imóveis, grava diretamente em public/imoveis/<codigo>
    if (codigo) {
      const destDir = path.join(UPLOADS_ROOT, codigo);
      await mkdir(destDir, { recursive: true });
      await writeFile(path.join(destDir, safeName), buffer);
      return NextResponse.json({ url: `/api/imagens/${codigo}/${safeName}` });
    }

    const tempDir = path.join(UPLOADS_ROOT, "temp");
    await mkdir(tempDir, { recursive: true });
    await writeFile(path.join(tempDir, safeName), buffer);

    return NextResponse.json({ url: `/api/imagens/temp/${safeName}` });
  } catch (err) {
    console.error("[POST /api/upload]", err);
    return NextResponse.json(
      { error: "Erro interno ao processar o upload do arquivo" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!checkAuth(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      return NextResponse.json(
        { error: "URL do arquivo é obrigatória" },
        { status: 400 },
      );
    }

    const filePath = resolveLocalUploadPath(rawUrl);
    if (!filePath) {
      return NextResponse.json(
        { error: "URL de arquivo inválida para exclusão" },
        { status: 400 },
      );
    }

    const normalized = path.normalize(filePath);
    const allowedRoots = [PUBLIC_IMOVEIS_ROOT, UPLOADS_ROOT];
    const isAllowed = allowedRoots.some((root) =>
      normalized.startsWith(root + path.sep),
    );
    if (!isAllowed) {
      return NextResponse.json({ error: "Caminho inválido" }, { status: 400 });
    }

    await rm(normalized, { force: true });

    try {
      const dirPath = path.dirname(normalized);

      if (dirPath !== UPLOADS_ROOT && dirPath !== PUBLIC_IMOVEIS_ROOT) {
        const filesInDir = await readdir(dirPath);

        if (filesInDir.length === 0) {
          await rm(dirPath, { recursive: true, force: true });
        }
      }
    } catch (cleanupError) {
      console.error("Aviso: Falha ao limpar diretório vazio:", cleanupError);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Erro ao remover arquivo" },
      { status: 500 },
    );
  }
}
