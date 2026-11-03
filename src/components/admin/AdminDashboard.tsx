'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit2, Trash2, LogOut, Home, Eye, EyeOff,
  Star, TrendingUp, Building2, Search,
} from 'lucide-react';
import { logout } from '@/lib/admin-auth';
import { fetchImoveisApi, removeImovelApi } from '@/lib/imoveis-store';
import ImovelForm from './ImovelForm';
import ReferenciasList from './ReferenciasList';
import ContratosList from './ContratosList';
import LancamentosList from './LancamentosList';
import type { Imovel } from '@/types';
import { formatBRL } from '@/lib/booking';

interface Props {
  apiKey: string;
  onLogout: () => void;
}

const TIPO_LABEL: Record<string, string> = {
  apartamento: 'Apto',
  casa: 'Casa',
  cobertura: 'Cobert.',
  terreno: 'Terreno',
  comercial: 'Comercial',
};

export default function AdminDashboard({ apiKey, onLogout }: Props) {
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [tab, setTab] = useState<'imoveis' | 'lancamentos' | 'referencias' | 'contratos'>('imoveis');
  const [editing, setEditing] = useState<Imovel | null>(null);
  const [filter, setFilter] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Imovel | null>(null);
  const [loadError, setLoadError] = useState('');

  const loadImoveis = useCallback(async () => {
    try {
      setLoadError('');
      const data = await fetchImoveisApi();
      setImoveis(data);
    } catch {
      setLoadError('Não foi possível carregar os imóveis.');
    }
  }, []);

  useEffect(() => { loadImoveis(); }, [loadImoveis]);

  function handleLogout() { logout(); onLogout(); }
  function handleAdd() { setEditing(null); setView('form'); }
  function handleEdit(im: Imovel) { setEditing(im); setView('form'); }

  function handleDelete(im: Imovel) {
    setConfirmDelete(im);
  }

  function confirmDeleteAction() {
    if (!confirmDelete?.id) return;
    removeImovelApi(confirmDelete.id, apiKey)
      .then(() => { setConfirmDelete(null); loadImoveis(); })
      .catch(() => setLoadError('Falha ao excluir. Verifique a conexão.'));
  }

  function handleFormDone() { setView('list'); loadImoveis(); }

  if (view === 'form') {
    return <ImovelForm imovel={editing} apiKey={apiKey} onSave={handleFormDone} onCancel={() => setView('list')} />;
  }

  // ── Modal de confirmação de exclusão ──────────────────────
  const DeleteModal = confirmDelete ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={() => setConfirmDelete(null)}
    >
      <div
        className="w-full max-w-sm p-6 space-y-4"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'rgba(239,68,68,0.15)' }}>
            <Trash2 size={16} className="text-red-400" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm mb-1" style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Excluir imóvel?
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>
              <span className="text-white">&ldquo;{confirmDelete.titulo}&rdquo;</span> será removido da listagem.
            </p>
          </div>
        </div>
        <div className="flex gap-3 pt-1">
          <button
            onClick={() => setConfirmDelete(null)}
            className="flex-1 py-2.5 font-bold uppercase tracking-widest transition-colors hover:text-white"
            style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}
          >
            Cancelar
          </button>
          <button
            onClick={confirmDeleteAction}
            className="flex-1 py-2.5 font-bold uppercase tracking-widest text-white transition-colors hover:opacity-90"
            style={{ background: '#dc2626', fontSize: 'var(--text-xs)' }}
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const filtered = imoveis.filter((im) =>
    [im.titulo, im.codigo, im.bairro, im.cidade].some((v) =>
      v.toLowerCase().includes(filter.toLowerCase())
    )
  );

  const total = imoveis.length;
  const emVenda = imoveis.filter((i) => i.transacao === 'venda').length;
  const emLocacao = imoveis.filter((i) => i.transacao === 'locacao').length;
  const destaques = imoveis.filter((i) => i.destaque).length;

  return (
    <div className="min-h-screen" style={{ background: '#0e0e0e', color: 'var(--color-text)', fontFamily: 'var(--font-body)' }}>
      {DeleteModal}
      {loadError && (
        <div className="mx-6 mt-4 px-4 py-3 text-red-400 border border-red-500/30 bg-red-500/10" style={{ fontSize: 'var(--text-sm)' }}>
          {loadError}
        </div>
      )}
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-6 py-4"
        style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary)' }}>
            <Building2 size={15} className="text-white" />
          </div>
          <span
            className="font-bold text-white uppercase tracking-widest text-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Painel Admin
          </span>
          <span style={{ color: 'var(--color-text-faint)', fontSize: 'var(--text-xs)' }}>
            Rafael Rodrigues Imóveis
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="/"
            target="_blank"
            className="flex items-center gap-1.5 transition-colors hover:text-white"
            style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}
          >
            <Home size={13} /> Ver site
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 transition-colors hover:text-red-400"
            style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}
          >
            <LogOut size={13} /> Sair
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: total, icon: Building2, color: 'var(--color-primary)' },
            { label: 'À Venda', value: emVenda, icon: TrendingUp, color: '#22c55e' },
            { label: 'Locação', value: emLocacao, icon: Home, color: '#3b82f6' },
            { label: 'Destaques', value: destaques, icon: Star, color: '#f59e0b' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="p-5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                  {label}
                </span>
                <Icon size={15} style={{ color }} />
              </div>
              <span className="text-4xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-0" style={{ borderBottom: '1px solid var(--color-border)' }}>
          {([
            { key: 'imoveis', label: 'Imóveis' },
            { key: 'lancamentos', label: 'Lançamentos' },
            { key: 'referencias', label: 'Referências' },
            { key: 'contratos', label: 'Contratos Ativos' },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="px-5 py-3 text-sm font-bold uppercase tracking-widest transition-colors"
              style={{
                color: tab === key ? 'var(--color-primary)' : 'var(--color-text-muted)',
                borderBottom: tab === key ? '2px solid var(--color-primary)' : '2px solid transparent',
                background: 'transparent',
                marginBottom: '-1px',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'lancamentos' && <LancamentosList apiKey={apiKey} />}
        {tab === 'referencias' && <ReferenciasList apiKey={apiKey} />}
        {tab === 'contratos' && <ContratosList apiKey={apiKey} />}

        {tab === 'imoveis' && (<>
        {/* ── Toolbar ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="font-bold uppercase tracking-widest text-white" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)' }}>
            Imóveis Cadastrados
          </h2>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-faint)' }} />
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Buscar por título, código ou bairro…"
                className="pl-9 pr-4 py-2.5 outline-none transition-colors w-72"
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                  fontSize: 'var(--text-xs)',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
              />
            </div>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-5 py-2.5 text-white font-bold uppercase tracking-widest transition-colors hover:opacity-90"
              style={{ background: 'var(--color-primary)', fontSize: 'var(--text-xs)' }}
            >
              <Plus size={15} /> Adicionar Imóvel
            </button>
          </div>
        </div>

        {/* ── Table ── */}
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ fontSize: 'var(--text-xs)' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Foto', 'Código', 'Imóvel', 'Tipo', 'Negócio', 'Preço', 'Bairro', 'Status', 'Ações'].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 font-bold uppercase tracking-widest"
                      style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16" style={{ color: 'var(--color-text-muted)' }}>
                      Nenhum imóvel encontrado.
                    </td>
                  </tr>
                ) : filtered.map((im) => (
                  <tr
                    key={im.id}
                    style={{ borderBottom: '1px solid var(--color-divider)' }}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    {/* Foto */}
                    <td className="px-4 py-3">
                      <img
                        src={im.images[0]}
                        alt={im.titulo}
                        className="w-14 h-10 object-cover rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${im.id}/120/90`;
                        }}
                      />
                    </td>
                    {/* Código */}
                    <td className="px-4 py-3 font-mono" style={{ color: 'var(--color-text-faint)' }}>
                      {im.codigo}
                    </td>
                    {/* Título */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white max-w-[220px] truncate">{im.titulo}</div>
                    </td>
                    {/* Tipo */}
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                        style={{ background: 'var(--color-surface-offset)', color: 'var(--color-text-muted)' }}
                      >
                        {TIPO_LABEL[im.tipo] ?? im.tipo}
                      </span>
                    </td>
                    {/* Negócio */}
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white"
                        style={{ background: im.transacao === 'venda' ? 'var(--color-primary)' : '#16a34a' }}
                      >
                        {im.transacao === 'venda' ? 'Venda' : 'Locação'}
                      </span>
                    </td>
                    {/* Preço */}
                    <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                      {formatBRL(im.preco)}
                    </td>
                    {/* Bairro */}
                    <td className="px-4 py-3" style={{ color: 'var(--color-text-muted)' }}>
                      {im.bairro}
                    </td>
                    {/* Status */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {im.vendido ? (
                          <span className="flex items-center gap-1 text-blue-400">
                            🏷️ Vendido
                          </span>
                        ) : im.disponivel ? (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <Eye size={11} /> Ativo
                          </span>
                        ) : (
                          <span className="flex items-center gap-1" style={{ color: 'var(--color-text-faint)' }}>
                            <EyeOff size={11} /> Inativo
                          </span>
                        )}
                        {im.destaque && <Star size={11} className="text-amber-400 ml-1" />}
                      </div>
                    </td>
                    {/* Ações */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(im)}
                          className="p-1.5 rounded transition-colors"
                          style={{ color: 'var(--color-text-muted)' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-primary)'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-muted)'; }}
                          title="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(im)}
                          className="p-1.5 rounded transition-colors"
                          style={{ color: 'var(--color-text-muted)' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#f87171'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-muted)'; }}
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-faint)' }}>
          {filtered.length} imóvel{filtered.length !== 1 ? 'is' : ''} exibido{filtered.length !== 1 ? 's' : ''} de {total} cadastrado{total !== 1 ? 's' : ''}.
        </p>
        </>)}
      </main>
    </div>
  );
}
