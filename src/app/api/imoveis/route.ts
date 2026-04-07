import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { Imovel } from '@/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface ImovelRow extends RowDataPacket {
  id: number;
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: string;
  transacao: string;
  preco: string;
  preco_negociavel: number;
  condominio: string | null;
  iptu: string | null;
  dormitorios: number;
  suites: number;
  banheiros: number;
  vagas: number;
  area_total: string;
  area_construida: string | null;
  bairro: string;
  cidade: string;
  estado: string;
  images: string;
  atributos: string;
  destaque: number;
  disponivel: number;
  vendido: number;
}

function rowToImovel(row: ImovelRow): Imovel {
  return {
    id: Number(row.id),
    codigo: row.codigo,
    titulo: row.titulo,
    descricao: row.descricao,
    tipo: row.tipo as Imovel['tipo'],
    transacao: row.transacao as Imovel['transacao'],
    preco: Number(row.preco),
    precoNegociavel: Boolean(row.preco_negociavel),
    condominio: row.condominio != null ? Number(row.condominio) : undefined,
    iptu: row.iptu != null ? Number(row.iptu) : undefined,
    dormitorios: row.dormitorios,
    suites: row.suites,
    banheiros: row.banheiros,
    vagas: row.vagas,
    areaTotal: Number(row.area_total),
    areaConstruida: row.area_construida != null ? Number(row.area_construida) : undefined,
    bairro: row.bairro,
    cidade: row.cidade,
    estado: row.estado,
    images: typeof row.images === 'string' ? JSON.parse(row.images) : row.images,
    atributos: typeof row.atributos === 'string' ? JSON.parse(row.atributos) : row.atributos,
    destaque: Boolean(row.destaque),
    disponivel: Boolean(row.disponivel),
    vendido: Boolean(row.vendido),
  };
}

// GET /api/imoveis
export async function GET() {
  try {
    await initDb();
    const rows = await query<ImovelRow[]>('SELECT * FROM imoveis ORDER BY criado_em DESC');
    return NextResponse.json(rows.map(rowToImovel));
  } catch (err) {
    console.error('[GET /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao buscar imóveis' }, { status: 500 });
  }
}

// Extrai IDs de imagens armazenadas no banco (/api/imagens/123)
function extractImageIds(images: string[]): number[] {
  return images
    .map(url => {
      const m = url.match(/\/api\/imagens\/(\d+)/);
      return m ? Number(m[1]) : null;
    })
    .filter((id): id is number => id !== null);
}

// Vincula imagens ao imovel_id após salvar
async function linkImages(imovelId: number, images: string[]) {
  const ids = extractImageIds(images);
  if (ids.length === 0) return;
  const placeholders = ids.map(() => '?').join(', ');
  await query(
    `UPDATE imovel_imagens SET imovel_id = ? WHERE id IN (${placeholders})`,
    [imovelId, ...ids]
  );
}

// POST /api/imoveis — criar (INSERT) ou atualizar (UPDATE)
export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  try {
    await initDb();
    const im: Imovel = await req.json();

    const values = [
      im.codigo, im.titulo, im.descricao,
      im.tipo, im.transacao, im.preco, im.precoNegociavel ? 1 : 0,
      im.condominio ?? null, im.iptu ?? null,
      im.dormitorios, im.suites, im.banheiros, im.vagas,
      im.areaTotal, im.areaConstruida ?? null,
      im.bairro, im.cidade, im.estado,
      JSON.stringify(im.images), JSON.stringify(im.atributos),
      im.destaque ? 1 : 0, im.disponivel ? 1 : 0, im.vendido ? 1 : 0,
    ];

    if (im.id) {
      // Atualiza registro existente
      await query(
        `UPDATE imoveis SET
           codigo=?, titulo=?, descricao=?, tipo=?, transacao=?, preco=?,
           preco_negociavel=?, condominio=?, iptu=?, dormitorios=?, suites=?,
           banheiros=?, vagas=?, area_total=?, area_construida=?,
           bairro=?, cidade=?, estado=?, images=?, atributos=?,
           destaque=?, disponivel=?, vendido=?
         WHERE id=?`,
        [...values, im.id]
      );
      await linkImages(im.id, im.images);
      return NextResponse.json({ ok: true, id: im.id });
    } else {
      // Cria novo registro — id gerado pelo banco
      const result = await query<ResultSetHeader>(
        `INSERT INTO imoveis
           (codigo, titulo, descricao, tipo, transacao, preco, preco_negociavel,
            condominio, iptu, dormitorios, suites, banheiros, vagas,
            area_total, area_construida, bairro, cidade, estado,
            images, atributos, destaque, disponivel, vendido)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        values
      );
      await linkImages(result.insertId, im.images);
      return NextResponse.json({ ok: true, id: result.insertId });
    }
  } catch (err) {
    console.error('[POST /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao salvar imóvel' }, { status: 500 });
  }
}

