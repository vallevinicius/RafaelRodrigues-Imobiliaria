// ============================================================
// MOCK DATA — Imóveis para Venda e Locação
// ============================================================
// Para integrar dados reais, substitua este array pelo retorno
// da sua API de listagem de imóveis.
// ============================================================

import type { Imovel, ImovelSearchParams } from '@/types';

export const MOCK_IMOVEIS: Imovel[] = [
  {
    id: 'imovel-001',
    codigo: 'AP-0001',
    titulo: 'Apartamento Moderno com Varanda Gourmet',
    descricao:
      'Amplo apartamento em andar alto com varanda gourmet, sala espaçosa e acabamento de alto padrão. Condomínio com piscina, academia e portaria 24h.',
    tipo: 'apartamento',
    transacao: 'venda',
    preco: 950000,
    condominio: 850,
    iptu: 3200,
    dormitorios: 3,
    suites: 1,
    banheiros: 2,
    vagas: 2,
    areaTotal: 110,
    areaConstruida: 98,
    bairro: 'Agronômica',
    cidade: 'Florianópolis',
    estado: 'SC',
    destaque: true,
    disponivel: true,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80',
    ],
    atributos: [
      { icon: 'wifi', label: 'Wi-Fi' },
      { icon: 'car', label: '2 Vagas' },
      { icon: 'shield', label: 'Portaria 24h' },
      { icon: 'waves', label: 'Piscina' },
      { icon: 'dumbbell', label: 'Academia' },
      { icon: 'trees', label: 'Área Verde' },
    ],
  },
  {
    id: 'imovel-002',
    codigo: 'CS-0002',
    titulo: 'Casa com Piscina em Condomínio Fechado',
    descricao:
      'Linda residência com piscina privativa, quintal amplo e localização privilegiada em condomínio fechado com máxima segurança e infraestrutura completa.',
    tipo: 'casa',
    transacao: 'venda',
    preco: 1450000,
    condominio: 1200,
    iptu: 5600,
    dormitorios: 4,
    suites: 2,
    banheiros: 4,
    vagas: 3,
    areaTotal: 320,
    areaConstruida: 240,
    bairro: 'Jurerê Internacional',
    cidade: 'Florianópolis',
    estado: 'SC',
    destaque: true,
    disponivel: true,
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
    ],
    atributos: [
      { icon: 'shield', label: 'Cond. Fechado' },
      { icon: 'car', label: '3 Vagas' },
      { icon: 'waves', label: 'Piscina Privativa' },
      { icon: 'trees', label: 'Quintal' },
      { icon: 'flame', label: 'Churrasqueira' },
    ],
  },
  {
    id: 'imovel-003',
    codigo: 'CO-0003',
    titulo: 'Cobertura Duplex Vista Mar',
    descricao:
      'Exclusiva cobertura duplex com terraço privativo, vista panorâmica para o oceano e acabamento de ultra luxo. Uma raridade no mercado.',
    tipo: 'cobertura',
    transacao: 'venda',
    preco: 2800000,
    precoNegociavel: true,
    condominio: 2400,
    iptu: 9500,
    dormitorios: 4,
    suites: 4,
    banheiros: 5,
    vagas: 4,
    areaTotal: 420,
    areaConstruida: 380,
    bairro: 'Beira-Mar Norte',
    cidade: 'Florianópolis',
    estado: 'SC',
    destaque: true,
    disponivel: true,
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
    ],
    atributos: [
      { icon: 'waves', label: 'Vista Mar' },
      { icon: 'car', label: '4 Vagas' },
      { icon: 'shield', label: 'Portaria 24h' },
      { icon: 'dumbbell', label: 'Academia' },
      { icon: 'sunset', label: 'Terraço Privativo' },
    ],
  },
  {
    id: 'imovel-004',
    codigo: 'AP-0004',
    titulo: 'Apartamento Studio Compacto — Centro',
    descricao:
      'Studio moderno e funcional, ideal para profissionais ou investidores. Ao lado do metrô e próximo aos principais centros comerciais da cidade.',
    tipo: 'apartamento',
    transacao: 'locacao',
    preco: 2800,
    condominio: 450,
    iptu: 80,
    dormitorios: 1,
    suites: 0,
    banheiros: 1,
    vagas: 1,
    areaTotal: 38,
    areaConstruida: 38,
    bairro: 'Centro',
    cidade: 'Florianópolis',
    estado: 'SC',
    disponivel: true,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80',
    ],
    atributos: [
      { icon: 'wifi', label: 'Wi-Fi' },
      { icon: 'car', label: '1 Vaga' },
      { icon: 'shield', label: 'Portaria 24h' },
    ],
  },
  {
    id: 'imovel-005',
    codigo: 'CS-0005',
    titulo: 'Casa de Campo — Área de Lazer Completa',
    descricao:
      'Ampla casa de campo com área de lazer completa, piscina, churrasqueira e muito verde. Perfeita para famílias que buscam qualidade de vida.',
    tipo: 'casa',
    transacao: 'locacao',
    preco: 8500,
    dormitorios: 4,
    suites: 2,
    banheiros: 3,
    vagas: 4,
    areaTotal: 600,
    areaConstruida: 280,
    bairro: 'Ratones',
    cidade: 'Florianópolis',
    estado: 'SC',
    disponivel: true,
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
    ],
    atributos: [
      { icon: 'waves', label: 'Piscina' },
      { icon: 'trees', label: 'Área Verde' },
      { icon: 'car', label: '4 Vagas' },
      { icon: 'flame', label: 'Churrasqueira' },
    ],
  },
  {
    id: 'imovel-006',
    codigo: 'TR-0006',
    titulo: 'Terreno Plano em Condomínio de Alto Padrão',
    descricao:
      'Excelente terreno plano em condomínio horizontal fechado com infraestrutura completa: asfalto, água, esgoto e energia elétrica. Pronto para construir.',
    tipo: 'terreno',
    transacao: 'venda',
    preco: 380000,
    precoNegociavel: true,
    condominio: 600,
    iptu: 1200,
    dormitorios: 0,
    suites: 0,
    banheiros: 0,
    vagas: 0,
    areaTotal: 450,
    bairro: 'Angeloni',
    cidade: 'Florianópolis',
    estado: 'SC',
    disponivel: true,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    atributos: [
      { icon: 'shield', label: 'Cond. Fechado' },
      { icon: 'zap', label: 'Energia Elétrica' },
      { icon: 'droplets', label: 'Água e Esgoto' },
    ],
  },
];

export async function fetchImoveis(
  params?: ImovelSearchParams
): Promise<Imovel[]> {
  let all: Imovel[];
  try {
    const res = await fetch('/api/imoveis', { cache: 'no-store' });
    all = res.ok ? await res.json() : MOCK_IMOVEIS;
  } catch {
    all = MOCK_IMOVEIS;
  }

  return all.filter((imovel) => {
    if (!imovel.disponivel) return false;
    if (params?.transacao && imovel.transacao !== params.transacao) return false;
    if (params?.tipo && imovel.tipo !== params.tipo) return false;
    if (params?.localizacao) {
      const q = params.localizacao.toLowerCase();
      const match =
        imovel.bairro.toLowerCase().includes(q) ||
        imovel.cidade.toLowerCase().includes(q) ||
        imovel.estado.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (params?.dormitoriosMin && imovel.dormitorios < params.dormitoriosMin)
      return false;
    if (params?.precoMax && imovel.preco > params.precoMax) return false;
    return true;
  });
}

