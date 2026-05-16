import type { Imovel, ImovelSearchParams } from '@/types';

export async function fetchImoveis(
  params?: ImovelSearchParams
): Promise<Imovel[]> {
  const res = await fetch('/api/imoveis', { cache: 'no-store' });
  if (!res.ok) return [];
  const all: Imovel[] = await res.json();

  return all.filter((imovel) => {
    const inTransacaoFiltro = (() => {
      if (!params?.transacao) return true;
      if (params.transacao === 'venda') {
        return imovel.transacao === 'venda' || imovel.transacao === 'venda_locacao';
      }
      if (params.transacao === 'locacao') {
        return imovel.transacao === 'locacao' || imovel.transacao === 'venda_locacao';
      }
      return imovel.transacao === params.transacao;
    })();

    if (!imovel.disponivel) return false;
    if (params?.destaque && !imovel.destaque) return false;
    if (!inTransacaoFiltro) return false;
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
    if (params?.precoMax) {
      let precoComparado = imovel.preco;
      if (params.transacao === 'locacao' && imovel.transacao === 'venda_locacao') {
        precoComparado = imovel.precoLocacao ?? imovel.preco;
      }
      if (precoComparado > params.precoMax) return false;
    }
    return true;
  });
}

