import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { RowDataPacket } from 'mysql2';

interface ImgRow extends RowDataPacket { images: string; }

// Extrai IDs numéricos de URLs /api/imagens/{id}
function extractIds(images: string[]): number[] {
  return images
    .map(url => { const m = url.match(/\/api\/imagens\/(\d+)/); return m ? Number(m[1]) : null; })
    .filter((id): id is number => id !== null);
}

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

    // 1. Busca os IDs das imagens referenciadas no JSON do imóvel
    const rows = await query<ImgRow[]>('SELECT images FROM imoveis WHERE id = ?', [imovelId]);
    if (rows.length) {
      const raw = rows[0].images;
      const imgUrls: string[] = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const imgIds = extractIds(imgUrls);
      if (imgIds.length) {
        const ph = imgIds.map(() => '?').join(',');
        await query(`DELETE FROM imovel_imagens WHERE id IN (${ph})`, imgIds);
      }
    }

    // 2. Remove quaisquer imagens ainda vinculadas pelo imovel_id (segurança extra)
    await query('DELETE FROM imovel_imagens WHERE imovel_id = ?', [imovelId]);

    // 3. Remove o imóvel
    await query('DELETE FROM imoveis WHERE id = ?', [imovelId]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao excluir imóvel' }, { status: 500 });
  }
}

