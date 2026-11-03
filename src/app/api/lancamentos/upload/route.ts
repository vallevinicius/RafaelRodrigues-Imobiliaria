import { NextRequest, NextResponse } from 'next/server';
import { createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { checkAuth } from '@/lib/api-store';
import { PASTA_LANCAMENTOS, VIDEO_MAX_BYTES, detectarVideo } from '@/lib/lancamento-arquivo';

// Grava o corpo da requisição em disco por stream: a memória não cresce com o tamanho do vídeo.
export const dynamic = 'force-dynamic';

const erro = (error: string, status: number) => NextResponse.json({ error }, { status });
type Saida = ReturnType<typeof createWriteStream>;

function gravar(ws: Saida, chunk: Uint8Array): Promise<void> {
  return new Promise((resolve, reject) => {
    ws.write(chunk, (err) => (err ? reject(err) : resolve()));
  });
}

function fechar(ws: Saida): Promise<void> {
  return new Promise((resolve, reject) => {
    ws.end((err?: Error | null) => (err ? reject(err) : resolve()));
  });
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req.headers.get('authorization'))) return erro('Não autorizado', 401);

  const tipo = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!tipo.startsWith('video/')) return erro('Envie um arquivo de vídeo (MP4 ou WebM)', 400);

  const declarado = Number(req.headers.get('content-length') ?? 0);
  if (declarado > VIDEO_MAX_BYTES) return erro('Vídeo muito grande (máx. 500 MB)', 413);
  if (!req.body) return erro('Nenhum arquivo enviado', 400);

  const reader = req.body.getReader();
  const dir = path.join(process.cwd(), 'uploads', PASTA_LANCAMENTOS);
  let ws: Saida | null = null;
  let destino = '';
  let total = 0;
  let cabecalho = new Uint8Array(0);

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      total += value.length;
      if (total > VIDEO_MAX_BYTES) throw Object.assign(new Error('grande'), { status: 413 });

      if (!ws) {
        // Junta os primeiros bytes até dar para identificar o formato real do arquivo.
        const junto = new Uint8Array(cabecalho.length + value.length);
        junto.set(cabecalho);
        junto.set(value, cabecalho.length);
        cabecalho = junto;
        if (cabecalho.length < 12) continue;

        const ext = detectarVideo(cabecalho);
        if (!ext) throw Object.assign(new Error('formato'), { status: 400 });

        await mkdir(dir, { recursive: true });
        destino = path.join(dir, `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`);
        ws = createWriteStream(destino, { flags: 'wx' });
        await gravar(ws, cabecalho);
        cabecalho = new Uint8Array(0);
        continue;
      }
      await gravar(ws, value);
    }

    if (!ws) throw Object.assign(new Error('formato'), { status: 400 });
    await fechar(ws);
    return NextResponse.json({ url: `/api/imagens/${PASTA_LANCAMENTOS}/${path.basename(destino)}` });
  } catch (err) {
    ws?.destroy();
    if (destino) await rm(destino, { force: true }).catch(() => {});
    const status = (err as { status?: number })?.status;
    if (status === 413) return erro('Vídeo muito grande (máx. 500 MB)', 413);
    if (status === 400) return erro('Arquivo inválido: envie um vídeo MP4 ou WebM', 400);
    console.error('[POST /api/lancamentos/upload]', err);
    return erro('Erro ao enviar o vídeo', 500);
  }
}
