import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import type { RowDataPacket } from 'mysql2';

interface ImagemRow extends RowDataPacket {
  dados: Buffer;
  mime_type: string;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return new NextResponse('Imagem não encontrada', { status: 404 });
  }

  try {
    await initDb();
    const rows = await query<ImagemRow[]>(
      'SELECT dados, mime_type FROM imovel_imagens WHERE id = ?',
      [id]
    );

    if (!rows.length) {
      return new NextResponse('Imagem não encontrada', { status: 404 });
    }

    const img = rows[0];
    return new NextResponse(img.dados, {
      headers: {
        'Content-Type': img.mime_type,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('[GET /api/imagens]', err);
    return new NextResponse('Erro ao carregar imagem', { status: 500 });
  }
}
