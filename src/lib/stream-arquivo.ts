import { createReadStream } from "fs";

/**
 * Stream de arquivo seguro contra cancelamento: o navegador aborta pedidos de vídeo com frequência
 * (pular no vídeo, trocar de vídeo). `Readable.toWeb` continuava empurrando dados depois do cancelamento
 * e lançava "Controller is already closed" como erro não tratado.
 */
export function streamArquivo(filePath: string, opts?: { start: number; end: number }): ReadableStream<Uint8Array> {
  const fonte = createReadStream(filePath, opts);
  let encerrado = false;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      fonte.on("data", (chunk) => {
        if (encerrado) return;
        controller.enqueue(new Uint8Array(chunk as Buffer));
        if ((controller.desiredSize ?? 1) <= 0) fonte.pause();
      });
      fonte.on("end", () => {
        if (encerrado) return;
        encerrado = true;
        controller.close();
      });
      fonte.on("error", (err) => {
        if (encerrado) return;
        encerrado = true;
        controller.error(err);
      });
    },
    pull() {
      if (!encerrado) fonte.resume();
    },
    cancel() {
      encerrado = true;
      fonte.destroy();
    },
  });
}
