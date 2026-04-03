'use client';

import { useState } from 'react';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminDashboard from '@/components/admin/AdminDashboard';

export default function AdminPage() {
  const [apiKey, setApiKey] = useState<string | null>(null);

  if (!apiKey) {
    return <AdminLogin onLogin={(password) => setApiKey(password)} />;
  }

  return <AdminDashboard apiKey={apiKey} onLogout={() => setApiKey(null)} />;
}
