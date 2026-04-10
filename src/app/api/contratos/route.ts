import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface ContratoRow extends RowDataPacket {
  id: number;
  imovel_titulo: string;
  imovel_id: number | null;
  cliente_nome: string;
  cliente_contato: string | null;
  logo_url: string | null;
  tipo: string;
  valor: string;
  data_inicio: string;
  data_fim: string | null;
  status: string;
  observacoes: string | null;
  criado_em: string;
}

export async function GET(req: NextRequest) {
  const isAdmin = checkAuth(req.headers.get('authorization'));
  try {
    await initDb();
    // Acesso público: apenas contratos ativos, sem dados sensíveis (sem contato do cliente)
    // Acesso admin: todos os contratos com todos os campos
    const rows = isAdmin
      ? await query<ContratoRow[]>("SELECT * FROM contratos ORDER BY FIELD(status,'ativo','pendente','encerrado'), criado_em DESC")
      : await query<ContratoRow[]>("SELECT id, imovel_titulo, cliente_nome, logo_url, tipo, valor, data_inicio FROM contratos WHERE status = 'ativo' ORDER BY criado_em DESC");
    return NextResponse.json(rows.map(r => ({
      id: r.id,
      imovelTitulo: r.imovel_titulo,
      clienteNome: r.cliente_nome,
      logoUrl: r.logo_url ?? undefined,
      tipo: r.tipo,
      valor: Number(r.valor),
      dataInicio: r.data_inicio,
      ...(isAdmin ? {
        imovelId: r.imovel_id ?? undefined,
        clienteContato: r.cliente_contato ?? undefined,
        dataFim: r.data_fim ?? undefined,
        status: r.status,
        observacoes: r.observacoes ?? undefined,
        criadoEm: r.criado_em,
      } : {}),
    })));
  } catch (err) {
    console.error('[GET /api/contratos]', err);
    return NextResponse.json({ error: 'Erro ao buscar contratos' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  try {
    await initDb();
    const body = await req.json();
    const fields = [
      body.imovelTitulo,
      body.imovelId ?? null,
      body.clienteNome,
      body.clienteContato ?? null,
      body.logoUrl ?? null,
      body.tipo,
      body.valor,
      body.dataInicio,
      body.dataFim ?? null,
      body.status ?? 'ativo',
      body.observacoes ?? null,
    ];
    if (body.id) {
      await query(
        `UPDATE contratos
         SET imovel_titulo=?, imovel_id=?, cliente_nome=?, cliente_contato=?, logo_url=?,
             tipo=?, valor=?, data_inicio=?, data_fim=?, status=?, observacoes=?
         WHERE id=?`,
        [...fields, body.id]
      );
      return NextResponse.json({ ok: true, id: body.id });
    } else {
      const result = await query<ResultSetHeader>(
        `INSERT INTO contratos
         (imovel_titulo, imovel_id, cliente_nome, cliente_contato, logo_url, tipo, valor, data_inicio, data_fim, status, observacoes)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        fields
      );
      return NextResponse.json({ ok: true, id: result.insertId });
    }
  } catch (err) {
    console.error('[POST /api/contratos]', err);
    return NextResponse.json({ error: 'Erro ao salvar contrato' }, { status: 500 });
  }
}
