// Senha lida do env no servidor.
const ADMIN_API_PASSWORD = process.env.ADMIN_PASSWORD;

export function checkAuth(authHeader: string | null): boolean {
  if (!authHeader || !ADMIN_API_PASSWORD) return false;
  return authHeader === `Bearer ${ADMIN_API_PASSWORD}`;
}

