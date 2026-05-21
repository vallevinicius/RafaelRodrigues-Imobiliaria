'use client';

import { useState } from 'react';
import { BedDouble, Bath, Car, Maximize, ArrowRight, MapPin, Tag, Video, ChevronLeft, ChevronRight, type LucideIcon, Wifi, Shield, Dumbbell, Trees, Waves, Flame, Zap, Droplets } from 'lucide-react';
import type { Imovel } from '@/types';
import { formatBRL, valorPorExtenso } from '@/lib/booking';

const ICON_MAP: Record<string, LucideIcon> = {
  wifi: Wifi,
  shield: Shield,
  dumbbell: Dumbbell,
  trees: Trees,
  waves: Waves,
  flame: Flame,
  zap: Zap,
  droplets: Droplets,
  car: Car,
  tag: Tag,
};

function AtributoIcon({ name, label }: { name: string; label: string }) {
  const Icon = ICON_MAP[name];
  if (!Icon) return <span style={{ fontSize: 'var(--text-xs)' }}>{label}</span>;
  return (
    <span
      className="flex items-center gap-1 text-[var(--color-text-muted)]"
      style={{ fontSize: 'var(--text-xs)' }}
      title={label}
    >
      <Icon size={13} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

const TIPO_LABEL: Record<string, string> = {
  apartamento: 'Apartamento',
  casa: 'Casa',
  cobertura: 'Cobertura',
  terreno: 'Terreno',
  comercial: 'Comercial',
};

interface ImovelCardProps {
  imovel: Imovel;
  onContato: (imovel: Imovel) => void;
}

export default function ImovelCard({ imovel, onContato }: ImovelCardProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const isVenda = imovel.transacao === 'venda';
  const isVendaLocacao = imovel.transacao === 'venda_locacao';
  const isLocacao = imovel.transacao === 'locacao' || isVendaLocacao;
  const tipoNegocioLabel = isVendaLocacao ? 'Venda e Locação' : isVenda ? 'Venda' : imovel.transacao === 'temporada' ? 'Temporada' : 'Locação';
  const firstVideo = imovel.videos?.find((url) => url.trim() !== '');

  function prevImage() {
    setImgIdx((i) => (i - 1 + imovel.images.length) % imovel.images.length);
  }

  function nextImage() {
    setImgIdx((i) => (i + 1) % imovel.images.length);
  }

  return (
    <article
      className="card group flex flex-col h-full cursor-pointer"
      aria-label={`Ver detalhes: ${imovel.titulo}`}
      onClick={() => onContato(imovel)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onContato(imovel); }}
    >
      {/* Imagem */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
        <img
          src={imovel.images[imgIdx] ?? imovel.images[0]}
          alt={`${imovel.titulo}`}
          width={800}
          height={500}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/imovel-${imovel.id}/800/500`;
          }}
        />
        {/* Dots de navegação (clique sem propagar para o card) */}
        {imovel.images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1" onClick={(e) => e.stopPropagation()}>
            {imovel.images.map((_, i) => (
              <button
                type="button"
                key={i}
                onClick={(e) => { e.stopPropagation(); setImgIdx(i); }}
                aria-label={`Ver foto ${i + 1}`}
                className="w-1.5 h-1.5 rounded-full transition-all"
                style={{
                  background: i === imgIdx ? 'white' : 'oklch(1 0 0 / 0.5)',
                  transform: i === imgIdx ? 'scale(1.3)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        )}
        {/* Setas de navegação no card */}
        {imovel.images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-white"
              style={{ background: 'rgba(0, 0, 0, 0.55)', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              aria-label="Próxima foto"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-white"
              style={{ background: 'rgba(0, 0, 0, 0.55)', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </>
        )}
        {/* Badge de transação */}
        <div
          className={`absolute top-3 left-3 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide rounded-sm text-white ${
            isVenda ? 'bg-[var(--color-primary)]' : isVendaLocacao ? 'bg-sky-600' : 'bg-emerald-600'
          }`}
        >
          {tipoNegocioLabel}
        </div>
        {/* Badge de destaque */}
        {imovel.destaque && (
          <div className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide rounded-sm bg-amber-500 text-white">
            Destaque
          </div>
        )}
        {firstVideo && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide rounded-sm bg-black/70 text-white flex items-center gap-1.5">
            <Video size={12} aria-hidden="true" />
            Vídeo
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-col flex-1 p-5">
        {/* Tipo + Código */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-[var(--color-primary)] font-semibold" style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {TIPO_LABEL[imovel.tipo] ?? imovel.tipo}
          </span>
          <span className="text-[var(--color-text-faint)]" style={{ fontSize: 'var(--text-xs)' }}>
            Cód. {imovel.codigo}
          </span>
        </div>

        {/* Título */}
        <h3
          className="mb-2 text-[var(--color-text)]"
          style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, lineHeight: 1.3 }}
        >
          {imovel.titulo}
        </h3>

        {/* Localização */}
        <p className="flex items-center gap-1 text-[var(--color-text-muted)] mb-3" style={{ fontSize: 'var(--text-xs)' }}>
          <MapPin size={12} aria-hidden="true" />
          {imovel.bairro}, {imovel.cidade} – {imovel.estado}
        </p>

        {/* Dados principais */}
        <div className="flex flex-wrap gap-3 mb-3">
          {imovel.dormitorios > 0 && (
            <span className="flex items-center gap-1 text-[var(--color-text-muted)]" style={{ fontSize: 'var(--text-xs)' }}>
              <BedDouble size={13} aria-hidden="true" />
              {imovel.dormitorios} dorm.{imovel.suites > 0 ? ` (${imovel.suites} suíte${imovel.suites > 1 ? 's' : ''})` : ''}
            </span>
          )}
          {imovel.banheiros > 0 && (
            <span className="flex items-center gap-1 text-[var(--color-text-muted)]" style={{ fontSize: 'var(--text-xs)' }}>
              <Bath size={13} aria-hidden="true" />
              {imovel.banheiros} banh.
            </span>
          )}
          {imovel.vagas > 0 && (
            <span className="flex items-center gap-1 text-[var(--color-text-muted)]" style={{ fontSize: 'var(--text-xs)' }}>
              <Car size={13} aria-hidden="true" />
              {imovel.vagas} vaga{imovel.vagas > 1 ? 's' : ''}
            </span>
          )}
          <span className="flex items-center gap-1 text-[var(--color-text-muted)]" style={{ fontSize: 'var(--text-xs)' }}>
            <Maximize size={13} aria-hidden="true" />
            {imovel.areaTotal} m²
          </span>
        </div>

        {/* Descrição */}
        <p
          className="text-[var(--color-text-muted)] mb-4 flex-1"
          style={{ fontSize: 'var(--text-sm)', lineHeight: 1.6 }}
        >
          {imovel.descricao}
        </p>

        {/* Atributos */}
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-5">
          {imovel.atributos.map((a) => (
            <AtributoIcon key={a.label} name={a.icon} label={a.label} />
          ))}
        </div>

        {/* Preço + CTA */}
        <div className="pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[var(--color-text-faint)]" style={{ fontSize: 'var(--text-xs)' }}>
                {isVendaLocacao ? 'Valor de venda' : isVenda ? 'Valor de venda' : imovel.transacao === 'temporada' ? 'Diária / Semana' : 'Aluguel mensal'}
              </div>
              <div
                className="text-[var(--color-primary)]"
                style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, lineHeight: 1 }}
              >
                {formatBRL(imovel.preco)}
              </div>
              {isVendaLocacao && (imovel.precoLocacao ?? 0) > 0 && (
                <div className="mt-2">
                  <div className="text-[var(--color-text-faint)]" style={{ fontSize: 'var(--text-xs)' }}>
                    Valor de locação
                  </div>
                  <div className="text-sky-400" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: 700, lineHeight: 1.2 }}>
                    {formatBRL(imovel.precoLocacao ?? 0)}
                  </div>
                </div>
              )}
              <div
                className="text-[var(--color-text-faint)]"
                style={{ fontSize: '0.7rem', fontStyle: 'italic', lineHeight: 1.4, marginTop: '0.2rem' }}
              >
                {valorPorExtenso(imovel.preco)}
              </div>
              {isLocacao && imovel.condominio && (
                <div className="text-[var(--color-text-faint)] mt-0.5" style={{ fontSize: 'var(--text-xs)' }}>
                  + {formatBRL(imovel.condominio)} cond.
                </div>
              )}
              {imovel.precoNegociavel && (
                <div className="text-amber-600 mt-0.5 font-semibold" style={{ fontSize: 'var(--text-xs)' }}>
                  Preço negociável
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={(e) => { e.stopPropagation(); onContato(imovel); }}
                className="btn btn-primary flex items-center justify-center gap-1.5 shrink-0 w-full sm:w-auto"
                style={{ padding: '0.6rem 1.1rem', fontSize: 'var(--text-sm)' }}
                aria-label={`Ver detalhes de ${imovel.titulo}`}
              >
                {firstVideo ? 'Ver Fotos e Vídeo' : 'Ver Detalhes'}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

