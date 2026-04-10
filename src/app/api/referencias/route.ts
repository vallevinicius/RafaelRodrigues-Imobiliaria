import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface RefRow extends RowDataPacket {
  id: number;
  cliente_nome: string;
  texto: string;
  imovel_titulo: string | null;
  foto_url: string | null;
  nota: number;
  aprovado: number;
  criado_em: string;
}

export async function GET(req: NextRequest) {
  const isAdmin = checkAuth(req.headers.get('authorization'));
  try {
    await initDb();
    // Acesso público: apenas referências aprovadas, sem campos internos
    // Acesso admin: todas as referências com todos os campos
    const rows = isAdmin
      ? await query<RefRow[]>('SELECT * FROM referencias ORDER BY criado_em DESC')
      : await query<RefRow[]>('SELECT id, cliente_nome, texto, imovel_titulo, foto_url, nota, criado_em FROM referencias WHERE aprovado = 1 ORDER BY criado_em DESC');
    return NextResponse.json(rows.map(r => ({
      id: r.id,
      clienteNome: r.cliente_nome,
      texto: r.texto,
      imovelTitulo: r.imovel_titulo ?? undefined,
      fotoUrl: r.foto_url ?? undefined,
      nota: r.nota,
      ...(isAdmin ? { aprovado: Boolean(r.aprovado), criadoEm: r.criado_em } : {}),
    })));
  } catch (err) {
    console.error('[GET /api/referencias]', err);
    return NextResponse.json({ error: 'Erro ao buscar referências' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  try {
    await initDb();
    const body = await req.json();
    if (body.id) {
      await query(
        'UPDATE referencias SET cliente_nome=?, texto=?, imovel_titulo=?, foto_url=?, nota=?, aprovado=? WHERE id=?',
        [body.clienteNome, body.texto, body.imovelTitulo ?? null, body.fotoUrl ?? null, body.nota, body.aprovado ? 1 : 0, body.id]
      );
      return NextResponse.json({ ok: true, id: body.id });
    } else {
      const result = await query<ResultSetHeader>(
        'INSERT INTO referencias (cliente_nome, texto, imovel_titulo, foto_url, nota, aprovado) VALUES (?,?,?,?,?,?)',
        [body.clienteNome, body.texto, body.imovelTitulo ?? null, body.fotoUrl ?? null, body.nota, body.aprovado ? 1 : 0]
      );
      return NextResponse.json({ ok: true, id: result.insertId });
    }
  } catch (err) {
    console.error('[POST /api/referencias]', err);
    return NextResponse.json({ error: 'Erro ao salvar referência' }, { status: 500 });
  }
}
