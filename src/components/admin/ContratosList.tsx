"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Contrato } from "@/types";

interface Props {
  apiKey: string;
}

const EMPTY: Contrato = {
  imovelTitulo: "",
  clienteNome: "",
  clienteContato: "",
  logoUrl: "",
  tipo: "locacao",
  valor: 0,
  dataInicio: new Date().toISOString().split("T")[0],
  dataFim: "",
  status: "ativo",
  observacoes: "",
};

const STATUS_STYLES: Record<string, string> = {
  ativo: "bg-green-900/60 text-green-400 border border-green-700",
  pendente: "bg-yellow-900/60 text-yellow-400 border border-yellow-700",
  encerrado: "bg-gray-800 text-gray-400 border border-gray-700",
};

const STATUS_LABELS: Record<string, string> = {
  ativo: "Ativo",
  pendente: "Pendente",
  encerrado: "Encerrado",
};

const TIPO_LABELS: Record<string, string> = {
  locacao: "Locação",
  venda: "Venda",
  temporada: "Temporada",
};

function fmt(v: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
}

function fmtDate(d?: string) {
  if (!d) return "—";
  const [y, m, day] = d.split("T")[0].split("-");
  return `${day}/${m}/${y}`;
}

function LogoUpload({
  value,
  onChange,
  authHeader,
}: {
  value?: string;
  onChange: (url: string) => void;
  authHeader: string;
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
      <label className="block text-xs text-gray-400 mb-1">Logo da Empresa / Foto do Cliente</label>
      <div className="flex gap-2 items-start">
        {value ? (
          <div className="relative shrink-0 w-14 h-14 border border-gray-700 rounded overflow-hidden bg-gray-900">
            <img src={value} alt="logo" className="w-full h-full object-contain p-1" />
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
            placeholder="https://exemplo.com/corona-logo.png"
          />
          <p className="text-[10px] text-gray-600 mt-1">Logo da empresa ou foto do cliente · Ou cole uma URL externa</p>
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

export default function ContratosList({ apiKey }: Props) {
  const [items, setItems] = useState<Contrato[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<Contrato | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Contrato | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const authHeader = `Bearer ${apiKey}`;

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/contratos", { headers: { authorization: authHeader } })
      .then(r => r.json())
      .then(setItems)
      .catch(() => setError("Erro ao carregar contratos"))
      .finally(() => setLoading(false));
  }, [authHeader]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!edit) return;
    if (!edit.imovelTitulo.trim() || !edit.clienteNome.trim() || !edit.dataInicio) {
      setError("Imóvel, cliente e data de início são obrigatórios.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...edit,
        dataFim: edit.dataFim || null,
        clienteContato: edit.clienteContato || null,
        observacoes: edit.observacoes || null,
      };
      const r = await fetch("/api/contratos", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: authHeader },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error();
      setEdit(null);
      load();
    } catch {
      setError("Erro ao salvar contrato.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    await fetch(`/api/contratos/${id}`, { method: "DELETE", headers: { authorization: authHeader } });
    load();
  }

  const ativos = items.filter(i => i.status === "ativo").length;
  const pendentes = items.filter(i => i.status === "pendente").length;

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
            <h3 className="font-bold text-white text-sm mb-1 uppercase tracking-wider">Excluir contrato?</h3>
            <p className="text-gray-400 text-xs">
              O contrato de <span className="text-white">{confirmDelete.clienteNome}</span> será removido permanentemente.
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
                setError("Erro ao excluir contrato.");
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
          <h2 className="text-xl font-bold text-white">Contratos Ativos</h2>
          <p className="text-sm text-gray-400 mt-1">
            {ativos} ativo{ativos !== 1 ? "s" : ""}
            {pendentes > 0 && ` · ${pendentes} pendente${pendentes !== 1 ? "s" : ""}`}
            {" · "}{items.length} total
          </p>
        </div>
        {!edit && (
          <button
            onClick={() => setEdit({ ...EMPTY })}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded transition-colors"
          >
            + Novo Contrato
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/60 border border-red-700 rounded text-red-300 text-sm">{error}</div>
      )}

      {/* Form */}
      {edit && (
        <div className="mb-6 p-5 bg-[#1e1e1e] border border-gray-700 rounded-lg">
          <h3 className="text-white font-semibold mb-4">{edit.id ? "Editar Contrato" : "Novo Contrato"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Imóvel *</label>
              <input
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.imovelTitulo}
                onChange={e => setEdit({ ...edit, imovelTitulo: e.target.value })}
                placeholder="Ex.: Apartamento em Saquarema"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Cliente / Empresa *</label>
              <input
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.clienteNome}
                onChange={e => setEdit({ ...edit, clienteNome: e.target.value })}
                placeholder="Ex.: Maria Souza ou Corona S/A"
              />
            </div>
            <div className="md:col-span-2">
              <LogoUpload
                value={edit.logoUrl}
                onChange={url => setEdit({ ...edit, logoUrl: url })}
                authHeader={authHeader}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Contato do Cliente</label>
              <input
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.clienteContato ?? ""}
                onChange={e => setEdit({ ...edit, clienteContato: e.target.value })}
                placeholder="WhatsApp ou e-mail"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Tipo</label>
              <select
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.tipo}
                onChange={e => setEdit({ ...edit, tipo: e.target.value as Contrato["tipo"] })}
              >
                <option value="locacao">Locação</option>
                <option value="venda">Venda</option>
                <option value="temporada">Temporada</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Valor (R$) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.valor || ""}
                onChange={e => setEdit({ ...edit, valor: Number(e.target.value) })}
                placeholder="0,00"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Status</label>
              <select
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.status}
                onChange={e => setEdit({ ...edit, status: e.target.value as Contrato["status"] })}
              >
                <option value="ativo">Ativo</option>
                <option value="pendente">Pendente</option>
                <option value="encerrado">Encerrado</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Data de Início *</label>
              <input
                type="date"
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.dataInicio}
                onChange={e => setEdit({ ...edit, dataInicio: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Data de Fim</label>
              <input
                type="date"
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                value={edit.dataFim ?? ""}
                onChange={e => setEdit({ ...edit, dataFim: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Observações</label>
              <textarea
                rows={2}
                className="w-full bg-[#111] border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none"
                value={edit.observacoes ?? ""}
                onChange={e => setEdit({ ...edit, observacoes: e.target.value })}
                placeholder="Notas adicionais sobre o contrato…"
              />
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
          <p className="text-4xl mb-3">📄</p>
          <p>Nenhum contrato cadastrado ainda.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#1a1a1a] text-gray-400 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Logo</th>
                <th className="px-4 py-3 text-left">Imóvel</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-center">Tipo</th>
                <th className="px-4 py-3 text-right">Valor</th>
                <th className="px-4 py-3 text-center">Início</th>
                <th className="px-4 py-3 text-center">Fim</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-t border-gray-800 hover:bg-[#1a1a1a] transition-colors">
                  <td className="px-4 py-3">
                    {item.logoUrl ? (
                      <img
                        src={item.logoUrl}
                        alt={item.clienteNome}
                        className="w-10 h-10 object-contain rounded border border-gray-700 bg-gray-900 p-0.5"
                      />
                    ) : (
                      <div className="w-10 h-10 flex items-center justify-center rounded border border-gray-800 bg-gray-900 text-gray-600 text-xs">—</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-white font-medium">
                    <p className="whitespace-nowrap max-w-[160px] truncate">{item.imovelTitulo}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-300 whitespace-nowrap">
                    <p>{item.clienteNome}</p>
                    {item.clienteContato && (
                      <p className="text-xs text-gray-500">{item.clienteContato}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-400 whitespace-nowrap">
                    {TIPO_LABELS[item.tipo] ?? item.tipo}
                  </td>
                  <td className="px-4 py-3 text-right text-green-400 font-mono whitespace-nowrap">
                    {fmt(item.valor)}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-400 whitespace-nowrap">
                    {fmtDate(item.dataInicio)}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-400 whitespace-nowrap">
                    {fmtDate(item.dataFim)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${STATUS_STYLES[item.status] ?? ""}`}>
                      {STATUS_LABELS[item.status] ?? item.status}
                    </span>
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
