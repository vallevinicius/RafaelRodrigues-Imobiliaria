import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const id = Number(params.id);
  if (!id) return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  try {
    await initDb();
    await query('DELETE FROM contratos WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/contratos/:id]', err);
    return NextResponse.json({ error: 'Erro ao excluir contrato' }, { status: 500 });
  }
}
