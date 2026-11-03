// Mapeamento linha do MySQL (snake_case) → Imovel (camelCase).
// Compartilhado entre a API (/api/imoveis) e a página /imovel/[codigo].

import type { RowDataPacket } from 'mysql2';
import type { Imovel } from '@/types';

export interface ImovelRow extends RowDataPacket {
  id: number;
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: string;
  transacao: string;
  preco: string;
  preco_locacao: string | null;
  preco_negociavel: number;
  condominio: string | null;
  iptu: string | null;
  dormitorios: number;
  suites: number;
  banheiros: number;
  vagas: number;
  area_total: string;
  area_construida: string | null;
  bairro: string;
  cidade: string;
  estado: string;
  images: string;
  videos: string | null;
  atributos: string;
  destaque: number;
  disponivel: number;
  vendido: number;
}

export function safeParseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }

  if (typeof value !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function safeParseAtributos(value: unknown): Imovel['atributos'] {
  if (Array.isArray(value)) {
    return value as Imovel['atributos'];
  }

  if (typeof value !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Imovel['atributos']) : [];
  } catch {
    return [];
  }
}

export function rowToImovel(row: ImovelRow): Imovel {
  return {
    id: Number(row.id),
    codigo: row.codigo,
    titulo: row.titulo,
    descricao: row.descricao,
    tipo: row.tipo as Imovel['tipo'],
    transacao: row.transacao as Imovel['transacao'],
    preco: Number(row.preco),
    precoLocacao: row.preco_locacao != null ? Number(row.preco_locacao) : undefined,
    precoNegociavel: Boolean(row.preco_negociavel),
    condominio: row.condominio != null ? Number(row.condominio) : undefined,
    iptu: row.iptu != null ? Number(row.iptu) : undefined,
    dormitorios: row.dormitorios,
    suites: row.suites,
    banheiros: row.banheiros,
    vagas: row.vagas,
    areaTotal: Number(row.area_total),
    areaConstruida: row.area_construida != null ? Number(row.area_construida) : undefined,
    bairro: row.bairro,
    cidade: row.cidade,
    estado: row.estado,
    images: safeParseStringArray(row.images),
    videos: safeParseStringArray(row.videos),
    atributos: safeParseAtributos(row.atributos),
    destaque: Boolean(row.destaque),
    disponivel: Boolean(row.disponivel),
    vendido: Boolean(row.vendido),
  };
}
