import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';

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
    await query('DELETE FROM imoveis WHERE id = ?', [params.id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao excluir imóvel' }, { status: 500 });
  }
}

