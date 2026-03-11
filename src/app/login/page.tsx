'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Wine } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError('Feil e-post eller passord');
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .single();

    router.push(profile?.role === 'superadmin' ? '/admin' : '/dashboard');
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      setError('Kunne ikke sende tilbakestillingslenke');
    } else {
      setResetSent(true);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <Wine className="w-8 h-8 text-accent" />
            <span className="text-2xl font-bold">Avgiftsportalen</span>
          </Link>
        </div>

        <div className="bg-bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">
            {resetMode ? 'Tilbakestill passord' : 'Logg inn'}
          </h2>

          {resetSent ? (
            <div className="text-success text-sm">
              En lenke for tilbakestilling er sendt til {email}.
            </div>
          ) : (
            <form onSubmit={resetMode ? handleReset : handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1">E-post</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              {!resetMode && (
                <div>
                  <label className="block text-sm text-text-secondary mb-1">Passord</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>
              )}

              {error && <p className="text-danger text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Vennligst vent...' : resetMode ? 'Send tilbakestillingslenke' : 'Logg inn'}
              </button>
            </form>
          )}

          <button
            onClick={() => {
              setResetMode(!resetMode);
              setResetSent(false);
              setError('');
            }}
            className="mt-4 text-sm text-accent hover:text-accent-hover transition-colors"
          >
            {resetMode ? 'Tilbake til innlogging' : 'Glemt passord?'}
          </button>
        </div>
      </div>
    </div>
  );
}
