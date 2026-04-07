// ── Cliente assíncrono para a API /api/imoveis ───────────────────────────────
// Os dados agora são persistidos no servidor (data/imoveis.json).
// Use estas funções nos componentes client-side.

import type { Imovel } from '@/types';

export async function fetchImoveisApi(): Promise<Imovel[]> {
  const res = await fetch('/api/imoveis', { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar imóveis');
  return res.json();
}

export async function upsertImovelApi(
  imovel: Imovel,
  apiKey: string
): Promise<void> {
  const res = await fetch('/api/imoveis', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(imovel),
  });
  if (!res.ok) {
    let msg = 'Falha ao salvar imóvel';
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
    } catch { /* ignora */ }
    throw new Error(msg);
  }
}

export async function removeImovelApi(
  id: number,
  apiKey: string
): Promise<void> {
  const res = await fetch(`/api/imoveis/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) throw new Error('Falha ao remover imóvel');
}
