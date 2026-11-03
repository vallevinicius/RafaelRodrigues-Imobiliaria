import { NextRequest, NextResponse } from "next/server";
import { stat } from "fs/promises";
import { createReadStream } from "fs";
import { Readable } from "stream";
import path from "path";

const UPLOADS_ROOT = path.join(process.cwd(), "uploads");

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
  bmp: "image/bmp",
  mp4: "video/mp4",
  webm: "video/webm",
  ogg: "video/ogg",
  mov: "video/quicktime",
  m4v: "video/x-m4v",
};

// Aceita só "temp" ou "imovel-{número}"
const SAFE_FOLDER = /^[a-zA-Z0-9_-]+$/;
// Aceita só nomes de arquivo sem barras nem pontos duplos
const SAFE_FILE = /^[a-zA-Z0-9._-]+$/;

export async function GET(
  _req: NextRequest,
  { params }: { params: { folder: string; file: string } },
) {
  const { folder, file } = params;

  // Validação de segurança — previne path traversal
  if (
    !SAFE_FOLDER.test(folder) ||
    !SAFE_FILE.test(file) ||
    file.includes("..")
  ) {
    return new NextResponse("Not found", { status: 404 });
  }

  const filePath = path.join(UPLOADS_ROOT, folder, file);

  // Garante que o caminho resolvido está dentro de uploads/
  if (!filePath.startsWith(UPLOADS_ROOT + path.sep)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) return new NextResponse("Not found", { status: 404 });

    const ext = file.split(".").pop()?.toLowerCase() ?? "";
    const contentType = MIME[ext] ?? "application/octet-stream";
    const baseHeaders = {
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
    };

    // Vídeos: suporta Range (avançar/voltar sem baixar tudo) e envia por stream.
    const range = _req.headers.get("range");
    const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
    if (m && (m[1] || m[2])) {
      let start = m[1] ? Number(m[1]) : info.size - Number(m[2]);
      let end = m[1] && m[2] ? Number(m[2]) : info.size - 1;
      if (start < 0) start = 0;
      if (end >= info.size) end = info.size - 1;
      if (start >= info.size || start > end) {
        return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
      }
      const stream = createReadStream(filePath, { start, end });
      return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${info.size}`,
          "Content-Length": String(end - start + 1),
        },
      });
    }

    const stream = createReadStream(filePath);
    return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
      headers: { ...baseHeaders, "Content-Length": String(info.size) },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
