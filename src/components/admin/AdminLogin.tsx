'use client';

import { useState } from 'react';
import { Lock, Eye, EyeOff, Building2 } from 'lucide-react';
import { login } from '@/lib/admin-auth';

interface Props {
  onLogin: (password: string) => void;
}

export default function AdminLogin({ onLogin }: Props) {
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      if (login(password)) {
        onLogin(password);
      } else {
        setError('Senha incorreta. Tente novamente.');
        setLoading(false);
      }
    }, 500);
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: '#0e0e0e', fontFamily: 'var(--font-body)' }}
    >
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-5"
            style={{ background: 'var(--color-primary)' }}>
            <Lock size={26} className="text-white" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <Building2 size={16} style={{ color: 'var(--color-primary)' }} />
            <h1
              className="text-white font-bold text-xl uppercase tracking-widest"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Painel Admin
            </h1>
          </div>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Rafael Rodrigues Imóveis
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-8"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        >
          <div>
            <label
              className="block mb-2 uppercase tracking-widest font-bold"
              style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}
            >
              Senha de Acesso
            </label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                className="w-full px-4 py-3 pr-12 outline-none transition-colors"
                style={{
                  background: 'var(--color-surface-2)',
                  border: `1px solid ${error ? '#f87171' : 'var(--color-border)'}`,
                  color: 'var(--color-text)',
                  fontSize: 'var(--text-sm)',
                }}
                placeholder="Digite sua senha"
                required
                autoFocus
                onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
                onBlur={(e) => (e.target.style.borderColor = error ? '#f87171' : 'var(--color-border)')}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: 'var(--color-text-muted)' }}
                tabIndex={-1}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && (
              <p className="mt-1.5 text-red-400" style={{ fontSize: 'var(--text-xs)' }}>
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
            style={{
              background: 'var(--color-primary)',
              color: '#fff',
              fontSize: 'var(--text-sm)',
            }}
          >
            {loading ? 'Verificando…' : 'Entrar'}
          </button>
        </form>

        <p
          className="text-center mt-5"
          style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-faint)' }}
        >
          Acesso restrito · <a href="/" className="underline hover:text-white transition-colors">Voltar ao site</a>
        </p>
      </div>
    </div>
  );
}
