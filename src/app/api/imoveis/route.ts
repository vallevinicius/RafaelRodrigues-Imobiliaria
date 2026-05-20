import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { Imovel } from '@/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';
import { rename, mkdir } from 'fs/promises';
import path from 'path';

const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');
const PUBLIC_IMOVEIS_ROOT = path.join(process.cwd(), 'public', 'imoveis');

function sanitizeCodigo(codigo: string): string {
  return codigo
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Normaliza URLs de mídia para /imoveis/<codigo>/<arquivo>.
// Migra uploads antigos de /api/imagens/temp e /api/imagens/imovel-<id> quando possível.
async function normalizeMediaUrls(urls: string[], codigo: string): Promise<string[]> {
  const safeCodigo = sanitizeCodigo(codigo);
  if (!safeCodigo) return urls;

  try {
    const destDir = path.join(PUBLIC_IMOVEIS_ROOT, safeCodigo);
    await mkdir(destDir, { recursive: true });

    return await Promise.all(urls.map(async (url) => {
      const tempMatch = url.match(/^\/api\/imagens\/temp\/([a-zA-Z0-9._-]+)$/);
      const legacyImovelMatch = url.match(/^\/api\/imagens\/imovel-(\d+)\/([a-zA-Z0-9._-]+)$/);
      const publicMatch = url.match(/^\/imoveis\/([a-z0-9_-]+)\/([a-zA-Z0-9._-]+)$/);

      if (tempMatch) {
        const filename = tempMatch[1];
        const src = path.join(UPLOADS_ROOT, 'temp', filename);
        const dest = path.join(destDir, filename);
        try {
          await rename(src, dest);
          return `/imoveis/${safeCodigo}/${filename}`;
        } catch {
          return url;
        }
      }

      if (legacyImovelMatch) {
        const legacyId = legacyImovelMatch[1];
        const filename = legacyImovelMatch[2];
        const src = path.join(UPLOADS_ROOT, `imovel-${legacyId}`, filename);
        const dest = path.join(destDir, filename);
        try {
          await rename(src, dest);
          return `/imoveis/${safeCodigo}/${filename}`;
        } catch {
          return url;
        }
      }

      if (publicMatch) {
        const oldFolder = publicMatch[1];
        const filename = publicMatch[2];
        if (oldFolder === safeCodigo) return url;
        const src = path.join(PUBLIC_IMOVEIS_ROOT, oldFolder, filename);
        const dest = path.join(destDir, filename);
        try {
          await rename(src, dest);
          return `/imoveis/${safeCodigo}/${filename}`;
        } catch {
          return url;
        }
      }

      return url;
    }));
  } catch {
    return urls;
  }
}

async function getNormalizedMedia(im: Imovel): Promise<{ images: string[]; videos: string[] }> {
  const images = await normalizeMediaUrls(im.images, im.codigo);
  const videos = await normalizeMediaUrls(im.videos ?? [], im.codigo);
  return { images, videos };
}

function mediaChanged(next: string[], prev: string[]): boolean {
  if (next.length !== prev.length) return true;
  return next.some((u, i) => u !== prev[i]);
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
      const { images: updatedImgs, videos: updatedVids } = await getNormalizedMedia(im);
      if (mediaChanged(updatedImgs, im.images) || mediaChanged(updatedVids, im.videos ?? [])) {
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
      const { images: updatedImgs, videos: updatedVids } = await getNormalizedMedia(im);
      if (mediaChanged(updatedImgs, im.images) || mediaChanged(updatedVids, im.videos ?? [])) {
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

