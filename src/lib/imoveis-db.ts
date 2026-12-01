// Acesso a imóveis para Server Components (server-only).

import { query } from '@/lib/db';
import { rowToImovel, type ImovelRow } from '@/lib/imovel-mapper';
import type { Imovel } from '@/types';

/**
 * Busca um imóvel PUBLICADO pelo código. Retorna null se o código for vazio,
 * não existir ou o imóvel estiver indisponível (mesma regra da listagem do site).
 * O código sempre vai como parâmetro (prepared statement) — nunca concatenado.
 */
export async function getImovelByCodigo(codigo: string): Promise<Imovel | null> {
  const codigoLimpo = codigo.trim();
  if (!codigoLimpo || codigoLimpo.length > 50) return null;

  const rows = await query<ImovelRow[]>(
    'SELECT * FROM imoveis WHERE codigo = ? AND disponivel = 1 LIMIT 1',
    [codigoLimpo],
  );

  return rows[0] ? rowToImovel(rows[0]) : null;
}

/**
 * Imóveis parecidos (para "Você também pode gostar"): publicados, exceto o próprio,
 * priorizando mesmo tipo, mesma transação e mesma cidade, depois destaques e mais recentes.
 * O limite é um inteiro validado (1–6); todo o resto vai como parâmetro.
 */
export async function getImoveisSimilares(base: Imovel, limite = 3): Promise<Imovel[]> {
  const n = Math.min(6, Math.max(1, Math.trunc(Number(limite)) || 3));

  const rows = await query<ImovelRow[]>(
    `SELECT * FROM imoveis
     WHERE disponivel = 1 AND codigo <> ?
     ORDER BY (tipo = ?) DESC, (transacao = ?) DESC, (cidade = ?) DESC, destaque DESC, id DESC
     LIMIT ${n}`,
    [base.codigo, base.tipo, base.transacao, base.cidade],
  );

  return rows.map(rowToImovel);
}

/** Códigos dos imóveis publicados e quando mudaram pela última vez (para o sitemap.xml). */
export async function getImoveisParaSitemap(): Promise<{ codigo: string; atualizadoEm?: Date }[]> {
  const rows = await query<{ codigo: string; atualizado_em: Date | null }[]>(
    'SELECT codigo, atualizado_em FROM imoveis WHERE disponivel = 1 ORDER BY id DESC',
  );

  return rows.map((r) => ({ codigo: r.codigo, atualizadoEm: r.atualizado_em ?? undefined }));
}
