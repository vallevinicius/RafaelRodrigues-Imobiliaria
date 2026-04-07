import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/api-store';
import { query, initDb } from '@/lib/db';
import type { ResultSetHeader } from 'mysql2';

export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;

  if (!file) {
    return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 });
  }

  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Somente imagens são permitidas' }, { status: 400 });
  }

  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Imagem deve ter no máximo 10MB' }, { status: 400 });
  }

  await initDb();

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await query<ResultSetHeader>(
    'INSERT INTO imovel_imagens (dados, mime_type, nome) VALUES (?, ?, ?)',
    [buffer, file.type, file.name]
  );

  return NextResponse.json({ url: `/api/imagens/${result.insertId}` });
}

