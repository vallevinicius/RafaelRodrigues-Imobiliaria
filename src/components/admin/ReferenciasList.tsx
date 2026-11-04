"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Referencia } from "@/types";

interface Props {
  apiKey: string;
}

const EMPTY: Referencia = {
  clienteNome: "",
  texto: "",
  imovelTitulo: "",
  fotoUrl: "",
  nota: 5,
  aprovado: false,
};

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          type={onChange ? "button" : undefined}
          onClick={() => onChange?.(s)}
          className={`text-xl transition-colors ${s <= value ? "text-yellow-400" : "text-gray-600"} ${onChange ? "hover:text-yellow-300 cursor-pointer" : "cursor-default"}`}
          aria-label={`${s} estrela${s > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function FotoUpload({
  value,
  onChange,
  authHeader,
  label = "Foto / Logo",
  placeholder = "URL ou faça upload",
  hint = "Foto do cliente ou logo da empresa",
}: {
  value?: string;
  onChange: (url: string) => void;
  authHeader: string;
  label?: string;
  placeholder?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");

  async function handleFile(f: File) {
    if (!f.type.startsWith("image/")) {
      setUploadErr("Envie um arquivo de imagem válido.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setUploadErr("Imagem muito grande (máximo 10MB).");
      return;
    }
    setUploading(true);
    setUploadErr("");
    const fd = new FormData();
    fd.append("file", f);
    try {
      const r = await fetch("/api/upload", { method: "POST", headers: { authorization: authHeader }, body: fd });
      const data = await r.json().catch(() => null);
      if (!r.ok) {
        if (r.status === 413) throw new Error("Arquivo muito grande para o servidor");
        throw new Error(data?.error ?? "Erro ao enviar arquivo");
      }
      if (data?.url) onChange(data.url);
    } catch (e: unknown) {
      setUploadErr(e instanceof Error ? e.message : "Erro no upload");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <div className="flex gap-2 items-start">
        {value ? (
          <div className="relative shrink-0 w-14 h-14 border border-gray-700 rounded overflow-hidden bg-gray-900">
            <img src={value} alt="preview" className="w-full h-full object-contain p-1" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute top-0.5 right-0.5 w-4 h-4 flex items-center justify-center bg-black/70 text-white rounded-full text-[9px] hover:bg-red-600 transition-colors"
              title="Remover"
            >✕</button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="shrink-0 w-14 h-14 flex flex-col items-center justify-center border border-dashed border-gray-600 rounded bg-gray-900 hover:border-orange-500 hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
            title="Fazer upload"
          >
            {uploading ? (
              <span className="text-[10px] text-orange-400">…</span>
            ) : (
              <>
                <span className="text-xl text-gray-500">↑</span>
                <span className="text-[9px] text-gray-500">Upload</span>
              </>
            )}
          </button>
        )}
        <div className="flex-1">
          <input
            className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
            value={value ?? ""}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
          />
          <p className="text-[10px] text-gray-600 mt-1">{hint} · Ou cole uma URL externa</p>
          {uploadErr && <p className="text-[10px] text-red-400 mt-1">{uploadErr}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
      />
    </div>
  );
}

export default function ReferenciasList({ apiKey }: Props) {
  const [items, setItems] = useState<Referencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<Referencia | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Referencia | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const authHeader = `Bearer ${apiKey}`;

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/referencias", { headers: { authorization: authHeader } })
      .then(r => r.json())
      .then(setItems)
      .catch(() => setError("Erro ao carregar referências"))
      .finally(() => setLoading(false));
  }, [authHeader]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!edit) return;
    if (!edit.clienteNome.trim() || !edit.texto.trim()) {
      setError("Nome do cliente e texto são obrigatórios.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const r = await fetch("/api/referencias", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: authHeader },
        body: JSON.stringify(edit),
      });
      if (!r.ok) throw new Error();
      setEdit(null);
      load();
    } catch {
      setError("Erro ao salvar referência.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    await fetch(`/api/referencias/${id}`, { method: "DELETE", headers: { authorization: authHeader } });
    load();
  }

  async function toggleAprovado(item: Referencia) {
    await fetch("/api/referencias", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: authHeader },
      body: JSON.stringify({ ...item, aprovado: !item.aprovado }),
    });
    load();
  }

  const DeleteModal = confirmDelete ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={() => setConfirmDelete(null)}
    >
      <div
        className="w-full max-w-sm p-6 space-y-4 bg-[#1e1e1e] border border-gray-700 rounded-lg"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 flex items-center justify-center shrink-0 rounded bg-red-900/40 border border-red-800">
            <span aria-hidden="true">🗑️</span>
          </div>
          <div>
            <h3 className="font-bold text-white text-sm mb-1 uppercase tracking-wider">Excluir referência?</h3>
            <p className="text-gray-400 text-xs">
              A referência de <span className="text-white">{confirmDelete.clienteNome}</span> será removida permanentemente.
            </p>
          </div>
        </div>
        <div className="flex gap-3 pt-1">
          <button
            onClick={() => setConfirmDelete(null)}
            className="flex-1 py-2.5 font-bold uppercase tracking-widest text-xs border border-gray-700 text-gray-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={async () => {
              if (!confirmDelete.id) return;
              try {
                setError("");
                await remove(confirmDelete.id);
                setConfirmDelete(null);
              } catch {
                setError("Erro ao excluir referência.");
              }
            }}
            className="flex-1 py-2.5 font-bold uppercase tracking-widest text-xs text-white bg-red-600 hover:bg-red-700 transition-colors"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div>
      {DeleteModal}
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Referências de Clientes</h2>
          <p className="text-sm text-gray-400 mt-1">{items.length} referência{items.length !== 1 ? "s" : ""} cadastrada{items.length !== 1 ? "s" : ""}</p>
        </div>
        {!edit && (
          <button
            onClick={() => setEdit({ ...EMPTY })}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded transition-colors"
          >
            + Nova Referência
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/60 border border-red-700 rounded text-red-300 text-sm">{error}</div>
      )}

      {/* Form */}
      {edit && (
        <div className="mb-6 p-5 bg-[#1e1e1e] border border-gray-700 rounded-lg">
          <h3 className="text-white font-semibold mb-4">{edit.id ? "Editar Referência" : "Nova Referência"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Nome do Cliente / Empresa *</label>
              <input
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.clienteNome}
                onChange={e => setEdit({ ...edit, clienteNome: e.target.value })}
                placeholder="Ex.: João Silva ou Corona S/A"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Imóvel (opcional)</label>
              <input
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.imovelTitulo ?? ""}
                onChange={e => setEdit({ ...edit, imovelTitulo: e.target.value })}
                placeholder="Ex.: Casa em Saquarema"
              />
            </div>
            <div className="md:col-span-2">
              <FotoUpload
                value={edit.fotoUrl}
                onChange={url => setEdit({ ...edit, fotoUrl: url })}
                authHeader={authHeader}
                label="Foto / Logo do Cliente ou Empresa"
                placeholder="https://exemplo.com/logo.png"
                hint="Foto do cliente ou logo da empresa parceira"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Depoimento *</label>
              <textarea
                rows={3}
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none"
                value={edit.texto}
                onChange={e => setEdit({ ...edit, texto: e.target.value })}
                placeholder="O que o cliente disse sobre o atendimento..."
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-2">Nota</label>
              <Stars value={edit.nota} onChange={v => setEdit({ ...edit, nota: v })} />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input
                type="checkbox"
                id="aprovado"
                checked={edit.aprovado}
                onChange={e => setEdit({ ...edit, aprovado: e.target.checked })}
                className="accent-orange-500 w-4 h-4"
              />
              <label htmlFor="aprovado" className="text-sm text-gray-300 cursor-pointer">
                Aprovada (visível no site)
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={save}
              disabled={saving}
              className="px-5 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-sm font-bold rounded transition-colors"
            >
              {saving ? "Salvando…" : "Salvar"}
            </button>
            <button
              onClick={() => { setEdit(null); setError(""); }}
              className="px-5 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-gray-400 text-sm">Carregando…</p>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-3">💬</p>
          <p>Nenhuma referência cadastrada ainda.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#1a1a1a] text-gray-400 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Foto</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-left">Depoimento</th>
                <th className="px-4 py-3 text-left">Imóvel</th>
                <th className="px-4 py-3 text-center">Nota</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-t border-gray-800 hover:bg-[#1a1a1a] transition-colors">
                  <td className="px-4 py-3">
                    {item.fotoUrl ? (
                      <img
                        src={item.fotoUrl}
                        alt={item.clienteNome}
                        className="w-10 h-10 object-contain rounded border border-gray-700 bg-gray-900 p-0.5"
                      />
                    ) : (
                      <div className="w-10 h-10 flex items-center justify-center rounded border border-gray-800 bg-gray-900 text-gray-600 text-xs">—</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-white font-medium whitespace-nowrap">{item.clienteNome}</td>
                  <td className="px-4 py-3 text-gray-300 max-w-xs">
                    <p className="line-clamp-2">{item.texto}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{item.imovelTitulo || "—"}</td>
                  <td className="px-4 py-3 text-center">
                    <Stars value={item.nota} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => toggleAprovado(item)}
                      className={`px-2 py-0.5 rounded-full text-xs font-bold transition-colors ${
                        item.aprovado
                          ? "bg-green-900/60 text-green-400 border border-green-700 hover:bg-green-900"
                          : "bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"
                      }`}
                    >
                      {item.aprovado ? "Aprovada" : "Pendente"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEdit({ ...item })}
                        className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => setConfirmDelete(item)}
                        className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-red-950 transition-colors"
                        title="Excluir"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
