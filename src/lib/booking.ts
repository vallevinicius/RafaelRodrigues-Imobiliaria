import type { ContatoFormData, ContatoResponse } from '@/types';

// Formata preço em BRL
export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

// ── Valor por extenso (pt-BR) ─────────────────────────────
const _UN = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const _DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const _CEN = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos',
  'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

function _block(n: number): string {
  if (n === 0) return '';
  const c = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (c > 0) parts.push(c === 1 && r === 0 ? 'cem' : _CEN[c]);
  if (r > 0) {
    if (r < 20) parts.push(_UN[r]);
    else {
      const d = Math.floor(r / 10), u = r % 10;
      parts.push(u > 0 ? `${_DEZ[d]} e ${_UN[u]}` : _DEZ[d]);
    }
  }
  return parts.join(' e ');
}

function _int(n: number): string {
  if (n === 0) return 'zero';
  const bi = Math.floor(n / 1_000_000_000);
  const mi = Math.floor((n % 1_000_000_000) / 1_000_000);
  const ki = Math.floor((n % 1_000_000) / 1_000);
  const re = n % 1_000;
  const parts: string[] = [];
  if (bi) parts.push(bi === 1 ? 'um bilhão' : `${_int(bi)} bilhões`);
  if (mi) parts.push(mi === 1 ? 'um milhão' : `${_int(mi)} milhões`);
  if (ki) parts.push(ki === 1 ? 'mil' : `${_block(ki)} mil`);
  if (re) parts.push(_block(re));
  return parts.join(' e ');
}

export function valorPorExtenso(value: number): string {
  if (!value || value <= 0) return '';
  const reais = Math.floor(value);
  const cts = Math.round((value - reais) * 100);
  const partes: string[] = [];
  if (reais > 0) partes.push(`${_int(reais)} ${reais === 1 ? 'real' : 'reais'}`);
  if (cts > 0) partes.push(`${_int(cts)} ${cts === 1 ? 'centavo' : 'centavos'}`);
  return partes.join(' e ');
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

