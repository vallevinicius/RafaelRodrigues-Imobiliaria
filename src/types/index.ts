// ============================================================
// TIPOS CENTRAIS — Imobiliária / Plataforma de Imóveis
// ============================================================

export type TransacaoTipo = 'venda' | 'locacao' | 'temporada' | 'venda_locacao';

export type ImovelTipo =
  | 'apartamento'
  | 'casa'
  | 'cobertura'
  | 'terreno'
  | 'comercial';

// --- IMÓVEL ---
export interface ImovelAtributo {
  icon: string;   // nome do ícone Lucide
  label: string;
}

export interface Imovel {
  id?: number;
  codigo: string;               // código do anúncio, ex: "AP-0042"
  titulo: string;
  descricao: string;
  tipo: ImovelTipo;
  transacao: TransacaoTipo;    // 'venda' ou 'locacao'
  preco: number;               // em BRL
  precoNegociavel?: boolean;
  condominio?: number;         // taxa mensal de condomínio
  iptu?: number;               // IPTU anual
  dormitorios: number;
  suites: number;
  banheiros: number;
  vagas: number;               // vagas de garagem
  areaTotal: number;           // m²
  areaConstruida?: number;     // m²
  bairro: string;
  cidade: string;
  estado: string;
  images: string[];
  atributos: ImovelAtributo[];
  destaque?: boolean;
  disponivel: boolean;
  vendido?: boolean;
}

// --- FILTROS DE BUSCA ---
export interface ImovelSearchParams {
  transacao?: TransacaoTipo | '';
  tipo?: ImovelTipo | '';
  localizacao?: string;
  dormitoriosMin?: number;
  precoMax?: number;
}

// --- DADOS DO INTERESSADO ---
export interface ContatoData {
  nome: string;
  email: string;
  telefone: string;
  mensagem?: string;
}

// --- FORMULÁRIO DE CONTATO / PROPOSTA ---
export interface ContatoFormData {
  imovelId: string;
  imovelTitulo: string;
  transacao: TransacaoTipo;
  interesse: 'visitar' | 'proposta' | 'informacoes';
  contato: ContatoData;
}

// --- RESPOSTA DA API ---
export interface ContatoResponse {
  success: boolean;
  protocolo?: string;
  message: string;
}


