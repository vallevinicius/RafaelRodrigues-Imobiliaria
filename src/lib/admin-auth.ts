// ── Credenciais de acesso ao painel admin ──────────────────
// Para alterar a senha, mude a constante abaixo e reinicie.
const ADMIN_PASSWORD = 'oceanica1662';

// A autenticação é mantida apenas em memória (state React).
// A cada visita/reload da página, a senha será solicitada novamente.

export function isAuthenticated(): boolean {
  return false; // sempre falso ao carregar — auth só via state
}

export function login(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

export function logout(): void {
  // sem-op: o state é controlado pelo componente
}
