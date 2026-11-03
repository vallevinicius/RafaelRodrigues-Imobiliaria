import { NextRequest, NextResponse } from 'next/server';
import type { ResultSetHeader } from 'mysql2';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import { removerArquivoLancamento } from '@/lib/lancamento-disco';
import { MAX_LANCAMENTOS, rowToLancamento, validarLancamento, type LancamentoRow } from '@/lib/lancamentos';

// Público: só os ativos (até 4, na ordem). Admin: todos, com o campo `ativo`.
export async function GET(req: NextRequest) {
  const isAdmin = checkAuth(req.headers.get('authorization'));
  try {
    await initDb();
    const rows = isAdmin
      ? await query<LancamentoRow[]>('SELECT * FROM lancamentos ORDER BY ordem ASC')
      : await query<LancamentoRow[]>(
          `SELECT id, titulo, descricao, video_url, ordem, ativo FROM lancamentos WHERE ativo = 1 ORDER BY ordem ASC LIMIT ${MAX_LANCAMENTOS}`,
        );
    return NextResponse.json(rows.map((r) => rowToLancamento(r, isAdmin)));
  } catch (err) {
    console.error('[GET /api/lancamentos]', err);
    return NextResponse.json({ error: 'Erro ao buscar lançamentos' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const v = validarLancamento(body);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
  const d = v.data;

  try {
    await initDb();
    if (d.id) {
      const antes = await query<LancamentoRow[]>('SELECT video_url FROM lancamentos WHERE id = ?', [d.id]);
      const r = await query<ResultSetHeader>(
        'UPDATE lancamentos SET titulo=?, descricao=?, video_url=?, ordem=?, ativo=? WHERE id=?',
        [d.titulo, d.descricao, d.videoUrl, d.ordem, d.ativo ? 1 : 0, d.id],
      );
      if (r.affectedRows === 0) return NextResponse.json({ error: 'Lançamento não encontrado' }, { status: 404 });
      // Trocou o vídeo por outro link/arquivo: apaga o arquivo antigo do disco.
      if (antes[0] && antes[0].video_url !== d.videoUrl) await removerArquivoLancamento(antes[0].video_url);
      return NextResponse.json({ ok: true, id: d.id });
    }
    const r = await query<ResultSetHeader>(
      'INSERT INTO lancamentos (titulo, descricao, video_url, ordem, ativo) VALUES (?,?,?,?,?)',
      [d.titulo, d.descricao, d.videoUrl, d.ordem, d.ativo ? 1 : 0],
    );
    return NextResponse.json({ ok: true, id: r.insertId });
  } catch (err) {
    // Índice único em `ordem`: a posição já está ocupada → conflito, sem vazar a mensagem do banco.
    if ((err as { code?: string })?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Essa posição já está ocupada' }, { status: 409 });
    }
    console.error('[POST /api/lancamentos]', err);
    return NextResponse.json({ error: 'Erro ao salvar lançamento' }, { status: 500 });
  }
}
