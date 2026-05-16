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
  precoLocacao?: number;       // em BRL (usado em venda_locacao)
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
  videos?: string[];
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
  destaque?: boolean;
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

// --- REFERÊNCIAS DE CLIENTES ---
export interface Referencia {
  id?: number;
  clienteNome: string;
  texto: string;
  imovelTitulo?: string;
  fotoUrl?: string;     // foto ou logo do cliente/empresa
  nota: number; // 1-5
  aprovado: boolean;
  criadoEm?: string;
}

// --- CONTRATOS ATIVOS ---
export interface Contrato {
  id?: number;
  imovelTitulo: string;
  imovelId?: number;
  clienteNome: string;
  clienteContato?: string;
  logoUrl?: string;       // logo da empresa parceira
  tipo: 'locacao' | 'venda' | 'temporada';
  valor: number;
  dataInicio: string; // YYYY-MM-DD
  dataFim?: string;
  status: 'ativo' | 'encerrado' | 'pendente';
  observacoes?: string;
  criadoEm?: string;
}

