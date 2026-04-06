// Senha lida do env no servidor; fallback para desenvolvimento local.
// Em produção, defina a variável ADMIN_PASSWORD no painel da Hostinger.
const ADMIN_API_PASSWORD = process.env.ADMIN_PASSWORD ?? 'oceanica1662';

export function checkAuth(authHeader: string | null): boolean {
  if (!authHeader) return false;
  return authHeader === `Bearer ${ADMIN_API_PASSWORD}`;
}

