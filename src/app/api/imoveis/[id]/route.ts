import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, checkAuth } from '@/lib/api-store';

// DELETE /api/imoveis/[id] — remove do JSON (requer autenticação)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const store = readStore();
  store.imoveis = store.imoveis.filter((c) => c.id !== params.id);
  writeStore(store);
  return NextResponse.json({ ok: true });
}
