import { NextRequest, NextResponse } from "next/server";
import { query, initDb } from "@/lib/db";
import { checkAuth } from "@/lib/api-store";
import { rm } from "fs/promises";
import type { RowDataPacket } from "mysql2";
import path from "path";

const UPLOADS_ROOT = path.join(process.cwd(), "uploads");
const PUBLIC_IMOVEIS_ROOT = path.join(process.cwd(), "public", "imoveis");

function sanitizeCodigo(codigo: string): string {
  return codigo
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface CodigoRow extends RowDataPacket {
  codigo: string;
}

// DELETE /api/imoveis/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  if (!checkAuth(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    await initDb();
    const imovelId = Number(params.id);

    const rows = await query<CodigoRow[]>(
      "SELECT codigo FROM imoveis WHERE id = ? LIMIT 1",
      [imovelId],
    );
    const codigo = rows[0]?.codigo ? sanitizeCodigo(rows[0].codigo) : "";

    // 1. Deleta a pasta de imagens do imóvel no filesystem
    if (codigo) {
      const imovelDirByCodigo = path.join(PUBLIC_IMOVEIS_ROOT, codigo);
      await rm(imovelDirByCodigo, { recursive: true, force: true }).catch(
        () => {},
      );

      const uploadsDirByCodigo = path.join(UPLOADS_ROOT, codigo);
      await rm(uploadsDirByCodigo, { recursive: true, force: true }).catch(
        () => {},
      );
    }

    const legacyImovelDir = path.join(UPLOADS_ROOT, `imovel-${imovelId}`);
    await rm(legacyImovelDir, { recursive: true, force: true }).catch(() => {});

    // 2. Remove o imóvel do banco
    await query("DELETE FROM imoveis WHERE id = ?", [imovelId]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/imoveis]", err);
    return NextResponse.json(
      { error: "Erro ao excluir imóvel" },
      { status: 500 },
    );
  }
}
