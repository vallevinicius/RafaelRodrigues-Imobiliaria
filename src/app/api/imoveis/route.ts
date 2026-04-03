import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, checkAuth } from '@/lib/api-store';
import { MOCK_IMOVEIS } from '@/lib/mock-rooms';
import type { Imovel } from '@/types';

// GET /api/imoveis — retorna mock + imoveis do JSON (os do JSON sobrescrevem o mock)
export async function GET() {
  const store = readStore();
  const customMap = Object.fromEntries(store.imoveis.map((c) => [c.id, c]));
  const mockIds = new Set(MOCK_IMOVEIS.map((m) => m.id));

  const merged: Imovel[] = [
    // mock base, substituído se houver versão editada no JSON
    ...MOCK_IMOVEIS.map((m) => customMap[m.id] ?? m),
    // imóveis novos criados pelo admin (não existem no mock)
    ...store.imoveis.filter((c) => !mockIds.has(c.id)),
  ];

  return NextResponse.json(merged);
}

// POST /api/imoveis — criar ou atualizar (requer autenticação)
export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const imovel: Imovel = await req.json();
  const store = readStore();
  const idx = store.imoveis.findIndex((c) => c.id === imovel.id);
  if (idx >= 0) {
    store.imoveis[idx] = imovel;
  } else {
    store.imoveis.push(imovel);
  }
  writeStore(store);
  return NextResponse.json({ ok: true });
}


interface ImovelRow extends RowDataPacket {
  id: string;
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
}

function rowToImovel(row: ImovelRow): Imovel {
  return {
    id: row.id,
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

// POST /api/imoveis — criar ou atualizar (upsert)
export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  try {
    await initDb();
    const im: Imovel = await req.json();
    await query(
      `INSERT INTO imoveis
        (id, codigo, titulo, descricao, tipo, transacao, preco, preco_negociavel,
         condominio, iptu, dormitorios, suites, banheiros, vagas,
         area_total, area_construida, bairro, cidade, estado,
         images, atributos, destaque, disponivel)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         codigo=VALUES(codigo), titulo=VALUES(titulo), descricao=VALUES(descricao),
         tipo=VALUES(tipo), transacao=VALUES(transacao), preco=VALUES(preco),
         preco_negociavel=VALUES(preco_negociavel), condominio=VALUES(condominio),
         iptu=VALUES(iptu), dormitorios=VALUES(dormitorios), suites=VALUES(suites),
         banheiros=VALUES(banheiros), vagas=VALUES(vagas),
         area_total=VALUES(area_total), area_construida=VALUES(area_construida),
         bairro=VALUES(bairro), cidade=VALUES(cidade), estado=VALUES(estado),
         images=VALUES(images), atributos=VALUES(atributos),
         destaque=VALUES(destaque), disponivel=VALUES(disponivel)`,
      [
        im.id, im.codigo, im.titulo, im.descricao,
        im.tipo, im.transacao, im.preco, im.precoNegociavel ? 1 : 0,
        im.condominio ?? null, im.iptu ?? null,
        im.dormitorios, im.suites, im.banheiros, im.vagas,
        im.areaTotal, im.areaConstruida ?? null,
        im.bairro, im.cidade, im.estado,
        JSON.stringify(im.images), JSON.stringify(im.atributos),
        im.destaque ? 1 : 0, im.disponivel ? 1 : 0,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[POST /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao salvar imóvel' }, { status: 500 });
  }
}
