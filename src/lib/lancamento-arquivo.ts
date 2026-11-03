// Vídeos de lançamentos enviados do dispositivo (gravados em uploads/lancamentos).
// Funções puras aqui; a gravação em disco fica na rota de upload.

export const PASTA_LANCAMENTOS = 'lancamentos';
export const VIDEO_MAX_BYTES = 500 * 1024 * 1024; // 500 MB

/** Só os arquivos que a nossa própria rota de upload gera. */
const URL_ARQUIVO = /^\/api\/imagens\/lancamentos\/([A-Za-z0-9_-]+\.(?:mp4|webm))$/;

export function isArquivoLancamento(url: string): boolean {
  return URL_ARQUIVO.test(url);
}

/** Nome do arquivo dentro de uploads/lancamentos, ou null se a URL não for de um arquivo nosso. */
export function nomeArquivoLancamento(url: string): string | null {
  return URL_ARQUIVO.exec(url)?.[1] ?? null;
}

/**
 * Confere o conteúdo (não só a extensão/Content-Type, que o cliente controla):
 * MP4/M4V/MOV têm "ftyp" nos bytes 4–7; WebM/Matroska começa com 1A 45 DF A3.
 */
export function detectarVideo(inicio: Uint8Array): 'mp4' | 'webm' | null {
  if (inicio.length >= 12 && inicio[4] === 0x66 && inicio[5] === 0x74 && inicio[6] === 0x79 && inicio[7] === 0x70) {
    return 'mp4';
  }
  if (inicio.length >= 4 && inicio[0] === 0x1a && inicio[1] === 0x45 && inicio[2] === 0xdf && inicio[3] === 0xa3) {
    return 'webm';
  }
  return null;
}
