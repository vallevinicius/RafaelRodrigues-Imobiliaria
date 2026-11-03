// Seção "Lançamentos": até 4 vídeos completos, editáveis pelo painel admin.

import type { RowDataPacket } from 'mysql2';
import { ensureUrlProtocol, toVideoMedia } from '@/lib/media';
import { isArquivoLancamento } from '@/lib/lancamento-arquivo';

export const MAX_LANCAMENTOS = 4;

export interface Lancamento {
  id: number;
  titulo: string;
  descricao?: string;
  videoUrl: string;
  ordem: number;
  ativo?: boolean; // só vem no retorno do admin
}

export interface LancamentoRow extends RowDataPacket {
  id: number;
  titulo: string;
  descricao: string | null;
  video_url: string;
  ordem: number;
  ativo: number;
}

export function rowToLancamento(row: LancamentoRow, admin = false): Lancamento {
  return {
    id: row.id,
    titulo: row.titulo,
    descricao: row.descricao ?? undefined,
    videoUrl: row.video_url,
    ordem: row.ordem,
    ...(admin ? { ativo: Boolean(row.ativo) } : {}),
  };
}

export interface LancamentoValido {
  id?: number;
  titulo: string;
  descricao: string | null;
  videoUrl: string;
  ordem: number;
  ativo: boolean;
}

export type ResultadoValidacao =
  | { ok: true; data: LancamentoValido }
  | { ok: false; error: string };

/** Valida o corpo vindo do admin. Nada daqui é confiável: tudo é checado no servidor. */
export function validarLancamento(body: unknown): ResultadoValidacao {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Corpo inválido' };
  const b = body as Record<string, unknown>;

  const titulo = typeof b.titulo === 'string' ? b.titulo.trim() : '';
  if (!titulo) return { ok: false, error: 'Informe o título' };
  if (titulo.length > 150) return { ok: false, error: 'Título muito longo (máx. 150 caracteres)' };

  const descricao = typeof b.descricao === 'string' ? b.descricao.trim() : '';
  if (descricao.length > 300) return { ok: false, error: 'Descrição muito longa (máx. 300 caracteres)' };

  const ordem = Number(b.ordem);
  if (!Number.isInteger(ordem) || ordem < 1 || ordem > MAX_LANCAMENTOS) {
    return { ok: false, error: `A posição deve ser de 1 a ${MAX_LANCAMENTOS}` };
  }

  const bruto = typeof b.videoUrl === 'string' ? b.videoUrl.trim() : '';
  if (!bruto) return { ok: false, error: 'Informe o link do vídeo' };
  if (bruto.length > 500) return { ok: false, error: 'Link muito longo (máx. 500 caracteres)' };
  // Só http(s) ou caminho do próprio site; "javascript:", "data:" etc. nunca passam.
  if (/^[a-z][a-z0-9+.-]*:/i.test(bruto) && !/^https?:\/\//i.test(bruto)) {
    return { ok: false, error: 'Link inválido: use http(s)' };
  }
  // Caminho local só é aceito se for um arquivo enviado pela nossa rota de upload.
  if (bruto.startsWith('/') && !isArquivoLancamento(bruto)) {
    return { ok: false, error: 'Link inválido' };
  }
  const videoUrl = ensureUrlProtocol(bruto);
  try {
    if (!videoUrl.startsWith('/')) new URL(videoUrl);
  } catch {
    return { ok: false, error: 'Link inválido' };
  }
  const media = toVideoMedia(videoUrl);
  if (media.kind !== 'video' || media.platform === 'url') {
    return { ok: false, error: 'Use um link do YouTube, Vimeo, Instagram ou um arquivo de vídeo (.mp4)' };
  }

  let id: number | undefined;
  if (b.id !== undefined && b.id !== null) {
    id = Number(b.id);
    if (!Number.isInteger(id) || id < 1) return { ok: false, error: 'ID inválido' };
  }

  return {
    ok: true,
    data: { id, titulo, descricao: descricao || null, videoUrl, ordem, ativo: b.ativo === undefined ? true : Boolean(b.ativo) },
  };
}
