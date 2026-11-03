// Helpers puros sobre imóveis (links, rótulos, WhatsApp).

import type { Imovel } from '@/types';

export const SITE_URL = 'https://rafaelrodriguesimoveis.com';

// Número do corretor (somente dígitos, com DDI)
export const WHATSAPP_NUMBER = '5522988253718';

export const TIPO_LABEL: Record<string, string> = {
  apartamento: 'Apartamento',
  casa: 'Casa',
  cobertura: 'Cobertura',
  terreno: 'Terreno',
  comercial: 'Comercial',
  temporada: 'Temporada',
};

/** Caminho da página dedicada de um imóvel. */
export function imovelHref(codigo: string): string {
  return `/imovel/${encodeURIComponent(codigo)}`;
}

/** Decodifica o parâmetro da URL sem estourar com %-sequências inválidas. */
export function safeDecodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function tipoNegocioLabel(transacao: Imovel['transacao']): string {
  if (transacao === 'venda_locacao') return 'Venda e Locação';
  if (transacao === 'venda') return 'Venda';
  if (transacao === 'temporada') return 'Temporada';
  return 'Locação';
}

export function precoLabel(transacao: Imovel['transacao']): string {
  if (transacao === 'venda' || transacao === 'venda_locacao') return 'Valor de venda';
  if (transacao === 'temporada') return 'Diária / Semana';
  return 'Aluguel mensal';
}

export function buildWhatsAppUrl(imovel: Pick<Imovel, 'titulo' | 'codigo' | 'bairro' | 'cidade' | 'estado'>): string {
  const msg = `Olá! Tenho interesse no imóvel *${imovel.titulo}* (Cód. ${imovel.codigo}) | ${imovel.bairro}, ${imovel.cidade}/${imovel.estado}. Poderia me dar mais informações?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

/** Resumo curto para meta description (corta em palavra inteira). */
export function resumo(texto: string, max = 160): string {
  const limpo = texto.replace(/\s+/g, ' ').trim();
  if (limpo.length <= max) return limpo;
  const corte = limpo.slice(0, max - 1);
  const ultimoEspaco = corte.lastIndexOf(' ');
  return `${(ultimoEspaco > 80 ? corte.slice(0, ultimoEspaco) : corte).trimEnd()}…`;
}
