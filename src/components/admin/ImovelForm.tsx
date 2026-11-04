'use client';

import { useState } from 'react';
import { ArrowLeft, Plus, Trash2, ImageIcon, Video } from 'lucide-react';
import type { Imovel, ImovelAtributo, ImovelTipo, TransacaoTipo } from '@/types';
import { upsertImovelApi } from '@/lib/imoveis-store';
import { valorPorExtenso } from '@/lib/booking';

// ── Constantes ───────────────────────────────────────────

const TIPOS: { value: ImovelTipo; label: string }[] = [
  { value: 'casa', label: 'Casa' },
  { value: 'apartamento', label: 'Apartamento' },
  { value: 'cobertura', label: 'Cobertura' },
  { value: 'terreno', label: 'Terreno' },
  { value: 'comercial', label: 'Comercial' },
];

const TRANSACOES: { value: TransacaoTipo; label: string }[] = [
  { value: 'venda', label: 'Venda' },
  { value: 'locacao', label: 'Locação' },
  { value: 'temporada', label: 'Temporada' },
  { value: 'venda_locacao', label: 'Venda e Locação' },
];

const ATRIBUTOS_PADRAO: ImovelAtributo[] = [
  { icon: 'wifi', label: 'Wi-Fi' },
  { icon: 'shield', label: 'Portaria 24h' },
  { icon: 'shield', label: 'Cond. Fechado' },
  { icon: 'dumbbell', label: 'Academia' },
  { icon: 'waves', label: 'Piscina' },
  { icon: 'waves', label: 'Vista Mar' },
  { icon: 'flame', label: 'Churrasqueira' },
  { icon: 'flame', label: 'Lareira' },
  { icon: 'trees', label: 'Área Verde' },
  { icon: 'trees', label: 'Quintal' },
  { icon: 'zap', label: 'Energia Solar' },
  { icon: 'droplets', label: 'Água e Esgoto' },
  { icon: 'car', label: 'Garagem Coberta' },
  { icon: 'tag', label: 'Mobiliado' },
  { icon: 'tag', label: 'Semimobiliado' },
];

const BAIRROS = [
  'Itaúna', 'Nova Itaúna', 'Barreira', 'Bacaxá', 'Leigo', 'Porto da Roca', 'Centro de Saquarema',
  'Porto Novo', 'Gravata', 'Jardim', 'Barra Nova', 'Areial', 'Boqueirão',
].sort((a, b) => a.localeCompare(b, 'pt-BR'));

const TIPO_PREFIXO: Record<ImovelTipo, string> = {
  apartamento: 'AP',
  casa: 'CS',
  cobertura: 'CO',
  terreno: 'TR',
  comercial: 'CM',
};

// ── Helpers de estilo ─────────────────────────────────────

function cls(error?: string) {
  return [
    'w-full px-3 py-2.5 outline-none transition-colors',
    'bg-[var(--color-surface-2)] text-[var(--color-text)]',
    error ? 'border border-red-500' : 'border border-[var(--color-border)]',
    'focus:border-[var(--color-primary)]',
  ].join(' ');
}

// ── Sub-componentes ───────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4 mt-8">
      <h2
        className="font-bold uppercase tracking-widest shrink-0"
        style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}
      >
        {children}
      </h2>
      <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
    </div>
  );
}

function Field({
  label,
  children,
  error,
  half,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  half?: boolean;
}) {
  return (
    <div className={half ? '' : ''}>
      <label
        className="block mb-1.5 font-bold uppercase tracking-widest"
        style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-red-400" style={{ fontSize: 'var(--text-xs)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

// ── Tipo do formulário ────────────────────────────────────

type FormData = Imovel;

function emptyForm(): FormData {
  return {
    codigo: `CS-${String(Date.now()).slice(-4)}`,
    id: undefined,
    titulo: '',
    descricao: '',
    tipo: 'casa',
    transacao: 'venda',
    preco: 0,
    precoLocacao: undefined,
    precoNegociavel: false,
    condominio: undefined,
    iptu: undefined,
    dormitorios: 0,
    suites: 0,
    banheiros: 0,
    vagas: 0,
    areaTotal: 0,
    areaConstruida: undefined,
    bairro: '',
    cidade: 'Saquarema',
    estado: 'RJ',
    images: [''],
    videos: [],
    atributos: [],
    destaque: false,
    disponivel: true,
    vendido: false,
  };
}

// ── Componente principal ──────────────────────────────────

interface Props {
  imovel: Imovel | null;
  apiKey: string;
  onSave: () => void;
  onCancel: () => void;
}

export default function ImovelForm({ imovel, apiKey, onSave, onCancel }: Props) {
  const [form, setForm] = useState<FormData>(() =>
    imovel
      ? {
          ...emptyForm(),
          ...imovel,
          images: imovel.images?.length ? imovel.images : [''],
          videos: imovel.videos ?? [],
        }
      : emptyForm()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [customAtributo, setCustomAtributo] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isEditing = Boolean(imovel);

  // ── Máscara BRL ──────────────────────────────────────────

  function fmtBRL(num: number | undefined): string {
    if (!num) return '';
    return num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  type PriceKey = 'preco' | 'precoLocacao' | 'condominio' | 'iptu';

  const [priceDisplays, setPriceDisplays] = useState<Record<PriceKey, string>>(() => ({
    preco:      fmtBRL(imovel?.preco),
    precoLocacao: fmtBRL(imovel?.precoLocacao),
    condominio: fmtBRL(imovel?.condominio),
    iptu:       fmtBRL(imovel?.iptu),
  }));

  function handlePriceChange(key: PriceKey, raw: string) {
    // Remove tudo que não é dígito
    const onlyDigits = raw.replace(/\D/g, '');
    if (onlyDigits === '') {
      setPriceDisplays((prev) => ({ ...prev, [key]: '' }));
      update({ [key]: key === 'preco' ? 0 : undefined } as Partial<FormData>);
      return;
    }
    // Converte centavos: últimos 2 dígitos são decimais
    const cents = parseInt(onlyDigits, 10);
    const num = cents / 100;
    const formatted = num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    setPriceDisplays((prev) => ({ ...prev, [key]: formatted }));
    update({ [key]: num > 0 ? num : (key === 'preco' ? 0 : undefined) } as Partial<FormData>);
  }

  function handlePriceBlur(key: PriceKey) {
    const num = form[key] as number | undefined;
    setPriceDisplays((prev) => ({ ...prev, [key]: fmtBRL(num) }));
  }

  function handlePriceFocus(key: PriceKey) {
    const num = form[key] as number | undefined;
    setPriceDisplays((prev) => ({ ...prev, [key]: num ? String(num) : '' }));
  }

  // ── Helpers de atualização ────────────────────────────

  function update(patch: Partial<FormData>) {
    setForm((prev) => ({ ...prev, ...patch }));
    const keys = Object.keys(patch);
    setErrors((prev) => {
      const next = { ...prev };
      keys.forEach((k) => delete next[k]);
      return next;
    });
  }

  function setImage(idx: number, url: string) {
    const imgs = [...form.images];
    imgs[idx] = url;
    update({ images: imgs });
  }

  function addImage() { update({ images: [...form.images, ''] }); }

  async function deleteUploadedMedia(url: string) {
    const trimmed = url.trim();
    if (!trimmed || !trimmed.startsWith('/')) return;

    try {
      const res = await fetch('/api/upload', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ url: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? 'Erro ao remover arquivo');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao remover arquivo');
    }
  }

  async function removeImage(idx: number) {
    const removedUrl = form.images[idx] ?? '';
    const nextImages = form.images.filter((_, i) => i !== idx);
    update({ images: nextImages.length ? nextImages : [''] });
    await deleteUploadedMedia(removedUrl);
  }

  function setVideo(idx: number, url: string) {
    const vids = [...(form.videos ?? [])];
    vids[idx] = url;
    update({ videos: vids });
  }

  function addVideo() {
    update({ videos: [...(form.videos ?? []), ''] });
  }

  function removeVideo(idx: number) {
    update({ videos: (form.videos ?? []).filter((_, i) => i !== idx) });
  }

  const [uploadingImageIdx, setUploadingImageIdx] = useState<number | null>(null);
  const [uploadingVideoIdx, setUploadingVideoIdx] = useState<number | null>(null);

  async function handleFileUpload(idx: number, file: File) {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('O arquivo selecionado não é uma imagem válida.');
      return;
    }
    const MAX_IMAGE_MB = 10;
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setErrorMsg(`A imagem é muito grande (${sizeMB} MB). O limite máximo permitido é de ${MAX_IMAGE_MB} MB.`);
      return;
    }

    setUploadingImageIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('codigo', form.codigo);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.url) {
        setImage(idx, data.url);
      } else if (res.status === 413) {
        setErrorMsg('Arquivo muito grande para o servidor.');
      } else {
        setErrorMsg(data?.error ?? 'Erro ao enviar imagem');
      }
    } catch (err) {
      console.error('Erro ao enviar imagem:', err);
      setErrorMsg('Falha de conexão ao enviar imagem');
    } finally {
      setUploadingImageIdx(null);
    }
  }

  async function handleVideoUpload(idx: number, file: File) {
    if (!file.type.startsWith('video/')) {
      setErrorMsg('O arquivo selecionado não é um vídeo válido.');
      return;
    }
    const MAX_VIDEO_MB = 100;
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setErrorMsg(`O vídeo é muito grande (${sizeMB} MB). O limite máximo permitido é de ${MAX_VIDEO_MB} MB.`);
      return;
    }

    setUploadingVideoIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('codigo', form.codigo);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.url) {
        setVideo(idx, data.url);
      } else if (res.status === 413) {
        setErrorMsg('Arquivo muito grande para o servidor.');
      } else {
        setErrorMsg(data?.error ?? 'Erro ao enviar vídeo');
      }
    } catch (err) {
      console.error('Erro ao enviar vídeo:', err);
      setErrorMsg('Falha de conexão ao enviar vídeo');
    } finally {
      setUploadingVideoIdx(null);
    }
  }

  function toggleAtributo(attr: ImovelAtributo) {
    const key = `${attr.icon}|${attr.label}`;
    const exists = form.atributos.some((a) => `${a.icon}|${a.label}` === key);
    update({
      atributos: exists
        ? form.atributos.filter((a) => `${a.icon}|${a.label}` !== key)
        : [...form.atributos, attr],
    });
  }

  function addCustomAtributo() {
    if (!customAtributo.trim()) return;
    update({ atributos: [...form.atributos, { icon: 'tag', label: customAtributo.trim() }] });
    setCustomAtributo('');
  }

  function removeAtributo(idx: number) {
    update({ atributos: form.atributos.filter((_, i) => i !== idx) });
  }

  function handleTipoChange(tipo: ImovelTipo) {
    const prefix = TIPO_PREFIXO[tipo];
    const novoCodigo = !imovel ? `${prefix}-${String(Date.now()).slice(-4)}` : form.codigo;
    update({ tipo, codigo: novoCodigo });
  }

  // ── Validação ─────────────────────────────────────────

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.titulo.trim()) errs.titulo = 'Obrigatório';
    if (!form.codigo.trim()) errs.codigo = 'Obrigatório';
    if (!form.bairro) errs.bairro = 'Selecione o bairro';
    if (!form.descricao.trim()) errs.descricao = 'Obrigatório';
    if (!form.preco || form.preco <= 0) errs.preco = 'Informe o preço';
    if (form.transacao === 'venda_locacao' && (!form.precoLocacao || form.precoLocacao <= 0)) {
      errs.precoLocacao = 'Informe o valor de locação';
    }
    if (!form.areaTotal || form.areaTotal <= 0) errs.areaTotal = 'Informe a área';
    if (form.images.filter((u) => u.trim() !== '').length === 0)
      errs.images = 'Adicione ao menos uma foto';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Salvar ────────────────────────────────────────────

  async function handleSave() {
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    const clean: Imovel = {
      ...form,
      images: form.images.filter((u) => u.trim() !== ''),
      videos: (form.videos ?? []).filter((u) => u.trim() !== ''),
      precoLocacao: form.transacao === 'venda_locacao' ? (form.precoLocacao || undefined) : undefined,
      condominio: form.condominio || undefined,
      iptu: form.iptu || undefined,
      areaConstruida: form.areaConstruida || undefined,
    };
    try {
      await upsertImovelApi(clean, apiKey);
      onSave();
    } catch (err) {
      setSaving(false);
      setErrorMsg(err instanceof Error ? err.message : 'Erro desconhecido ao salvar');
    }
  }

  // ── Render ────────────────────────────────────────────

  return (
    <div
      className="min-h-screen"
      style={{ background: '#0e0e0e', color: 'var(--color-text)', fontFamily: 'var(--font-body)' }}
    >
      {/* Toast de erro */}
      {errorMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            background: '#c62828',
            color: '#fff',
            padding: '1rem 1.5rem',
            borderRadius: '0.5rem',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            maxWidth: '90vw',
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
          }}
        >
          <span>⚠️ {errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              borderRadius: '0.25rem',
              padding: '0.25rem 0.6rem',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '1rem',
            }}
          >
            ✕
          </button>
        </div>
      )}
      {/* Header fixo */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-6 py-4"
        style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 transition-colors hover:text-white"
            style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}
          >
            <ArrowLeft size={15} /> Voltar
          </button>
          <span style={{ color: 'var(--color-border)' }}>|</span>
          <h1
            className="font-bold uppercase tracking-widest text-white"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)' }}
          >
            {isEditing ? `Editar | ${form.codigo}` : 'Novo Imóvel'}
          </h1>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 font-bold uppercase tracking-widest text-white transition-colors disabled:opacity-50"
          style={{ background: 'var(--color-primary)', fontSize: 'var(--text-xs)' }}
        >
          {saving ? 'Salvando…' : isEditing ? 'Salvar Alterações' : 'Publicar Imóvel'}
        </button>
      </header>

      {/* Erros gerais */}
      {Object.keys(errors).length > 0 && (
        <div className="max-w-4xl mx-auto px-6 pt-6">
          <div className="px-4 py-3 text-red-400 border border-red-500/30 bg-red-500/10" style={{ fontSize: 'var(--text-sm)' }}>
            Corrija os campos destacados antes de salvar.
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-6 pb-16">

        {/* ── Identificação ── */}
        <SectionTitle>Identificação</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Título *" error={errors.titulo}>
            <input
              className={cls(errors.titulo)}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.titulo}
              onChange={(e) => update({ titulo: e.target.value })}
              placeholder="Ex: Casa com Piscina em Condomínio Fechado"
            />
          </Field>
          <Field label="Código *" error={errors.codigo}>
            <input
              className={cls(errors.codigo)}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.codigo}
              onChange={(e) => update({ codigo: e.target.value })}
              placeholder="Ex: CS-0042"
            />
          </Field>
          <Field label="Tipo de Imóvel *">
            <select
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.tipo}
              onChange={(e) => handleTipoChange(e.target.value as ImovelTipo)}
            >
              {TIPOS.map((t) => (
                <option key={t.value} value={t.value} className="bg-[#1f1f1f]">{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Tipo de Negócio *">
            <select
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.transacao}
              onChange={(e) => update({ transacao: e.target.value as TransacaoTipo })}
            >
              {TRANSACOES.map((t) => (
                <option key={t.value} value={t.value} className="bg-[#1f1f1f]">{t.label}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* ── Localização ── */}
        <SectionTitle>Localização</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Bairro *" error={errors.bairro}>
            <select
              className={cls(errors.bairro)}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.bairro}
              onChange={(e) => update({ bairro: e.target.value })}
            >
              <option value="" className="bg-[#1f1f1f]">Selecione</option>
              {BAIRROS.map((b) => (
                <option key={b} value={b} className="bg-[#1f1f1f]">{b}</option>
              ))}
            </select>
          </Field>
          <Field label="Cidade">
            <input
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.cidade}
              onChange={(e) => update({ cidade: e.target.value })}
            />
          </Field>
          <Field label="UF">
            <input
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.estado}
              onChange={(e) => update({ estado: e.target.value.toUpperCase() })}
              maxLength={2}
            />
          </Field>
        </div>

        {/* ── Descrição ── */}
        <SectionTitle>Descrição</SectionTitle>
        <Field label="Descrição do imóvel *" error={errors.descricao}>
          <textarea
            className={`${cls(errors.descricao)} min-h-[120px] resize-y`}
            style={{ fontSize: 'var(--text-sm)' }}
            value={form.descricao}
            onChange={(e) => update({ descricao: e.target.value })}
            placeholder="Descreva os pontos relevantes: localização, acabamento, diferenciais…"
          />
        </Field>

        {/* ── Detalhes ── */}
        <SectionTitle>Detalhes do Imóvel</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Dormitórios', key: 'dormitorios' as const },
            { label: 'Suítes', key: 'suites' as const },
            { label: 'Banheiros', key: 'banheiros' as const },
            { label: 'Vagas Garagem', key: 'vagas' as const },
          ].map(({ label, key }) => (
            <Field key={key} label={label}>
              <input
                type="number" min={0}
                className={cls()}
                style={{ fontSize: 'var(--text-sm)' }}
                value={form[key] || ''}
                placeholder="0"
                onChange={(e) => update({ [key]: e.target.value === '' ? 0 : Number(e.target.value) } as Partial<FormData>)}
              />
            </Field>
          ))}
          <Field label="Área Total (m²) *" error={errors.areaTotal}>
            <input
              type="number" min={0}
              className={cls(errors.areaTotal)}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.areaTotal || ''}
              onChange={(e) => update({ areaTotal: Number(e.target.value) })}
            />
          </Field>
          <Field label="Área Construída (m²)">
            <input
              type="number" min={0}
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.areaConstruida ?? ''}
              onChange={(e) => update({ areaConstruida: e.target.value === '' ? undefined : Number(e.target.value) })}
              placeholder="Opcional"
            />
          </Field>
        </div>

        {/* ── Preços ── */}
        <SectionTitle>Preços</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label={`${form.transacao === 'venda' ? 'Valor de Venda' : form.transacao === 'temporada' ? 'Diária / Semana (R$)' : form.transacao === 'venda_locacao' ? 'Valor de Venda' : 'Aluguel Mensal'} (R$) *`} error={errors.preco}>
            <input
              type="text"
              inputMode="decimal"
              className={cls(errors.preco)}
              style={{ fontSize: 'var(--text-sm)' }}
              value={priceDisplays.preco}
              placeholder="R$ 0,00"
              onChange={(e) => handlePriceChange('preco', e.target.value)}
              onFocus={() => handlePriceFocus('preco')}
              onBlur={() => handlePriceBlur('preco')}
            />
            {form.preco > 0 && (
              <p style={{ fontSize: '0.72rem', fontStyle: 'italic', color: 'var(--color-text-muted)', marginTop: '0.35rem', lineHeight: 1.4 }}>
                {valorPorExtenso(form.preco)}
              </p>
            )}
          </Field>
          {form.transacao === 'venda_locacao' && (
            <Field label="Valor de Locação (R$) *" error={errors.precoLocacao}>
              <input
                type="text"
                inputMode="decimal"
                className={cls(errors.precoLocacao)}
                style={{ fontSize: 'var(--text-sm)' }}
                value={priceDisplays.precoLocacao}
                placeholder="R$ 0,00"
                onChange={(e) => handlePriceChange('precoLocacao', e.target.value)}
                onFocus={() => handlePriceFocus('precoLocacao')}
                onBlur={() => handlePriceBlur('precoLocacao')}
              />
              {(form.precoLocacao ?? 0) > 0 && (
                <p style={{ fontSize: '0.72rem', fontStyle: 'italic', color: 'var(--color-text-muted)', marginTop: '0.35rem', lineHeight: 1.4 }}>
                  {valorPorExtenso(form.precoLocacao ?? 0)}
                </p>
              )}
            </Field>
          )}
          <Field label="Condomínio / mês (R$)">
            <input
              type="text"
              inputMode="decimal"
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={priceDisplays.condominio}
              placeholder="Opcional"
              onChange={(e) => handlePriceChange('condominio', e.target.value)}
              onFocus={() => handlePriceFocus('condominio')}
              onBlur={() => handlePriceBlur('condominio')}
            />
          </Field>
          <Field label="IPTU / ano (R$)">
            <input
              type="text"
              inputMode="decimal"
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={priceDisplays.iptu}
              placeholder="Opcional"
              onChange={(e) => handlePriceChange('iptu', e.target.value)}
              onFocus={() => handlePriceFocus('iptu')}
              onBlur={() => handlePriceBlur('iptu')}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 mt-3 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={form.precoNegociavel ?? false}
            onChange={(e) => update({ precoNegociavel: e.target.checked })}
            className="accent-[var(--color-primary)] w-4 h-4"
          />
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>Preço negociável</span>
        </label>

        {/* ── Fotos ── */}
        <SectionTitle>Fotos</SectionTitle>
        {errors.images && (
          <p className="mb-3 text-red-400" style={{ fontSize: 'var(--text-xs)' }}>{errors.images}</p>
        )}
        <div className="space-y-2">
          {form.images.map((url, i) => (
            <div key={i} className="flex items-center gap-2">
              {/* Preview */}
              <div
                className="w-14 h-10 shrink-0 flex items-center justify-center rounded overflow-hidden"
                style={{ background: 'var(--color-surface-offset)' }}
              >
                {url.trim() ? (
                  <img src={url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={13} style={{ color: 'var(--color-text-faint)' }} />
                )}
              </div>
              {/* Input URL */}
              <input
                className={`${cls(i === 0 && errors.images ? 'error' : '')} flex-1`}
                style={{ fontSize: 'var(--text-sm)' }}
                value={url}
                onChange={(e) => setImage(i, e.target.value)}
                placeholder={`URL da foto ${i + 1} (https://...)`}
              />
              {/* Botão upload arquivo */}
              <label
                className="shrink-0 flex items-center justify-center w-9 h-9 cursor-pointer transition-colors hover:opacity-80"
                style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
                title="Enviar do dispositivo"
              >
                {uploadingImageIdx === i ? (
                  <span style={{ fontSize: 10 }}>…</span>
                ) : (
                  <Plus size={14} />
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(i, file);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => { void removeImage(i); }}
                className="p-2 transition-colors hover:text-red-400"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addImage}
          className="mt-3 flex items-center gap-1.5 font-semibold transition-colors hover:opacity-80"
          style={{ color: 'var(--color-primary)', fontSize: 'var(--text-sm)' }}
        >
          <Plus size={13} /> Adicionar foto
        </button>

        {/* ── Vídeos ── */}
        <SectionTitle>Vídeos (Opcional)</SectionTitle>
        <div className="space-y-2">
          {(form.videos ?? []).map((url, i) => (
            <div key={`video-${i}`} className="flex items-center gap-2">
              <div
                className="w-14 h-10 shrink-0 flex items-center justify-center rounded overflow-hidden"
                style={{ background: 'var(--color-surface-offset)' }}
              >
                <Video size={13} style={{ color: 'var(--color-text-faint)' }} />
              </div>
              <input
                className={`${cls()} flex-1`}
                style={{ fontSize: 'var(--text-sm)' }}
                value={url}
                onChange={(e) => setVideo(i, e.target.value)}
                placeholder={`URL do vídeo ${i + 1} (YouTube, Vimeo ou .mp4)`}
              />
              <label
                className="shrink-0 flex items-center justify-center w-9 h-9 cursor-pointer transition-colors hover:opacity-80"
                style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
                title="Enviar vídeo do dispositivo"
              >
                {uploadingVideoIdx === i ? (
                  <span style={{ fontSize: 10 }}>…</span>
                ) : (
                  <Plus size={14} />
                )}
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleVideoUpload(i, file);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => removeVideo(i)}
                className="p-2 transition-colors hover:text-red-400"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addVideo}
          className="mt-3 flex items-center gap-1.5 font-semibold transition-colors hover:opacity-80"
          style={{ color: 'var(--color-primary)', fontSize: 'var(--text-sm)' }}
        >
          <Plus size={13} /> Adicionar vídeo
        </button>

        {/* ── Comodidades ── */}
        <SectionTitle>Comodidades e Características</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-4">
          {ATRIBUTOS_PADRAO.map((attr) => {
            const key = `${attr.icon}|${attr.label}`;
            const checked = form.atributos.some((a) => `${a.icon}|${a.label}` === key);
            return (
              <label
                key={key}
                className="flex items-center gap-2 p-2.5 cursor-pointer transition-colors"
                style={{
                  border: `1px solid ${checked ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  background: checked ? 'rgba(242,98,10,0.1)' : 'var(--color-surface)',
                  color: checked ? 'white' : 'var(--color-text-muted)',
                  fontSize: 'var(--text-xs)',
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAtributo(attr)}
                  className="sr-only"
                />
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: checked ? 'var(--color-primary)' : 'var(--color-text-faint)' }}
                />
                {attr.label}
              </label>
            );
          })}
        </div>

        {/* Custom atributo */}
        <div className="flex items-center gap-2">
          <input
            className={`${cls()} flex-1`}
            style={{ fontSize: 'var(--text-sm)' }}
            value={customAtributo}
            onChange={(e) => setCustomAtributo(e.target.value)}
            placeholder="Comodidade personalizada (ex: Sauna, Elevador, Varanda Gourmet…)"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomAtributo(); } }}
          />
          <button
            type="button"
            onClick={addCustomAtributo}
            disabled={!customAtributo.trim()}
            className="px-4 py-2.5 transition-colors disabled:opacity-40 hover:border-[var(--color-primary)]"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Lista de atributos selecionados */}
        {form.atributos.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {form.atributos.map((a, i) => (
              <span
                key={i}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  background: 'var(--color-surface-offset)',
                  border: '1px solid var(--color-border)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text)',
                }}
              >
                {a.label}
                <button
                  type="button"
                  onClick={() => removeAtributo(i)}
                  className="transition-colors hover:text-red-400 ml-0.5"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  <Trash2 size={11} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* ── Configurações ── */}
        <SectionTitle>Configurações de Exibição</SectionTitle>
        <div className="flex items-center gap-8 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.destaque ?? false}
              onChange={(e) => update({ destaque: e.target.checked })}
              className="accent-[var(--color-primary)] w-4 h-4"
            />
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>
              ⭐ Marcar como Destaque
            </span>
          </label>

          {/* Status do imóvel */}
          <div>
            <label
              className="block mb-1.5 font-bold uppercase tracking-widest"
              style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}
            >
              Status do Imóvel
            </label>
            <select
              className={cls()}
              style={{ fontSize: 'var(--text-sm)' }}
              value={form.vendido ? 'vendido' : form.disponivel ? 'disponivel' : 'inativo'}
              onChange={(e) => {
                const v = e.target.value;
                update({
                  disponivel: v === 'disponivel',
                  vendido:    v === 'vendido',
                });
              }}
            >
              <option value="disponivel">✅ Disponível | visível no site</option>
              <option value="vendido">🏷️ Vendido / Locado</option>
              <option value="inativo">🚫 Inativo | oculto no site</option>
            </select>
          </div>
        </div>

        {/* ── Botões finais ── */}
        <div className="flex justify-end gap-3 mt-10">
          <button
            onClick={onCancel}
            className="px-6 py-3 font-bold uppercase tracking-widest transition-colors hover:text-white"
            style={{
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-muted)',
              fontSize: 'var(--text-xs)',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 font-bold uppercase tracking-widest text-white transition-colors disabled:opacity-50"
            style={{ background: 'var(--color-primary)', fontSize: 'var(--text-xs)' }}
          >
            {saving ? 'Salvando…' : isEditing ? 'Salvar Alterações' : 'Publicar Imóvel'}
          </button>
        </div>
      </div>
    </div>
  );
}
