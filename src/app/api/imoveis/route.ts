import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { Imovel } from '@/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';
import { rename, mkdir } from 'fs/promises';
import path from 'path';

const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');

// Move uploads temporários (/api/imagens/temp/...) para a pasta definitiva do imóvel.
// Nunca lança exceção — falha silenciosa mantém a URL original.
async function moveTempUploadsToImovel(urls: string[], imovelId: number): Promise<string[]> {
  try {
    const destDir = path.join(UPLOADS_ROOT, `imovel-${imovelId}`);
    await mkdir(destDir, { recursive: true });

    return await Promise.all(urls.map(async (url) => {
      const m = url.match(/^\/api\/imagens\/temp\/([a-zA-Z0-9._-]+)$/);
      if (!m) return url; // já está no lugar certo
      const filename = m[1];
      const src  = path.join(UPLOADS_ROOT, 'temp', filename);
      const dest = path.join(destDir, filename);
      try {
        await rename(src, dest);
        return `/api/imagens/imovel-${imovelId}/${filename}`;
      } catch {
        return url;
      }
    }));
  } catch {
    return urls; // se mkdir falhar, mantém URLs como estão
  }
}

interface ImovelRow extends RowDataPacket {
  id: number;
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: string;
  transacao: string;
  preco: string;
  preco_locacao: string | null;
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
  videos: string | null;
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
    precoLocacao: row.preco_locacao != null ? Number(row.preco_locacao) : undefined,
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
    videos:
      row.videos == null
        ? []
        : (typeof row.videos === 'string' ? JSON.parse(row.videos) : row.videos),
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
      im.tipo, im.transacao, im.preco, im.precoLocacao ?? null, im.precoNegociavel ? 1 : 0,
      im.condominio ?? null, im.iptu ?? null,
      im.dormitorios, im.suites, im.banheiros, im.vagas,
      im.areaTotal, im.areaConstruida ?? null,
      im.bairro, im.cidade, im.estado,
      JSON.stringify(im.images), JSON.stringify(im.videos ?? []), JSON.stringify(im.atributos),
      im.destaque ? 1 : 0, im.disponivel ? 1 : 0, im.vendido ? 1 : 0,
    ];

    if (im.id) {
      // Atualiza registro existente
      await query(
        `UPDATE imoveis SET
           codigo=?, titulo=?, descricao=?, tipo=?, transacao=?, preco=?, preco_locacao=?,
           preco_negociavel=?, condominio=?, iptu=?, dormitorios=?, suites=?,
           banheiros=?, vagas=?, area_total=?, area_construida=?,
           bairro=?, cidade=?, estado=?, images=?, videos=?, atributos=?,
           destaque=?, disponivel=?, vendido=?
         WHERE id=?`,
        [...values, im.id]
      );
      // Move uploads temp para pasta do imóvel e atualiza URLs
      const updatedImgs = await moveTempUploadsToImovel(im.images, im.id);
      const updatedVids = await moveTempUploadsToImovel(im.videos ?? [], im.id);
      const imagesChanged = updatedImgs.some((u, i) => u !== im.images[i]);
      const videosChanged = updatedVids.some((u, i) => u !== (im.videos ?? [])[i]);
      if (imagesChanged || videosChanged) {
        await query('UPDATE imoveis SET images = ?, videos = ? WHERE id = ?', [
          JSON.stringify(updatedImgs),
          JSON.stringify(updatedVids),
          im.id,
        ]);
      }
      return NextResponse.json({ ok: true, id: im.id });
    } else {
      // Cria novo registro — id gerado pelo banco
      const result = await query<ResultSetHeader>(
        `INSERT INTO imoveis
           (codigo, titulo, descricao, tipo, transacao, preco, preco_locacao, preco_negociavel,
            condominio, iptu, dormitorios, suites, banheiros, vagas,
            area_total, area_construida, bairro, cidade, estado,
             images, videos, atributos, destaque, disponivel, vendido)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        values
      );
      // Move uploads temp para pasta do novo imóvel e atualiza URLs
      const updatedImgs = await moveTempUploadsToImovel(im.images, result.insertId);
      const updatedVids = await moveTempUploadsToImovel(im.videos ?? [], result.insertId);
      const imagesChanged = updatedImgs.some((u, i) => u !== im.images[i]);
      const videosChanged = updatedVids.some((u, i) => u !== (im.videos ?? [])[i]);
      if (imagesChanged || videosChanged) {
        await query('UPDATE imoveis SET images = ?, videos = ? WHERE id = ?', [
          JSON.stringify(updatedImgs),
          JSON.stringify(updatedVids),
          result.insertId,
        ]);
      }
      return NextResponse.json({ ok: true, id: result.insertId });
    }
  } catch (err) {
    console.error('[POST /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao salvar imóvel' }, { status: 500 });
  }
}

