import type { ContatoFormData, ContatoResponse } from '@/types';

// Formata preço em BRL
export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

// Envia formulário de contato / interesse em imóvel
export async function submitContato(
  formData: ContatoFormData
): Promise<ContatoResponse> {
  // TODO: Substituir pelo fetch real para a API de contato:
  // const res = await fetch('/api/contato', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(formData),
  // });
  // return res.json();

  console.log('[submitContato] Dados enviados:', formData);
  await new Promise((r) => setTimeout(r, 1200));

  return {
    success: true,
    protocolo: `PROT-${Date.now()}`,
    message: 'Mensagem recebida! Um corretor entrará em contato em breve.',
  };
}

