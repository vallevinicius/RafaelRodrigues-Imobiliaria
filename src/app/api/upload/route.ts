import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/api-store';
import { writeFile, mkdir } from 'fs/promises';
import { randomBytes } from 'crypto';
import path from 'path';

const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');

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

  // Sanitiza extensão
  const rawExt = (file.name.split('.').pop() ?? 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = rawExt || 'jpg';
  const safeName = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;

  const tempDir = path.join(UPLOADS_ROOT, 'temp');
  await mkdir(tempDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(tempDir, safeName), buffer);

  return NextResponse.json({ url: `/api/imagens/temp/${safeName}` });
}

