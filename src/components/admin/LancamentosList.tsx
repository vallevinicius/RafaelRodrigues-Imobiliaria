"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import type { Lancamento } from "@/lib/lancamentos";
import { MAX_LANCAMENTOS } from "@/lib/lancamentos";
import { VIDEO_MAX_BYTES, isArquivoLancamento } from "@/lib/lancamento-arquivo";

interface Props {
  apiKey: string;
}

interface Rascunho {
  id?: number;
  ordem: number;
  titulo: string;
  descricao: string;
  videoUrl: string;
  ativo: boolean;
}

const POSICOES = Array.from({ length: MAX_LANCAMENTOS }, (_, i) => i + 1);

const campo =
  "w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500";

export default function LancamentosList({ apiKey }: Props) {
  const [itens, setItens] = useState<Lancamento[]>([]);
  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [progresso, setProgresso] = useState<number | null>(null); // 0–100 enquanto envia
  const inputArquivo = useRef<HTMLInputElement>(null);
  const auth = `Bearer ${apiKey}`;

  const carregar = useCallback(async () => {
    try {
      const r = await fetch("/api/lancamentos", { headers: { authorization: auth } });
      if (!r.ok) throw new Error();
      setItens(await r.json());
      setErro("");
    } catch {
      setErro("Não foi possível carregar os lançamentos.");
    }
  }, [auth]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvar() {
    if (!rascunho) return;
    setSalvando(true);
    setErro("");
    try {
      const r = await fetch("/api/lancamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: auth },
        body: JSON.stringify(rascunho),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error ?? "Erro ao salvar");
      setRascunho(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setSalvando(false);
    }
  }

  /** Envia o vídeo do dispositivo (corpo cru, gravado em disco por stream) com barra de progresso. */
  function enviarVideo(arquivo: File) {
    if (!rascunho) return;
    if (!arquivo.type.startsWith("video/")) return setErro("Escolha um arquivo de vídeo (MP4 ou WebM).");
    if (arquivo.size > VIDEO_MAX_BYTES) return setErro("Vídeo muito grande (máx. 500 MB).");

    setErro("");
    setProgresso(0);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/lancamentos/upload");
    xhr.setRequestHeader("authorization", auth);
    xhr.setRequestHeader("Content-Type", arquivo.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgresso(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setProgresso(null);
      let data: { url?: string; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* resposta sem JSON (ex.: limite do servidor) */
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.url) {
        const url = data.url;
        setRascunho((r) => (r ? { ...r, videoUrl: url } : r));
      } else if (xhr.status === 413) {
        setErro(data.error ?? "Vídeo muito grande para o servidor. Verifique o limite do nginx (client_max_body_size).");
      } else {
        setErro(data.error ?? "Falha ao enviar o vídeo.");
      }
    };
    xhr.onerror = () => {
      setProgresso(null);
      setErro("Falha de conexão durante o envio.");
    };
    xhr.send(arquivo);
  }

  async function excluir(item: Lancamento) {
    if (!window.confirm(`Excluir o lançamento "${item.titulo}"?`)) return;
    try {
      const r = await fetch(`/api/lancamentos/${item.id}`, { method: "DELETE", headers: { authorization: auth } });
      if (!r.ok) throw new Error();
      await carregar();
    } catch {
      setErro("Falha ao excluir. Verifique a conexão.");
    }
  }

  const novo = (ordem: number): Rascunho => ({ ordem, titulo: "", descricao: "", videoUrl: "", ativo: true });
  const editar = (i: Lancamento): Rascunho => ({
    id: i.id,
    ordem: i.ordem,
    titulo: i.titulo,
    descricao: i.descricao ?? "",
    videoUrl: i.videoUrl,
    ativo: i.ativo ?? true,
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-bold uppercase tracking-widest text-white" style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)" }}>
          Lançamentos
        </h2>
        <p style={{ color: "var(--color-text-muted)", fontSize: "var(--text-xs)" }}>
          Até {MAX_LANCAMENTOS} vídeos completos, exibidos no topo da home. Envie o arquivo do computador/celular
          (MP4 ou WebM, até 500 MB) ou use um link do YouTube, Vimeo ou Instagram.
        </p>
      </div>

      {erro && (
        <div className="px-4 py-3 text-red-400 border border-red-500/30 bg-red-500/10" role="alert" style={{ fontSize: "var(--text-sm)" }}>
          {erro}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {POSICOES.map((pos) => {
          const item = itens.find((i) => i.ordem === pos);
          const editando = rascunho?.ordem === pos ? rascunho : null;

          return (
            <div key={pos} className="p-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
              <p className="mb-3 font-bold uppercase tracking-widest" style={{ color: "var(--color-text-muted)", fontSize: "11px" }}>
                Vídeo {pos}
              </p>

              {editando ? (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs text-gray-400" htmlFor={`lt-${pos}`}>Título *</label>
                    <input id={`lt-${pos}`} className={campo} maxLength={150} value={editando.titulo}
                      onChange={(e) => setRascunho({ ...editando, titulo: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-gray-400" htmlFor={`ld-${pos}`}>Descrição (opcional)</label>
                    <input id={`ld-${pos}`} className={campo} maxLength={300} value={editando.descricao}
                      onChange={(e) => setRascunho({ ...editando, descricao: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-gray-400" htmlFor={`lv-${pos}`}>Vídeo *</label>
                    <input ref={inputArquivo} type="file" accept="video/mp4,video/webm" className="hidden"
                      aria-label={`Arquivo de vídeo ${pos}`}
                      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) enviarVideo(f); }} />
                    <button type="button" onClick={() => inputArquivo.current?.click()} disabled={progresso !== null}
                      className="mb-2 w-full py-3 font-bold uppercase tracking-widest text-white disabled:opacity-60"
                      style={{ background: "var(--color-surface-offset)", border: "1px dashed var(--color-border)", fontSize: "var(--text-xs)" }}>
                      {progresso !== null ? `Enviando… ${progresso}%` : isArquivoLancamento(editando.videoUrl) ? "Trocar vídeo (enviar outro arquivo)" : "Enviar vídeo do dispositivo"}
                    </button>
                    {progresso !== null && (
                      <div className="mb-2 h-1.5 w-full overflow-hidden rounded bg-gray-800" role="progressbar" aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full" style={{ width: `${progresso}%`, background: "var(--color-primary)" }} />
                      </div>
                    )}
                    {isArquivoLancamento(editando.videoUrl) ? (
                      <p className="text-xs text-emerald-400">Arquivo enviado ✓ (MP4 ou WebM, até 500 MB)</p>
                    ) : (
                      <>
                        <label className="mb-1 block text-xs text-gray-500" htmlFor={`lv-${pos}`}>ou cole um link do YouTube, Vimeo ou Instagram</label>
                        <input id={`lv-${pos}`} className={campo} maxLength={500} placeholder="https://www.youtube.com/watch?v=…"
                          value={editando.videoUrl} onChange={(e) => setRascunho({ ...editando, videoUrl: e.target.value })} />
                      </>
                    )}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-300">
                    <input type="checkbox" checked={editando.ativo}
                      onChange={(e) => setRascunho({ ...editando, ativo: e.target.checked })} />
                    Exibir no site
                  </label>
                  <div className="flex gap-2">
                    <button type="button" onClick={salvar} disabled={salvando || progresso !== null}
                      className="px-4 py-2 font-bold uppercase tracking-widest text-white disabled:opacity-50"
                      style={{ background: "var(--color-primary)", fontSize: "var(--text-xs)" }}>
                      {salvando ? "Salvando…" : "Salvar"}
                    </button>
                    <button type="button" onClick={() => { setRascunho(null); setErro(""); }}
                      className="px-4 py-2 font-bold uppercase tracking-widest"
                      style={{ border: "1px solid var(--color-border)", color: "var(--color-text-muted)", fontSize: "var(--text-xs)" }}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : item ? (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{item.titulo}</p>
                    <p className="truncate" style={{ color: "var(--color-text-faint)", fontSize: "var(--text-xs)" }}>{item.videoUrl}</p>
                    <p className="mt-1 text-xs" style={{ color: item.ativo ? "#34d399" : "var(--color-text-faint)" }}>
                      {item.ativo ? "Exibindo no site" : "Oculto"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" title="Editar" aria-label={`Editar vídeo ${pos}`} onClick={() => { setErro(""); setRascunho(editar(item)); }}
                      className="p-1.5 text-gray-400 hover:text-orange-400"><Edit2 size={14} /></button>
                    <button type="button" title="Excluir" aria-label={`Excluir vídeo ${pos}`} onClick={() => excluir(item)}
                      className="p-1.5 text-gray-400 hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => { setErro(""); setRascunho(novo(pos)); }}
                  className="flex w-full items-center justify-center gap-2 py-6 text-gray-400 hover:text-orange-400"
                  style={{ border: "1px dashed var(--color-border)", fontSize: "var(--text-sm)" }}>
                  <Plus size={15} /> Adicionar vídeo {pos}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
