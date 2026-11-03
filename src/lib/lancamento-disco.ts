// Server-only: apaga do disco o vídeo de um lançamento que foi trocado ou excluído.

import { rm } from 'node:fs/promises';
import path from 'node:path';
import { PASTA_LANCAMENTOS, nomeArquivoLancamento } from '@/lib/lancamento-arquivo';

/** Só apaga arquivos que a nossa rota de upload gerou (URL validada por regex, sem path traversal). */
export async function removerArquivoLancamento(url: string | null | undefined): Promise<void> {
  const nome = url ? nomeArquivoLancamento(url) : null;
  if (!nome) return;
  const arquivo = path.join(process.cwd(), 'uploads', PASTA_LANCAMENTOS, nome);
  await rm(arquivo, { force: true }).catch((err) => console.error('[lancamentos] falha ao apagar vídeo', err));
}
