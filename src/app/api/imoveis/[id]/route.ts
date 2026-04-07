import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import { rm } from 'fs/promises';
import path from 'path';

const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');

// DELETE /api/imoveis/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  try {
    await initDb();
    const imovelId = Number(params.id);

    // 1. Deleta a pasta de imagens do imóvel no filesystem
    const imovelDir = path.join(UPLOADS_ROOT, `imovel-${imovelId}`);
    await rm(imovelDir, { recursive: true, force: true });

    // 2. Remove o imóvel do banco
    await query('DELETE FROM imoveis WHERE id = ?', [imovelId]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao excluir imóvel' }, { status: 500 });
  }
}


