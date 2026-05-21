import { NextRequest, NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';
import { checkAuth } from '@/lib/api-store';
import type { Imovel } from '@/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';
import { rename, mkdir, readdir, rm } from 'fs/promises';
import path from 'path';

const UPLOADS_ROOT = path.join(process.cwd(), 'uploads');
const PUBLIC_IMOVEIS_ROOT = path.join(process.cwd(), 'public', 'imoveis');
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.svg', '.bmp']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.ogg', '.mov', '.m4v']);

function sanitizeCodigo(codigo: string): string {
  return codigo
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isPublicImovelUrl(url: string, codigo: string): boolean {
  return url.startsWith(`/imoveis/${codigo}/`);
}

function uniqueUrls(urls: string[]): string[] {
  return Array.from(new Set(urls.filter(Boolean)));
}

function safeParseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }

  if (typeof value !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function safeParseAtributos(value: unknown): Imovel['atributos'] {
  if (Array.isArray(value)) {
    return value as Imovel['atributos'];
  }

  if (typeof value !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed as Imovel['atributos'] : [];
  } catch {
    return [];
  }
}

async function listMediaFromPublicFolder(codigo: string): Promise<{ images: string[]; videos: string[] }> {
  const safeCodigo = sanitizeCodigo(codigo);
  if (!safeCodigo) {
    return { images: [], videos: [] };
  }

  try {
    const dir = path.join(PUBLIC_IMOVEIS_ROOT, safeCodigo);
    const entries = await readdir(dir, { withFileTypes: true });
    const files = entries
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort((left, right) => left.localeCompare(right, 'pt-BR', { numeric: true }));

    const images = files
      .filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()))
      .map((file) => `/imoveis/${safeCodigo}/${file}`);

    const videos = files
      .filter((file) => VIDEO_EXTENSIONS.has(path.extname(file).toLowerCase()))
      .map((file) => `/imoveis/${safeCodigo}/${file}`);

    return { images, videos };
  } catch {
    return { images: [], videos: [] };
  }
}

async function movePublicMediaFolder(oldCodigo: string, newCodigo: string): Promise<void> {
  const safeOldCodigo = sanitizeCodigo(oldCodigo);
  const safeNewCodigo = sanitizeCodigo(newCodigo);

  if (!safeOldCodigo || !safeNewCodigo || safeOldCodigo === safeNewCodigo) {
    return;
  }

  try {
    await rename(
      path.join(PUBLIC_IMOVEIS_ROOT, safeOldCodigo),
      path.join(PUBLIC_IMOVEIS_ROOT, safeNewCodigo)
    );
  } catch {
    // Ignora se a pasta antiga não existir ou se o destino já estiver ocupado.
  }
}

async function syncPublicMediaFolder(codigo: string, keepUrls: string[]): Promise<void> {
  const safeCodigo = sanitizeCodigo(codigo);
  if (!safeCodigo) {
    return;
  }

  const keepFiles = new Set(
    keepUrls
      .map((url) => {
        const match = url.match(/^\/imoveis\/([a-z0-9_-]+)\/([a-zA-Z0-9._-]+)$/);
        if (!match || match[1] !== safeCodigo) {
          return null;
        }
        return match[2];
      })
      .filter((filename): filename is string => Boolean(filename))
  );

  try {
    const dir = path.join(PUBLIC_IMOVEIS_ROOT, safeCodigo);
    const entries = await readdir(dir, { withFileTypes: true });

    await Promise.all(
      entries
        .filter((entry) => entry.isFile())
        .map(async (entry) => {
          if (keepFiles.has(entry.name)) {
            return;
          }
          await rm(path.join(dir, entry.name), { force: true });
        })
    );
  } catch {
    // Ignora se a pasta ainda não existir.
  }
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

async function resolveMediaByCodigo(im: Pick<Imovel, 'codigo' | 'images' | 'videos'>): Promise<{ images: string[]; videos: string[] }> {
  const safeCodigo = sanitizeCodigo(im.codigo);
  const normalizedImages = uniqueUrls(await normalizeMediaUrls(im.images ?? [], im.codigo));
  const normalizedVideos = await normalizeMediaUrls(im.videos ?? [], im.codigo);
  const publicMedia = await listMediaFromPublicFolder(im.codigo);
  const hasPersistedMedia = normalizedImages.length > 0 || normalizedVideos.length > 0;

  if (!hasPersistedMedia) {
    return {
      images: publicMedia.images,
      videos: publicMedia.videos,
    };
  }

  const externalVideos = normalizedVideos.filter((url) => !isPublicImovelUrl(url, safeCodigo));
  const publicVideos = normalizedVideos.filter((url) => isPublicImovelUrl(url, safeCodigo));

  return {
    images: normalizedImages,
    videos: uniqueUrls([...publicVideos, ...externalVideos]),
  };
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

interface ImovelCodigoRow extends RowDataPacket {
  codigo: string;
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
    images: safeParseStringArray(row.images),
    videos: safeParseStringArray(row.videos),
    atributos: safeParseAtributos(row.atributos),
    destaque: Boolean(row.destaque),
    disponivel: Boolean(row.disponivel),
    vendido: Boolean(row.vendido),
  };
}

async function rowToImovelWithResolvedMedia(row: ImovelRow): Promise<Imovel> {
  const imovel = rowToImovel(row);
  const { images, videos } = await resolveMediaByCodigo(imovel);
  return {
    ...imovel,
    images,
    videos,
  };
}

// GET /api/imoveis
export async function GET() {
  try {
    await initDb();
    const rows = await query<ImovelRow[]>('SELECT * FROM imoveis ORDER BY criado_em DESC');
    const imoveis = await Promise.all(rows.map(rowToImovelWithResolvedMedia));
    return NextResponse.json(imoveis);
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

    const normalizedImages = uniqueUrls(await normalizeMediaUrls(im.images ?? [], im.codigo));
    const normalizedVideos = uniqueUrls(await normalizeMediaUrls(im.videos ?? [], im.codigo));
    await syncPublicMediaFolder(im.codigo, [...normalizedImages, ...normalizedVideos]);

    const values = [
      im.codigo, im.titulo, im.descricao,
      im.tipo, im.transacao, im.preco, im.precoLocacao ?? null, im.precoNegociavel ? 1 : 0,
      im.condominio ?? null, im.iptu ?? null,
      im.dormitorios, im.suites, im.banheiros, im.vagas,
      im.areaTotal, im.areaConstruida ?? null,
      im.bairro, im.cidade, im.estado,
      JSON.stringify(normalizedImages), JSON.stringify(normalizedVideos), JSON.stringify(im.atributos),
      im.destaque ? 1 : 0, im.disponivel ? 1 : 0, im.vendido ? 1 : 0,
    ];

    if (im.id) {
      const existingRows = await query<ImovelCodigoRow[]>(
        'SELECT codigo FROM imoveis WHERE id = ? LIMIT 1',
        [im.id]
      );
      const currentCodigo = existingRows[0]?.codigo;
      if (currentCodigo) {
        await movePublicMediaFolder(currentCodigo, im.codigo);
      }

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
      const { images: updatedImgs, videos: updatedVids } = await resolveMediaByCodigo({
        codigo: im.codigo,
        images: normalizedImages,
        videos: normalizedVideos,
      });
      await query('UPDATE imoveis SET images = ?, videos = ? WHERE id = ?', [
        JSON.stringify(updatedImgs),
        JSON.stringify(updatedVids),
        im.id,
      ]);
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
      const { images: updatedImgs, videos: updatedVids } = await resolveMediaByCodigo({
        codigo: im.codigo,
        images: normalizedImages,
        videos: normalizedVideos,
      });
      await query('UPDATE imoveis SET images = ?, videos = ? WHERE id = ?', [
        JSON.stringify(updatedImgs),
        JSON.stringify(updatedVids),
        result.insertId,
      ]);
      return NextResponse.json({ ok: true, id: result.insertId });
    }
  } catch (err) {
    console.error('[POST /api/imoveis]', err);
    return NextResponse.json({ error: 'Erro ao salvar imóvel' }, { status: 500 });
  }
}

