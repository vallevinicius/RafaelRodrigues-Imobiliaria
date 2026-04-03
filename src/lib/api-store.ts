// ── Utilitário SERVER-ONLY ────────────────────────────────
// Usado exclusivamente pelas API Routes (app/api/**).
// Não importe este arquivo em componentes client-side.

import fs from 'fs';
import path from 'path';
import type { Imovel } from '@/types';

const DATA_FILE = path.join(process.cwd(), 'data', 'imoveis.json');

export interface ImoveisStore {
  imoveis: Imovel[];
}

export function readStore(): ImoveisStore {
  try {
    if (!fs.existsSync(DATA_FILE)) return { imoveis: [] };
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as ImoveisStore;
  } catch {
    return { imoveis: [] };
  }
}

export function writeStore(data: ImoveisStore): void {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Senha lida do env no servidor; fallback para desenvolvimento local.
// Em produção, defina a variável ADMIN_PASSWORD no painel da Hostinger.
export const ADMIN_API_PASSWORD =
  process.env.ADMIN_PASSWORD ?? 'oceanica1662';

export function checkAuth(authHeader: string | null): boolean {
  if (!authHeader) return false;
  return authHeader === `Bearer ${ADMIN_API_PASSWORD}`;
}
