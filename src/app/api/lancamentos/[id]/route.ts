import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import { removerArquivoLancamento } from '@/lib/lancamento-disco';
import type { LancamentoRow } from '@/lib/lancamentos';

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  try {
    await initDb();
    const antes = await query<LancamentoRow[]>('SELECT video_url FROM lancamentos WHERE id = ?', [id]);
    await query('DELETE FROM lancamentos WHERE id = ?', [id]);
    await removerArquivoLancamento(antes[0]?.video_url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/lancamentos/:id]', err);
    return NextResponse.json({ error: 'Erro ao excluir lançamento' }, { status: 500 });
  }
}
