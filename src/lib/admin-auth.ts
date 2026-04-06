// A autenticação é validada no servidor via /api/admin/login.
// A senha nunca trafega no bundle client-side.
// A cada visita/reload da página, a senha será solicitada novamente.

export async function login(password: string): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function logout(): void {
  // sem-op: o state é controlado pelo componente
}
