import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/api-store';
import { writeFile, mkdir } from 'fs/promises';
import { randomBytes } from 'crypto';
import path from 'path';

const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');
const PUBLIC_IMOVEIS_ROOT = path.join(process.cwd(), 'public', 'imoveis');

const IMAGE_MAX_SIZE = 10 * 1024 * 1024;
const VIDEO_MAX_SIZE = 100 * 1024 * 1024;

function sanitizeCodigo(codigo: string): string {
  return codigo
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const codigoRaw = formData.get('codigo');
  const codigo = typeof codigoRaw === 'string' ? sanitizeCodigo(codigoRaw) : '';

  if (!file) {
    return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 });
  }

  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');

  if (!isImage && !isVideo) {
    return NextResponse.json({ error: 'Somente imagens e vídeos são permitidos' }, { status: 400 });
  }

  if (isImage && file.size > IMAGE_MAX_SIZE) {
    return NextResponse.json({ error: 'Imagem deve ter no máximo 10MB' }, { status: 400 });
  }

  if (isVideo && file.size > VIDEO_MAX_SIZE) {
    return NextResponse.json({ error: 'Vídeo deve ter no máximo 100MB' }, { status: 400 });
  }

  // Sanitiza extensão
  const rawExt = (file.name.split('.').pop() ?? (isVideo ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = rawExt || (isVideo ? 'mp4' : 'jpg');
  const safeName = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  // Para imóveis, grava diretamente em public/imoveis/<codigo>
  if (codigo) {
    const destDir = path.join(PUBLIC_IMOVEIS_ROOT, codigo);
    await mkdir(destDir, { recursive: true });
    await writeFile(path.join(destDir, safeName), buffer);
    return NextResponse.json({ url: `/imoveis/${codigo}/${safeName}` });
  }

  const tempDir = path.join(UPLOADS_ROOT, 'temp');
  await mkdir(tempDir, { recursive: true });
  await writeFile(path.join(tempDir, safeName), buffer);

  return NextResponse.json({ url: `/api/imagens/temp/${safeName}` });
}

