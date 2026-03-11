'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Bar } from '@/types/database';
import { Plus, ToggleLeft, ToggleRight } from 'lucide-react';

export default function AdminPage() {
  const [bars, setBars] = useState<Bar[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [orgNumber, setOrgNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBars();
  }, []);

  async function fetchBars() {
    const supabase = createClient();
    const { data } = await supabase
      .from('bars')
      .select('*')
      .order('created_at', { ascending: false });

    setBars(data || []);
    setLoading(false);
  }

  async function handleCreateBar(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch('/api/admin/create-bar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, orgNumber, contactPerson, email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Kunne ikke opprette bar');
      }

      setShowForm(false);
      setName('');
      setOrgNumber('');
      setContactPerson('');
      setEmail('');
      setPassword('');
      fetchBars();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Noe gikk galt');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(bar: Bar) {
    const supabase = createClient();
    await supabase
      .from('bars')
      .update({ is_active: !bar.is_active })
      .eq('id', bar.id);
    fetchBars();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Administrasjon – Barer</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Ny bar
        </button>
      </div>

      {/* Create bar modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-card border border-border rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Opprett ny bar</h2>
            <form onSubmit={handleCreateBar} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Barnavn</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="F.eks. Kafe Oslo"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Org.nr</label>
                <input
                  value={orgNumber}
                  onChange={(e) => setOrgNumber(e.target.value)}
                  required
                  placeholder="123 456 789"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Kontaktperson</label>
                <input
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  required
                  placeholder="Ola Nordmann"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">E-post (innlogging)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="bar@eksempel.no"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Passord</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Minst 6 tegn"
                />
              </div>

              {error && <p className="text-danger text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-accent hover:bg-accent-hover text-white py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {saving ? 'Oppretter...' : 'Opprett bar'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-bg-hover text-text-primary py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  Avbryt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bars list */}
      {loading ? (
        <p className="text-text-secondary">Laster...</p>
      ) : bars.length === 0 ? (
        <div className="bg-bg-card border border-border rounded-xl p-8 text-center">
          <p className="text-text-secondary">Ingen barer registrert ennå.</p>
        </div>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="text-left p-4">Navn</th>
                <th className="text-left p-4">Org.nr</th>
                <th className="text-left p-4">Kontaktperson</th>
                <th className="text-left p-4">E-post</th>
                <th className="text-center p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {bars.map((bar) => (
                <tr key={bar.id} className="border-b border-border last:border-0 hover:bg-bg-hover">
                  <td className="p-4 font-medium">{bar.name}</td>
                  <td className="p-4 text-text-secondary">{bar.org_number}</td>
                  <td className="p-4 text-text-secondary">{bar.contact_person}</td>
                  <td className="p-4 text-text-secondary">{bar.email}</td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => toggleActive(bar)}
                      className="inline-flex items-center gap-1.5 transition-colors"
                    >
                      {bar.is_active ? (
                        <>
                          <ToggleRight className="w-6 h-6 text-success" />
                          <span className="text-success text-xs">Aktiv</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-6 h-6 text-text-muted" />
                          <span className="text-text-muted text-xs">Inaktiv</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
