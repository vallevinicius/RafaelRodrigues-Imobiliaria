import type { Imovel, ImovelSearchParams } from '@/types';

export async function fetchImoveis(
  params?: ImovelSearchParams
): Promise<Imovel[]> {
  const res = await fetch('/api/imoveis', { cache: 'no-store' });
  if (!res.ok) return [];
  const all: Imovel[] = await res.json();

  return all.filter((imovel) => {
    if (!imovel.disponivel) return false;
    if (params?.destaque && !imovel.destaque) return false;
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

